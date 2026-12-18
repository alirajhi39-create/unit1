import type { Img } from "./types";

/** Photos from Pexels (free to use). Slots can be replaced by the teacher with the textbook photos. */
export const IMG = {
  manuscript: { slot: "book-1", srcs: ["/images/history/book-1.jpg", "/images/history/manuscript.jpg"], caption: "نسخة مخطوطة محفوظة بدارة الملك عبدالعزيز", credit: "burcubyzt_85 — Pexels", fallback: "📜" },
  calligraphy: { srcs: ["/images/history/calligraphy.jpg"], caption: "تدوين الأحداث", credit: "Adam Noor — Pexels", fallback: "✍️" },
  heritage: { slot: "book-2", srcs: ["/images/history/book-2.jpg", "/images/history/alula.jpg"], caption: "يحفظ تراث الأمم والمجتمعات", credit: "Hamza Gulzar — Pexels", fallback: "🏛️" },
  identity: { slot: "book-3", srcs: ["/images/history/book-3.jpg", "/images/history/flag.jpg"], caption: "يعزز الهوية والمواطنة", credit: "abul lais — Pexels", fallback: "🇸🇦" },
  future: { slot: "book-4", srcs: ["/images/history/book-4.jpg", "/images/history/riyadh.jpg"], caption: "يساعد على فهم الحاضر وتوقع المستقبل", credit: "Abdulmeilk Aldawsari — Pexels", fallback: "🏙️" },
  time: { srcs: ["/images/history/hourglass.jpg"], caption: "الزمن والمدة", credit: "Towfiqu barbhuiya — Pexels", fallback: "⏳" },
} satisfies Record<string, Img>;

export const BOOK_SLOTS: { slot: string; img: Img; where: string }[] = [
  { slot: "book-1", img: IMG.manuscript, where: "ص ١٢ — مخطوطة دارة الملك عبدالعزيز (المحطات ١ و٢)" },
  { slot: "book-2", img: IMG.heritage, where: "ص ١٢ — فوائد التاريخ ١: التراث (المحطة ٢)" },
  { slot: "book-3", img: IMG.identity, where: "ص ١٢ — فوائد التاريخ ٣: الهوية والمواطنة (المحطة ٢)" },
  { slot: "book-4", img: IMG.future, where: "ص ١٢ — فوائد التاريخ ٤: الحاضر والمستقبل (المحطتان ٢ و١١)" },
];
