import type { HealthReport } from "./storage";

/** A4 at 96 dpi. */
const PAGE_W = 794;
const PAGE_H = 1123;
const MARGIN = 48;
const INK = "#0f2340";
const MUTED = "#5b6b82";
const ACCENT = "#0e7c86";

export function reportDateStamp(ts: number) {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function reportFileName(ts: number) {
  return `Health-Report-${reportDateStamp(ts)}.pdf`;
}

function el(tag: string, style: Partial<CSSStyleDeclaration>, text?: string) {
  const node = document.createElement(tag);
  Object.assign(node.style, style);
  if (text !== undefined) node.textContent = text;
  return node;
}

function bullet(text: string) {
  const row = el("div", { display: "flex", gap: "10px", marginTop: "6px" });
  row.append(
    el("span", {
      width: "6px",
      height: "6px",
      borderRadius: "999px",
      background: ACCENT,
      marginTop: "9px",
      flexShrink: "0",
    }),
    el("span", {}, text),
  );
  return row;
}

/** Builds the hidden, styled report page. Every text is set with textContent (no HTML injection). */
function buildPage(report: HealthReport, patient?: string) {
  const root = el("div", {
    position: "fixed",
    left: "-20000px",
    top: "0",
    width: `${PAGE_W}px`,
    padding: `${MARGIN}px`,
    boxSizing: "border-box",
    background: "#ffffff",
    color: INK,
    fontFamily:
      '"Noto Sans", "Noto Sans Bengali", "Hind Siliguri", "Segoe UI", "Nirmala UI", system-ui, sans-serif',
    fontSize: "14px",
    lineHeight: "1.6",
  });
  const blocks: HTMLElement[] = [];
  const add = (node: HTMLElement) => {
    node.dataset["block"] = "1";
    blocks.push(node);
    root.append(node);
  };

  const head = el("div", { borderBottom: `2px solid ${ACCENT}`, paddingBottom: "14px" });
  head.append(
    el(
      "div",
      { fontSize: "22px", fontWeight: "700", color: INK },
      "AI Doctor Assistant - Health Report",
    ),
    el(
      "div",
      { fontSize: "13px", color: MUTED, marginTop: "4px" },
      `Date: ${new Date(report.generatedAt).toLocaleDateString()}`,
    ),
    el("div", { fontSize: "13px", color: MUTED }, `Patient: ${patient || "—"}`),
  );
  add(head);

  const heading = (title: string) =>
    el(
      "div",
      {
        fontSize: "13px",
        fontWeight: "700",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: ACCENT,
        marginTop: "20px",
      },
      title,
    );

  const textSection = (title: string, text: string) => {
    if (!text.trim()) return;
    const wrap = el("div", {});
    wrap.append(heading(title), el("div", { marginTop: "6px" }, text));
    add(wrap);
  };
  const listSection = (title: string, items: string[] | undefined) => {
    if (!items?.length) return;
    // Keep each heading together with its first item.
    const first = el("div", {});
    first.append(heading(title), bullet(items[0] ?? ""));
    add(first);
    for (const item of items.slice(1)) add(bullet(item));
  };

  textSection("Summary", report.summary);
  listSection("Symptoms", report.symptoms);
  listSection("Findings from your reports or photos", report.findings);
  listSection("Possible conditions", report.possibleConditions);
  listSection("Recommendations", report.recommendations);
  listSection("Warning signs", report.warningSigns);
  listSection("Recommended specialists", report.specialists);
  textSection("Follow-up", report.followUp);

  add(
    el(
      "div",
      {
        marginTop: "24px",
        paddingTop: "12px",
        borderTop: "1px solid #d6dde6",
        fontSize: "12px",
        color: MUTED,
      },
      "Not a substitute for professional medical advice. This is not a diagnosis.",
    ),
  );
  return { root, blocks };
}

/** Moves any block that would cross a page edge to the top of the next page. */
function paginate(blocks: HTMLElement[]) {
  const usable = PAGE_H - 2 * MARGIN;
  for (const block of blocks) {
    const top = block.offsetTop;
    const height = block.offsetHeight;
    if (height >= usable) continue;
    const page = Math.floor(top / PAGE_H);
    const inPage = top - page * PAGE_H;
    let push = 0;
    if (page > 0 && inPage < MARGIN) push = MARGIN - inPage;
    else if (top + height > (page + 1) * PAGE_H - MARGIN) push = (page + 1) * PAGE_H + MARGIN - top;
    if (push > 0) block.before(el("div", { height: `${push}px` }));
  }
}

/** Renders the report as a hidden HTML page and converts it into a multi-page A4 PDF. */
export async function buildReportPdf(report: HealthReport, patient?: string): Promise<Blob> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas-pro"),
    import("jspdf"),
  ]);
  const { root, blocks } = buildPage(report, patient);
  document.body.append(root);
  try {
    await document.fonts?.ready;
    paginate(blocks);
    const canvas = await html2canvas(root, { scale: 2, backgroundColor: "#ffffff", logging: false });
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const pageW = pdf.internal.pageSize.getWidth();
    const slicePx = Math.floor(canvas.width * (PAGE_H / PAGE_W));
    const pages = Math.max(1, Math.ceil(canvas.height / slicePx));
    for (let i = 0; i < pages; i++) {
      const h = Math.min(slicePx, canvas.height - i * slicePx);
      const page = document.createElement("canvas");
      page.width = canvas.width;
      page.height = h;
      const ctx = page.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, page.width, page.height);
      ctx.drawImage(canvas, 0, i * slicePx, canvas.width, h, 0, 0, canvas.width, h);
      if (i > 0) pdf.addPage();
      pdf.addImage(page.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, pageW, (h * pageW) / canvas.width);
    }
    return pdf.output("blob");
  } finally {
    root.remove();
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
