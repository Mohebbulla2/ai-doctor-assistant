import { useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DoctorCard } from "@/components/DoctorCard";
import { ReportCard } from "@/components/ReportCard";
import { ImageLightbox } from "@/components/ImageLightbox";
import { ReportFileCard } from "@/components/ReportFileCard";
import { buildReportPdf, downloadBlob, reportFileName } from "@/lib/report-pdf";
import { Skeleton } from "@/components/ui/skeleton";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Conversation, ConversationContent } from "@/components/ai-elements/conversation";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { aiAssistant, parseSpecialty } from "@/lib/doctors";
import {
  MAX_IMAGES,
  MAX_IMAGE_BYTES,
  TOO_MANY_IMAGES,
  compressImage,
  dataUrlBytes,
  imagePlaceholder,
  makeThumbnail,
  stripImagePlaceholder,
  validateAttachments,
} from "@/lib/attachments";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { AiDoctorAvatar } from "@/components/AiDoctorAvatar";
import { useVoiceInput, VOICE_LANGUAGES } from "@/hooks/use-voice-input";
import {
  getConsultation,
  saveConsultation,
  type ChatMessage,
  type Consultation,
} from "@/lib/storage";
import { chatWithDoctor, generateHealthReport } from "@/lib/ai/doctor-ai.functions";

