import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const VOICE_LANGUAGES = [
  { code: "bn-BD", label: "বাংলা", name: "Bangla" },
  { code: "en-US", label: "English", name: "English" },
  { code: "hi-IN", label: "हिन्दी", name: "Hindi" },
  { code: "ur-PK", label: "اردو", name: "Urdu" },
  { code: "ar-SA", label: "العربية", name: "Arabic" },
  { code: "es-ES", label: "Español", name: "Spanish" },
  { code: "fr-FR", label: "Français", name: "French" },
] as const;
export type VoiceLanguage = (typeof VOICE_LANGUAGES)[number]["code"];
const isVoiceLanguage = (v: unknown): v is VoiceLanguage =>
  VOICE_LANGUAGES.some((l) => l.code === v);
interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecognitionEvent {
  results: ArrayLike<RecognitionResult>;
}
export interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type VoiceWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
const LANGUAGE_KEY = "aidoc:voice-language";

export function useVoiceInput(input: string, setInput: (text: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState<VoiceLanguage>("bn-BD");
  const recognition = useRef<Recognition | null>(null);
  const base = useRef("");
  const updateInput = useRef(setInput);
  updateInput.current = setInput;
  useEffect(() => {
    const voiceWindow = window as VoiceWindow;
    setSupported(Boolean(voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition));
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY);
      if (isVoiceLanguage(saved)) setLanguage(saved);
    } catch {
      /* Browser storage may be disabled. */
    }
    return () => {
      const current = recognition.current;
      if (current) {
        current.onresult = null;
        current.onerror = null;
        current.onend = null;
        current.abort();
      }
      recognition.current = null;
    };
  }, []);
  function stop() {
    const current = recognition.current;
    recognition.current = null;
    if (current) {
      current.onresult = null;
      current.onerror = null;
      current.onend = null;
      current.stop();
    }
    setListening(false);
  }
  function changeLanguage(value: VoiceLanguage) {
    stop();
    setLanguage(value);
    try {
      localStorage.setItem(LANGUAGE_KEY, value);
    } catch {
      /* Keep this session's choice. */
    }
  }
  function toggle() {
    if (recognition.current) {
      stop();
      return;
    }
    start(language);
  }
  function start(lang: VoiceLanguage) {
    if (recognition.current) stop();
    setLanguage(lang);
    try {
      localStorage.setItem(LANGUAGE_KEY, lang);
    } catch {
      /* Keep this session's choice. */
    }
    const voiceWindow = window as VoiceWindow;
    const Constructor = voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition;
    if (!Constructor) return;
    const current = new Constructor();
    recognition.current = current;
    base.current = input.trim();
    current.lang = lang;
    current.continuous = true;
    current.interimResults = true;
    current.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join("");
      updateInput.current([base.current, text.trim()].filter(Boolean).join(" "));
    };
    current.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed")
        toast("Please allow microphone access in your browser to use voice input.");
      else if (event.error !== "aborted")
        toast("Voice input stopped. Please try again or type your message.");
      stop();
    };
    current.onend = () => {
      if (recognition.current === current) {
        recognition.current = null;
        setListening(false);
      }
    };
    try {
      current.start();
      setListening(true);
    } catch {
      stop();
      toast("Voice input could not start. Please try again.");
    }
  }
  return { supported, listening, language, changeLanguage, toggle, start, stop };
}
