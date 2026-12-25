import { Fragment, type ReactNode } from "react";

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part.replace(/\*(\S[^*]*)\*/g, "$1")}</Fragment>
    ),
  );
}

/** Minimal, safe markdown: bold, headings, bullet and numbered lists, paragraphs. */
export function ChatText({ text }: { text: string }) {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let list: string[] = [];

  const flush = () => {
    if (!list.length) return;
    out.push(
      <ul key={`ul-${out.length}`} className="my-1 space-y-1 pl-1">
        {list.map((l, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
            <span>{inline(l)}</span>
          </li>
        ))}
      </ul>,
    );
    list = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      list.push(bullet[1] ?? "");
      return;
    }
    flush();
    if (!line) return;
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    out.push(
      <p key={idx} className={heading ? "mt-2 font-semibold" : "my-1"}>
        {inline(heading ? (heading[1] ?? "") : line)}
      </p>,
    );
  });
  flush();
  return <div className="text-sm leading-relaxed">{out}</div>;
}
