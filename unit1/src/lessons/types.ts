import type { ComponentType } from "react";

export type MCQ = { q: string; options: string[]; correct: number };

/** A photo with fallback sources (local first, then remote) */
export type Img = { srcs: string[]; caption?: string; credit?: string; fallback?: string; /** replaceable by the teacher (dashboard → صور الدرس) */ slot?: string };

/** Generic content blocks for "read" stations */
export type Block =
  | { type: "hero"; icon: string; title: string; subtitle?: string; photo?: Img }
  | { type: "gallery"; title?: string; items: Img[] }
  | { type: "lead"; text: string; icon?: string }
  | { type: "section"; title: string; icon?: string; text?: string; list?: string[] }
  | { type: "info"; title: string; list: string[] }
  | { type: "quote"; text: string; source?: string }
  | { type: "chips"; title: string; items: string[] }
  | { type: "cards"; items: [string, string, string][] }
  | { type: "note"; text: string };

export type Station = StationBase & { images?: Img[] };
type StationBase =
  | { id: number; icon: string; title: string; points: number; kind: "mcq"; intro?: string; questions: MCQ[] }
  | { id: number; icon: string; title: string; points: number; kind: "read"; blocks?: Block[]; tts?: string }
  | { id: number; icon: string; title: string; points: number; kind: "order"; prompt: string; fixed?: string; items: string[]; success: string; itemsAyah?: boolean; itemImages?: Record<string, Img> }
  | { id: number; icon: string; title: string; points: number; kind: "fill"; prompt: string; words: string[]; segments: (string | { blank: number; answer: string })[][] }
  | { id: number; icon: string; title: string; points: number; kind: "tf"; prompt: string; statements: { s: string; a: boolean }[] }
  | { id: number; icon: string; title: string; points: number; kind: "match"; prompt: string; pairs: { a: string; b: string }[]; success?: string }
  | { id: number; icon: string; title: string; points: number; kind: "classify"; prompt: string; categories: { name: string; icon: string }[]; items: { text: string; cat: number }[]; success?: string };

export type LessonMeta = {
  school: string; subject: string; grade: string; lessonNo: number; title: string; plainTitle: string;
  subtitle?: string; unit?: string; pages: string; hero: string; icon: string; evalPage: string;
};

export type Lesson = {
  id: string;
  meta: LessonMeta;
  totalPoints: number;
  stations: Station[];
  finalQuiz: MCQ[];
  strategies: { st: number; strategy: string; solution: string }[];
  bookPages: { page: number; title: string; blocks: { h: string; t: string }[] }[];
  home: { chips: [string, string][]; features: [string, string, string][]; banner: string; bannerAyah?: boolean };
  plan: { goals: string; time: string; evalTitle: string; evalSolutions: string[] };
  Art: ComponentType<{ className?: string }>;
  /** storage / sync isolation between lessons */
  syncNs: string;
  audioPrefix: string;
  heroLine: string;
  /** textbook photos the teacher can replace from the dashboard */
  photoSlots?: { slot: string; img: Img; where: string }[];
};