export const Route = createFileRoute("/_authenticated/consult/$id")({
  validateSearch: (search: Record<string, unknown>): { c?: string | undefined } => ({
    c: typeof search["c"] === "string" ? search["c"] : undefined,
  }),
  loader: ({ params }) => {
    if (params.id !== "ai") throw redirect({ to: "/consult/$id", params: { id: "ai" } });
    return { doctorName: aiAssistant.name };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.doctorName ?? "AI Doctor"} Consultation | AI Doctor Assistant` },
      {
        name: "description",
        content: "Chat with your AI Health Assistant and generate a personal health report.",
      },
      { property: "og:title", content: `${loaderData?.doctorName ?? "AI Doctor"} Consultation` },
      {
        property: "og:description",
        content: "Chat with your AI Health Assistant and generate a personal health report.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ConsultPage,
});

type Failure = { kind: "chat"; images?: number } | null;

/** Text the AI sees: images sent earlier are noted, not resent. */
function toApiTurns(messages: ChatMessage[]) {
  return messages.slice(-80).map((m) => ({
    role: m.role,
    content:
      [m.content, imagePlaceholder(m.imageCount ?? 0)].filter(Boolean).join("\n") ||
      "[image attached]",
  }));
}

function ConsultPage() {
  const { id } = Route.useParams();
  const { c: consultId } = Route.useSearch();
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const doctor = aiAssistant;
  const chatFn = useServerFn(chatWithDoctor);
  const reportFn = useServerFn(generateHealthReport);

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [input, setInput] = useState("");
  const voice = useVoiceInput(input, setInput);
  const [typing, setTyping] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [failure, setFailure] = useState<Failure>(null);
  const [reportError, setReportError] = useState(false);
  const [lightbox, setLightbox] = useState<{ images: string[]; index: number } | null>(null);
  const consultRef = useRef<Consultation | null>(null);
  const sessionImages = useRef(new Map<number, string[]>());
  const reportRun = useRef(0);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [langOpen, setLangOpen] = useState(false);
  const pendingImages = useRef<string[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<{ at: number; blob: Blob | null; failed: boolean } | null>(
    null,
  );
  const [pdfAttempt, setPdfAttempt] = useState(0);

  useEffect(() => {
    const existing = consultId ? getConsultation(user.id, consultId) : undefined;
    const loaded = existing ? { ...existing, doctorId: "ai" } : null;
    consultRef.current = loaded;
    setConsultation(loaded);
    setFailure(null);
    setReportError(false);
    setReporting(false);
    reportRun.current++;
    setAttachments([]);
    inputRef.current?.focus();
  }, [consultId, id, user.id]);

  const messages = consultation?.messages ?? [];

  const persist = (c: Consultation) => {
    consultRef.current = c;
    saveConsultation(user.id, c);
    setConsultation(c);
  };
  /** Latest saved state of this consultation, so replies and reports never overwrite each other. */
  const latest = (c: Consultation) => (consultRef.current?.id === c.id ? consultRef.current : c);

  async function requestReply(c: Consultation) {
    setTyping(true);
    setFailure(null);
    try {
      const res = await chatFn({
        data: {
          doctorId: doctor.id,
          messages: toApiTurns(c.messages).map((t, i, recent) => ({
            ...t,
            ...(i === recent.length - 1 && pendingImages.current.length
              ? { images: pendingImages.current }
              : {}),
          })),
        },
      });
      if (!res.ok) throw new Error(res.error);
      const reply: ChatMessage = { role: "assistant", content: res.reply, ts: Date.now() };
      const cur = latest(c);
      const next = { ...cur, messages: [...cur.messages, reply], updatedAt: Date.now() };
      persist(next);
      pendingImages.current = [];
      if (parseSpecialty(res.reply).keys.length) void makeReport(next);
    } catch (error) {
      console.error("Doctor chat failed:", error);
      setFailure({ kind: "chat", images: pendingImages.current.length });
    } finally {
      setTyping(false);
      inputRef.current?.focus();
    }
  }

  async function send(attached: string[] = attachments) {
    voice.stop();
    const text = input.trim();
    if ((!text && !attached.length) || typing) return;
    pendingImages.current = attached;
    const now = Date.now();
    if (attached.length) sessionImages.current.set(now, attached);
    setInput("");
    setAttachments([]);
    const thumbs = (
      await Promise.all(attached.map((u) => makeThumbnail(u).catch(() => "")))
    ).filter(Boolean);
    const base: Consultation = consultRef.current ?? {
      id: crypto.randomUUID(),
      doctorId: doctor.id,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    const next: Consultation = {
      ...base,
      messages: [
        ...base.messages,
        {
          role: "user",
          content: text,
          ts: now,
          ...(attached.length ? { imageCount: attached.length, thumbs } : {}),
        },
      ],
      updatedAt: now,
    };
    persist(next);
    if (!consultation)
      navigate({ to: "/consult/$id", params: { id }, search: { c: next.id }, replace: true });
    await requestReply(next);
  }

  async function makeReport(target: Consultation | null = consultRef.current, manual = false) {
    if (!target || !target.messages.some((m) => m.role === "user")) {
      toast("Describe your symptoms first, then generate a report.");
      return;
    }
    const run = ++reportRun.current;
    setReporting(true);
    setReportError(false);
    if (manual) setTimeout(() => reportRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    try {
      const res = await reportFn({
        data: { doctorId: doctor.id, messages: toApiTurns(latest(target).messages) },
      });
      if (!res.ok) throw new Error(res.error);
      if (run !== reportRun.current) return;
      const cur = latest(target);
      persist({
        ...cur,
        report: { ...res.report, generatedAt: Date.now() },
        updatedAt: Date.now(),
      });
    } catch (error) {
      console.error("Report generation failed:", error);
      if (run === reportRun.current) setReportError(true);
    } finally {
      if (run === reportRun.current) setReporting(false);
    }
  }

  const patient =
    (user.user_metadata?.["full_name"] as string | undefined) || user.email || undefined;

  // The chat's PDF file is built automatically from the saved report (also after a refresh).
  const reportAt = consultation?.report?.generatedAt;
  useEffect(() => {
    const report = consultRef.current?.report;
    if (!report) {
      setPdf(null);
      return;
    }
    let cancelled = false;
    const at = report.generatedAt;
    setPdf({ at, blob: null, failed: false });
    buildReportPdf(report, patient)
      .then((blob) => !cancelled && setPdf({ at, blob, failed: false }))
      .catch((error) => {
        console.error("Health report PDF failed:", error);
        if (!cancelled) setPdf({ at, blob: null, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [reportAt, pdfAttempt, patient]);

  let lastTagged = -1;
  messages.forEach((m, i) => {
    if (m.role === "assistant" && parseSpecialty(m.content).keys.length > 0) lastTagged = i;
  });
  const report = consultation?.report;
  const pdfReady = !!pdf?.blob && pdf.at === report?.generatedAt;
  const fileCard =
    reporting || report || reportError ? (
      <div className="mt-3 space-y-3 pl-11">
        <ReportFileCard
          preparing={reporting || (!!report && !pdfReady && !pdf?.failed && !reportError)}
          date={report?.generatedAt}
          canOpen={pdfReady}
          onOpen={() => {
            if (!pdf?.blob) return;
            const url = URL.createObjectURL(pdf.blob);
            window.open(url, "_blank", "noopener");
            setTimeout(() => URL.revokeObjectURL(url), 60_000);
          }}
          onDownload={() => {
            if (pdf?.blob && report) downloadBlob(pdf.blob, reportFileName(report.generatedAt));
          }}
          onRetry={
            reportError
              ? () => void makeReport()
              : pdf?.failed
                ? () => setPdfAttempt((n) => n + 1)
                : undefined
          }
        />
        {!reporting && (
          <div className="w-fit rounded-2xl bg-card px-4 py-3 text-sm text-foreground shadow-card">
            Please share this with your doctor.
          </div>
        )}
      </div>
    ) : null;

  return (
    <div className="bg-section px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="no-print flex h-[calc(100vh-8rem)] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          {/* Header */}
          <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
            <Link
              to="/dashboard"
              aria-label="Back to dashboard"
              className="rounded-md p-1.5 text-navy hover:bg-muted"
            >
              <ArrowRight className="h-5 w-5 rotate-180" />
            </Link>
            <div className="relative">
              <AiDoctorAvatar className="h-11 w-11 text-2xl" />
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card bg-success" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate font-semibold text-navy">{doctor.name}</span>
                <span className="text-xs font-semibold text-success">FREE · Unlimited</span>
              </div>
              <div className="text-xs font-medium text-success">● Online</div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="subtle"
                size="sm"
                disabled={typing}
                onClick={() => {
                  voice.stop();
                  consultRef.current = null;
                  setConsultation(null);
                  setFailure(null);
                  setReportError(false);
                  setReporting(false);
                  reportRun.current++;
                  setAttachments([]);
                  pendingImages.current = [];
                  inputRef.current?.focus();
                  navigate({ to: "/consult/$id", params: { id }, search: {}, replace: true });
                }}
              >
                <Plus /> New
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => void makeReport(consultRef.current, true)}
                disabled={reporting || typing}
              >
                <FileText /> {reporting ? "Generating…" : "Generate Health Report"}
              </Button>
            </div>
          </div>

          {/* Messages */}
          <Conversation className="min-h-0 bg-hero">
            <ConversationContent className="gap-4 px-4 py-5 sm:px-6">
              <Bubble role="assistant" text={doctor.greeting} />
              {withRecommendations(messages).map(({ m, cards }, i) => {
                const images = sessionImages.current.get(m.ts) ?? m.thumbs ?? [];
                return (
                  <Bubble
                    key={i}
                    role={m.role}
                    text={m.content}
                    thumbs={m.thumbs?.length ? m.thumbs : images}
                    showCards={cards}
                    extra={i === lastTagged ? fileCard : null}
                    onOpenImage={(index) => setLightbox({ images, index })}
                  />
                );
              })}
              {typing && (
                <div className="flex items-end gap-2">
                  <AiDoctorAvatar />
                  <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-card px-4 py-3 shadow-card">
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        className="h-2 w-2 animate-typing rounded-full bg-primary"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              {failure && (
                <div className="flex items-end gap-2">
                  <AiDoctorAvatar />
                  <div className="max-w-[80%] rounded-2xl rounded-bl-sm border border-pro/30 bg-pro-soft px-4 py-3 text-sm text-navy">
                    <p>Sorry, I couldn't respond just now. Please try again in a moment.</p>
                    {(failure.images ?? 0) > 1 && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        If it keeps failing, try sending fewer images.
                      </p>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => consultRef.current && void requestReply(consultRef.current)}
                    >
                      Retry
                    </Button>
                  </div>
                </div>
              )}
            </ConversationContent>
          </Conversation>

          {/* Input */}
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              const invalid = validateAttachments(
                files.map((f) => ({ type: f.type, size: 0 })),
                attachments.length,
              );
              if (invalid === "count") {
                toast(TOO_MANY_IMAGES);
                return;
              }
              if (invalid) {
                toast("Choose JPG, PNG or WebP images.");
                return;
              }
              const urls = await Promise.all(files.map(compressImage)).catch(() => {
                toast("This image could not be read.");
                return [] as string[];
              });
              const ok = urls.filter((u) => dataUrlBytes(u) <= MAX_IMAGE_BYTES);
              if (ok.length < urls.length)
                toast("Some images are still over 5 MB and were skipped.");
              setAttachments((a) => [...a, ...ok].slice(0, MAX_IMAGES));
            }}
          />
          {attachments.length > 0 && (
            <div className="px-4 pt-3">
              <div className="mb-1 text-xs text-muted-foreground">
                {attachments.length}/{MAX_IMAGES} images
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 pt-2">
                {attachments.map((url, i) => (
                  <div key={i} className="relative shrink-0">
                    <img
                      src={url}
                      alt={`Attachment ${i + 1}`}
                      className="h-16 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="subtle"
                      className="absolute -right-2 -top-2 h-6 w-6"
                      aria-label={`Remove attachment ${i + 1}`}
                      onClick={() => setAttachments((a) => a.filter((_, j) => j !== i))}
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <PromptInput
            className="border-t border-border p-3 sm:p-4"
            accept="image/jpeg,image/png,image/webp"
            multiple
            maxFiles={MAX_IMAGES}
            maxFileSize={5 * 1024 * 1024}
            onSubmit={async ({ files }) => {
              await send([...attachments, ...files.map((f) => f.url)].slice(0, MAX_IMAGES));
            }}
            onError={() => toast(TOO_MANY_IMAGES)}
          >
            <PromptInputTextarea
              ref={inputRef}
              autoFocus
              maxLength={5500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPaste={(e) => {
                if (Array.from(e.clipboardData.files).length) {
                  e.preventDefault();
                  toast("Use Attach photos to add images.");
                }
              }}
              rows={1}
              placeholder={voice.listening ? "Listening..." : "Describe your symptoms…"}
              className="max-h-32 min-h-11 resize-none text-sm text-navy"
            />
            <PromptInputFooter className="justify-between">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="icon"
                  variant="subtle"
                  className="h-9 w-9 shrink-0"
                  title="Attach photos"
                  aria-label="Attach photos"
                  disabled={typing || attachments.length >= MAX_IMAGES}
                  onClick={() => fileRef.current?.click()}
                >
                  📎
                </Button>
                <div className="relative">
                  {voice.listening && (
                    <span className="absolute bottom-full left-0 mb-1 whitespace-nowrap text-[11px] text-muted-foreground">
                      Listening in {VOICE_LANGUAGES.find((l) => l.code === voice.language)?.label}
                    </span>
                  )}
                  <Popover open={langOpen} onOpenChange={setLangOpen}>
                    <PopoverTrigger asChild>
                      <span
                        title={
                          voice.supported
                            ? voice.listening
                              ? "Stop listening"
                              : "Start voice input"
                            : "Voice input works in Chrome or Edge."
                        }
                      >
                        <Button
                          type="button"
                          size="icon"
                          variant={voice.listening ? "emergency" : "subtle"}
                          aria-label={voice.listening ? "Stop listening" : "Start voice input"}
                          aria-pressed={voice.listening}
                          disabled={!voice.supported || typing}
                          onClick={(e) => {
                            e.preventDefault();
                            if (voice.listening) voice.stop();
                            else setLangOpen((o) => !o);
                          }}
                          className={`h-9 w-9 ${voice.listening ? "motion-safe:animate-pulse" : ""}`}
                        >
                          🎙️
                        </Button>
                      </span>
                    </PopoverTrigger>
                    <PopoverContent side="top" align="start" className="w-60 p-2">
                      <p className="px-2 pb-2 pt-1 text-sm font-semibold text-navy">
                        Choose your speaking language
                      </p>
                      <div role="listbox" aria-label="Speaking language" className="space-y-1">
                        {VOICE_LANGUAGES.map((l) => (
                          <button
                            key={l.code}
                            type="button"
                            role="option"
                            aria-selected={l.code === voice.language}
                            onClick={() => {
                              setLangOpen(false);
                              voice.start(l.code);
                            }}
                            className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-sm text-navy hover:bg-muted ${
                              l.code === voice.language ? "bg-primary-soft font-semibold" : ""
                            }`}
                          >
                            <span>{l.label}</span>
                            <span className="text-xs text-muted-foreground">{l.name}</span>
                          </button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <PromptInputSubmit
                size="icon-sm"
                className="h-9 w-9 shrink-0"
                status={typing ? "submitted" : "ready"}
                disabled={(!input.trim() && !attachments.length) || typing}
                aria-label="Send message"
              />
            </PromptInputFooter>
          </PromptInput>
          <p className="pb-3 text-center text-[11px] text-muted-foreground">
            Not a substitute for professional medical advice.
          </p>
        </div>

        <div ref={reportRef} className="space-y-3">
          {reporting ? (
            <div role="status" className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <p className="text-sm font-semibold text-navy">Preparing your health report...</p>
              <div className="mt-4 space-y-3">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ) : (
            <>
              {reportError && (
                <div className="rounded-2xl border border-border bg-card px-6 py-4 text-sm text-navy shadow-soft">
                  {consultation?.report
                    ? "Couldn't update your health report."
                    : "Couldn't prepare your health report."}{" "}
                  <button
                    type="button"
                    className="font-semibold text-primary underline underline-offset-2"
                    onClick={() => void makeReport()}
                  >
                    Retry
                  </button>
                </div>
              )}
              {consultation?.report && (
                <ReportCard report={consultation.report} doctor={doctor} patient={patient} />
              )}
            </>
          )}
        </div>
        <ImageLightbox
          images={lightbox?.images ?? []}
          index={lightbox?.index ?? null}
          onIndexChange={(index) => setLightbox((l) => (l ? { ...l, index } : l))}
          onClose={() => setLightbox(null)}
        />
      </div>
    </div>
  );
}

