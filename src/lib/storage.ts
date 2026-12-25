import { useCallback, useEffect, useState } from "react";
import type { PlanId } from "./plans";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  ts: number;
  /** Number of images sent with this message (full images are never stored). */
  imageCount?: number;
  /** Small JPEG copies for display; skipped when storage is full. */
  thumbs?: string[];
}

export interface HealthReport {
  summary: string;
  symptoms: string[];
  possibleConditions: string[];
  recommendations: string[];
  warningSigns: string[];
  findings?: string[];
  specialists?: string[];
  followUp: string;
  generatedAt: number;
}

export interface Consultation {
  id: string;
  doctorId: string;
  messages: ChatMessage[];
  report?: HealthReport;
  createdAt: number;
  updatedAt: number;
}

export interface Appointment {
  id: string;
  doctorId: string;
  date: string;
  time: string;
  patient: string;
  reason: string;
  createdAt: number;
}
export function getAppointments(uid: string): Appointment[] {
  return read(`aidoc:${uid}:appointments`, []);
}
export function getContacts(uid: string): number[] {
  return read(`aidoc:${uid}:contacts`, []);
}
export function saveContact(uid: string, now = Date.now()) {
  write(`aidoc:${uid}:contacts`, [...getContacts(uid), now]);
}
export function saveAppointment(uid: string, appointment: Appointment) {
  write(`aidoc:${uid}:appointments`, [...getAppointments(uid), appointment]);
}
const EVENT = "aidoc-storage";
const consultKey = (uid: string) => `aidoc:${uid}:consultations`;
const planKey = (uid: string) => `aidoc:${uid}:plan`;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT));
}

export function getConsultations(uid: string): Consultation[] {
  return read<Consultation[]>(consultKey(uid), []).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getConsultation(uid: string, id: string): Consultation | undefined {
  return getConsultations(uid).find((c) => c.id === id);
}

export function saveConsultation(uid: string, consultation: Consultation) {
  const list = read<Consultation[]>(consultKey(uid), []).filter((c) => c.id !== consultation.id);
  list.push(consultation);
  try {
    write(consultKey(uid), list);
  } catch {
    // Storage full: silently drop thumbnails and keep the conversation itself.
    const lean = list.map((c) => ({
      ...c,
      messages: c.messages.map(({ thumbs: _thumbs, ...m }) => m),
    }));
    try {
      write(consultKey(uid), lean);
    } catch (error) {
      console.warn("Could not save consultation", error);
    }
  }
}

export function getPlan(uid: string): PlanId {
  return read<PlanId>(planKey(uid), "free");
}

export function setPlan(uid: string, plan: PlanId) {
  write(planKey(uid), plan);
}

/** Reactive view of a user's saved consultations and plan (client-only, reads after mount). */
export function useUserData(uid: string | undefined) {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [plan, setPlanState] = useState<PlanId>("free");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [contacts, setContacts] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    if (!uid) {
      setConsultations([]);
      setPlanState("free");
      setAppointments([]);
      setContacts([]);
      setReady(false);
      return;
    }
    setAppointments(getAppointments(uid));
    setContacts(getContacts(uid));
    setConsultations(getConsultations(uid));
    setPlanState(getPlan(uid));
    setReady(true);
  }, [uid]);

  useEffect(() => {
    refresh();
    window.addEventListener(EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  return { consultations, plan, ready, appointments, contacts };
}
