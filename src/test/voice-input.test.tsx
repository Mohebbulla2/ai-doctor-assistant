import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useVoiceInput, type Recognition } from "@/hooks/use-voice-input";
import { toast } from "sonner";
vi.mock("sonner", () => ({ toast: vi.fn() }));
let instance: Recognition | undefined;
class FakeRecognition implements Recognition {
  lang = "";
  continuous = false;
  interimResults = false;
  onresult: Recognition["onresult"] = null;
  onerror: Recognition["onerror"] = null;
  onend: Recognition["onend"] = null;
  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
  constructor() {
    // Expose the browser-created mock to drive native event callbacks in tests.
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    instance = this;
  }
}
beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  Object.defineProperty(window, "SpeechRecognition", {
    configurable: true,
    value: FakeRecognition,
  });
});
afterEach(() => cleanup());
it("defaults to Bengali, renders interim words without sending and stops on toggle", () => {
  const update = vi.fn();
  const { result } = renderHook(() => useVoiceInput("Existing", update));
  expect(result.current.language).toBe("bn-BD");
  act(() => result.current.toggle());
  expect(instance?.lang).toBe("bn-BD");
  expect(instance?.interimResults).toBe(true);
  act(() => instance?.onresult?.({ results: [{ isFinal: false, 0: { transcript: "hello" } }] }));
  expect(update).toHaveBeenCalledWith("Existing hello");
  act(() => result.current.toggle());
  expect(instance?.stop).toHaveBeenCalledOnce();
  expect(result.current.listening).toBe(false);
});
it("remembers English and cleans up active recognition when leaving", () => {
  const { result, unmount } = renderHook(() => useVoiceInput("", vi.fn()));
  act(() => result.current.changeLanguage("en-US"));
  expect(localStorage.getItem("aidoc:voice-language")).toBe("en-US");
  act(() => result.current.toggle());
  expect(instance?.lang).toBe("en-US");
  unmount();
  expect(instance?.abort).toHaveBeenCalledOnce();
  const restored = renderHook(() => useVoiceInput("", vi.fn()));
  expect(restored.result.current.language).toBe("en-US");
});
it("reports denied permission and does not leave listening active", () => {
  const { result } = renderHook(() => useVoiceInput("", vi.fn()));
  act(() => result.current.toggle());
  act(() => instance?.onerror?.({ error: "not-allowed" }));
  expect(toast).toHaveBeenCalledWith(
    "Please allow microphone access in your browser to use voice input.",
  );
  expect(result.current.listening).toBe(false);
});
it("disables recognition when neither browser API exists", () => {
  Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
  Object.defineProperty(window, "webkitSpeechRecognition", {
    configurable: true,
    value: undefined,
  });
  const { result } = renderHook(() => useVoiceInput("", vi.fn()));
  expect(result.current.supported).toBe(false);
});
it("starts in the picked language and remembers it", () => {
  const { result } = renderHook(() => useVoiceInput("", vi.fn()));
  act(() => result.current.start("hi-IN"));
  expect(instance?.lang).toBe("hi-IN");
  expect(result.current.listening).toBe(true);
  expect(localStorage.getItem("aidoc:voice-language")).toBe("hi-IN");
});