/** Cards show for a tagged reply only when the recommended specialists changed. */
function withRecommendations(messages: ChatMessage[]) {
  let shown = "";
  return messages.map((m) => {
    if (m.role !== "assistant") return { m, cards: false };
    const keys = parseSpecialty(m.content).keys;
    if (!keys.length) return { m, cards: false };
    const id = [...keys].sort().join(",");
    const cards = id !== shown;
    shown = id;
    return { m, cards };
  });
}

function Bubble({
  role,
  text,
  thumbs = [],
  showCards = false,
  extra = null,
  onOpenImage,
}: {
  role: "user" | "assistant";
  text: string;
  thumbs?: string[];
  showCards?: boolean;
  extra?: ReactNode;
  onOpenImage?: (index: number) => void;
}) {
  const parsed = parseSpecialty(text);
  const body = role === "assistant" ? parsed.text : stripImagePlaceholder(text);
  return (
    <Message from={role} className={role === "assistant" ? "max-w-full" : ""}>
      <div className={role === "assistant" ? "flex items-end gap-2" : "flex justify-end"}>
        {role === "assistant" && <AiDoctorAvatar />}
        <MessageContent
          className={
            role === "user"
              ? "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground rounded-2xl shadow-card"
              : "rounded-2xl bg-card px-4 py-3 shadow-card"
          }
        >
          {role === "user" && thumbs.length > 0 && (
            <div className="flex max-w-72 flex-wrap gap-2">
              {thumbs.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onOpenImage?.(i)}
                  aria-label={`Open image ${i + 1}`}
                  className="overflow-hidden rounded-lg ring-1 ring-primary-foreground/30 transition hover:opacity-90"
                >
                  <img src={src} alt="" className="h-16 w-16 object-cover" />
                </button>
              ))}
            </div>
          )}
          {role === "assistant" ? (
            <MessageResponse>{body}</MessageResponse>
          ) : (
            body && <span className="whitespace-pre-wrap">{body}</span>
          )}
        </MessageContent>
      </div>
      {extra}
      {role === "assistant" && showCards && parsed.doctors.length > 0 && (
        <div className="mt-4">
          <p className="mb-3 text-xs text-muted-foreground">
            Recommended from your symptoms and reports. This is not a diagnosis.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {parsed.doctors.map((d) => (
              <DoctorCard key={d.id} doctor={d} variant="recommended" />
            ))}
          </div>
        </div>
      )}
    </Message>
  );
}
