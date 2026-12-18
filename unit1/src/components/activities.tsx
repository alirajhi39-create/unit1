import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Station, Block } from "../data";
import { sfx, speak, onVoiceChange, currentVoice } from "../sound";
import { shuffleQ } from "../utils/shuffle";
import { Photo, Gallery } from "./Photo";

export type DoneFn = (points: number, correct: number, total: number) => void;
type P<K extends Station["kind"]> = { st: Extract<Station, { kind: K }>; onDone: DoneFn; onAttempt: () => void };

const penal = (pts: number, wrong: number) => Math.round(pts * (wrong === 0 ? 1 : wrong === 1 ? 0.7 : 0.4));

export function Feedback({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div className={`animate-pop mt-4 rounded-2xl border-2 p-4 text-center text-lg font-black ${ok ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-rose-300 bg-rose-50 text-rose-700"}`}>
      {children}
    </div>
  );
}

export function useVoiceKey() {
  const [k, setK] = useState(currentVoice());
  useEffect(() => onVoiceChange(setK), []);
  return k;
}
export function ListenBtn({ text, k, compact }: { text: string; k: string; compact?: boolean }) {
  const playing = useVoiceKey() === k;
  return (
    <button className={`btn-ghost shrink-0 px-3 py-1.5 text-sm ${playing ? "animate-pulse border-r-gold bg-r-gold/20" : ""}`} onClick={() => speak(text, k)} title={playing ? "إيقاف" : "استماع"}>
      {playing ? "⏹ إيقاف" : compact ? "🔊" : "🔊 استماع"}
    </button>
  );
}

function shuffle<T>(a: T[], avoidSame = true): T[] {
  const orig = JSON.stringify(a);
  for (let t = 0; t < 20; t++) {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    if (!avoidSame || JSON.stringify(b) !== orig) return b;
  }
  return [...a].reverse();
}

/* ======================= MCQ ======================= */
export function MCQActivity({ st, onDone, onAttempt }: P<"mcq">) {
  const per = st.points / st.questions.length;
  const [questions] = useState(() => st.questions.map((q) => shuffleQ(q)));
  const [state, setState] = useState(() => st.questions.map(() => ({ picked: -1, wrongs: [] as number[], solved: false, firstOk: false })));
  const pick = (qi: number, oi: number) => {
    const s = state[qi];
    if (s.solved || s.wrongs.includes(oi)) return;
    const ok = oi === questions[qi].correct;
    ok ? sfx.correct() : sfx.wrong();
    if (!ok) onAttempt();
    const next = state.map((x, i) => (i === qi ? { picked: oi, wrongs: ok ? x.wrongs : [...x.wrongs, oi], solved: ok, firstOk: ok && x.wrongs.length === 0 } : x));
    setState(next);
    if (next.every((x) => x.solved)) {
      const correct = next.filter((x) => x.firstOk).length;
      setTimeout(() => onDone(Math.round(correct * per), correct, st.questions.length), 700);
    }
  };
  return (
    <div className="space-y-5">
      {st.intro && (
        <div className="rounded-2xl border-2 border-r-gold/40 bg-r-sand p-5 text-lg font-bold leading-loose text-slate-700">
          <div className="mb-2 flex items-center justify-between gap-2"><span className="font-black text-r-gold-dark">📖 اقرأ</span><ListenBtn text={st.intro} k={`st-${st.id}`} /></div>
          {st.intro}
        </div>
      )}
      {questions.map((q, qi) => (
        <div key={qi} className="rounded-2xl border-2 border-emerald-100 bg-white p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <h3 className="text-lg font-black text-r-deep sm:text-xl">{st.questions.length > 1 && <span className="ml-2 inline-grid h-8 w-8 place-items-center rounded-full bg-r-green text-base text-white">{qi + 1}</span>}{q.q}</h3>
            <ListenBtn text={`${q.q} ${q.options.join("، ")}`} k={`st-${st.id}-q${qi}`} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {q.options.map((o, oi) => {
              const s = state[qi];
              const isOk = s.solved && oi === q.correct;
              const isWrong = s.wrongs.includes(oi);
              return (
                <button key={oi} onClick={() => pick(qi, oi)} disabled={s.solved && !isOk}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-right text-lg font-black transition ${isOk ? "animate-pop border-emerald-500 bg-emerald-50 text-emerald-800" : isWrong ? "animate-shake border-rose-400 bg-rose-50 text-rose-700 line-through" : "border-emerald-100 bg-r-mint/40 text-slate-700 hover:border-r-green hover:bg-r-mint"}`}>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-sm ${isOk ? "border-emerald-500 bg-emerald-500 text-white" : isWrong ? "border-rose-400 bg-rose-400 text-white" : "border-emerald-300 bg-white text-r-green"}`}>{isOk ? "✓" : isWrong ? "✗" : "ابجد"[oi]}</span>
                  {o}
                </button>
              );
            })}
          </div>
          {state[qi].solved && <Feedback ok>🎉 أحسنت! إجابة صحيحة {state[qi].firstOk ? `(+${Math.round(per)} نقاط)` : "(بعد المحاولة)"}</Feedback>}
          {!state[qi].solved && state[qi].wrongs.length > 0 && <Feedback ok={false}>❌ إجابة غير صحيحة، حاول مرة أخرى 💪</Feedback>}
        </div>
      ))}
    </div>
  );
}

/* ======================= ORDER (drag & drop) ======================= */
export function OrderActivity({ st, onDone, onAttempt }: P<"order">) {
  const [items, setItems] = useState(() => shuffle(st.items));
  const [drag, setDrag] = useState<number | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [wrong, setWrong] = useState(0);
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [solved, setSolved] = useState(false);

  const move = (from: number, to: number) => {
    if (from === to || solved) return;
    const b = [...items];
    const [x] = b.splice(from, 1);
    b.splice(to, 0, x);
    setItems(b); setChecked(null); sfx.click();
  };
  const tap = (i: number) => {
    if (solved) return;
    if (sel === null) setSel(i);
    else { if (sel !== i) { const b = [...items]; [b[sel], b[i]] = [b[i], b[sel]]; setItems(b); setChecked(null); sfx.click(); } setSel(null); }
  };
  const check = () => {
    const res = items.map((x, i) => x === st.items[i]);
    setChecked(res);
    if (res.every(Boolean)) { setSolved(true); sfx.correct(); setTimeout(() => onDone(penal(st.points, wrong), 1, 1), 1200); }
    else { setWrong((w) => w + 1); onAttempt(); sfx.wrong(); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 rounded-2xl bg-r-mint p-4">
        <p className="text-lg font-black text-r-deep">🧩 {st.prompt}</p>
        <ListenBtn text={st.prompt} k={`st-${st.id}`} />
      </div>
      <p className="text-center text-sm font-bold text-slate-500">اسحب البطاقة وأفلتها في مكانها، أو اضغط على بطاقتين لتبديل مكانهما 👆</p>
      <div className="rounded-3xl border-2 border-dashed border-emerald-200 bg-r-mint/30 p-4">
        {st.fixed && (
          <div className="mb-3 rounded-2xl border-2 border-r-gold/50 bg-r-sand px-4 py-3 text-center">
            <span className="ayah text-2xl font-bold text-r-deep sm:text-3xl">﴿{st.fixed}﴾</span>
            <span className="mr-2 rounded-full bg-r-gold/20 px-2 py-0.5 text-xs font-black text-r-gold-dark">ثابتة</span>
          </div>
        )}
        <div className={`grid gap-3 ${st.items.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
          {items.map((it, i) => {
            const c = checked?.[i];
            return (
              <div key={it} className="flex flex-col items-center gap-1">
                <span className="text-xs font-black text-slate-400">الخانة {i + 1}</span>
                <div draggable={!solved}
                  onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); if (drag !== null) move(drag, i); setDrag(null); }}
                  onDragEnd={() => setDrag(null)}
                  onClick={() => tap(i)}
                  className={`flex min-h-20 w-full cursor-grab select-none items-center ${st.itemImages ? "justify-start" : "justify-center"} rounded-2xl border-2 px-3 py-4 text-center text-lg font-black shadow-sm transition active:cursor-grabbing ${st.fixed ? "ayah text-2xl" : ""} ${solved ? "border-emerald-500 bg-emerald-50 text-emerald-800" : c === true ? "border-emerald-400 bg-emerald-50 text-emerald-800" : c === false ? "animate-shake border-rose-400 bg-rose-50 text-rose-700" : sel === i ? "scale-105 border-r-gold bg-r-gold/20 text-r-deep" : drag === i ? "opacity-50" : "border-emerald-200 bg-white text-r-deep hover:border-r-green"}`}>
                  <span className="ml-2 text-slate-300">⋮⋮</span>
                  {st.itemImages && (st.itemImages[it] ? <Photo img={st.itemImages[it]} round zoom={false} className="ml-2 h-12 w-12 shrink-0 border-2 border-r-gold" /> : <span className="ml-2 grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-r-gold bg-r-sand text-2xl">👑</span>)}
                  {it}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {!solved && <div className="text-center"><button className="btn-primary px-10" onClick={check}>✔️ تحقق من الترتيب</button></div>}
      {solved && <Feedback ok>🎉 {st.success}</Feedback>}
      {!solved && checked && <Feedback ok={false}>❌ الترتيب غير صحيح بعد — البطاقات الخضراء في مكانها الصحيح، أعد ترتيب الحمراء 💪</Feedback>}
    </div>
  );
}

/* ======================= FILL BLANKS (tap a word → it drops into the blank) ======================= */
export function FillActivity({ st, onDone, onAttempt }: P<"fill">) {
  const blanks = useMemo(() => st.segments.flat().filter((x): x is { blank: number; answer: string } => typeof x !== "string"), [st]);
  const [words] = useState(() => shuffle(st.words, true));
  const [fill, setFill] = useState<(string | null)[]>(() => blanks.map(() => null));
  const [misses, setMisses] = useState<number[]>(() => blanks.map(() => 0));
  const [bad, setBad] = useState<{ w: string; i: number } | null>(null);
  const [dropped, setDropped] = useState<number | null>(null);
  const current = fill.findIndex((f) => !f);
  const solved = current < 0;
  const used = (w: string) => fill.includes(w);
  const per = st.points / blanks.length;

  const tap = (w: string) => {
    if (solved || used(w) || bad) return;
    const i = current;
    if (w === blanks[i].answer) {
      const next = [...fill]; next[i] = w;
      setFill(next); setDropped(i); sfx.correct();
      if (next.every(Boolean)) {
        const pts = Math.round(blanks.reduce((a, _, k) => a + (misses[k] === 0 ? per : misses[k] === 1 ? per / 2 : 0), 0));
        const firstTry = misses.filter((m) => m === 0).length;
        setTimeout(() => onDone(pts, firstTry, blanks.length), 1300);
      }
    } else {
      setBad({ w, i }); sfx.wrong(); onAttempt();
      setMisses((m) => m.map((x, k) => (k === i ? x + 1 : x)));
      setTimeout(() => setBad(null), 900);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 rounded-2xl bg-r-mint p-4">
        <p className="text-lg font-black text-r-deep">✍️ {st.prompt}</p>
        <ListenBtn text={st.prompt} k={`st-${st.id}`} />
      </div>

      {/* sentences with blanks */}
      <div className="space-y-4 rounded-2xl border-2 border-emerald-100 bg-white p-5">
        {st.segments.map((line, li) => (
          <p key={li} className="text-lg font-bold leading-[3.4rem] text-slate-700 sm:text-xl">
            {line.map((seg, si) => {
              if (typeof seg === "string") return <span key={si}>{seg}</span>;
              const i = seg.blank;
              const isCur = i === current;
              const isBad = bad?.i === i;
              return (
                <span key={si} className="relative mx-1 inline-block align-middle">
                  {isCur && !isBad && <span className="absolute -top-6 left-1/2 -translate-x-1/2 animate-bounce text-lg">👇</span>}
                  <span className={`inline-flex min-w-28 items-center justify-center rounded-xl border-2 px-3 py-0.5 font-black transition ${fill[i] ? `border-solid border-emerald-500 bg-emerald-50 text-emerald-800 ${dropped === i ? "drop-in" : ""}` : isBad ? "drop-in animate-shake border-solid border-rose-400 bg-rose-50 text-rose-700" : isCur ? "border-dashed border-r-gold bg-r-gold/15 text-r-gold-dark ring-4 ring-r-gold/20" : "border-dashed border-slate-300 bg-slate-50 text-slate-300"}`}>
                    {fill[i] ?? (isBad ? bad!.w : "______")}
                    {fill[i] && <span className="mr-1 text-sm">✓</span>}
                  </span>
                </span>
              );
            })}
          </p>
        ))}
      </div>

      {/* word bank */}
      {!solved && (
        <>
          <p className="text-center font-black text-r-deep">👆 اضغط على الكلمة المناسبة للفراغ رقم {current + 1} من {blanks.length}</p>
          <div className="flex flex-wrap justify-center gap-3 rounded-2xl border-2 border-dashed border-r-gold/50 bg-r-sand p-4">
            {words.map((w) => {
              const u = used(w);
              const isBad = bad?.w === w;
              return (
                <button key={w} onClick={() => tap(w)} disabled={u || !!bad}
                  className={`rounded-2xl border-2 px-5 py-3 text-lg font-black shadow-sm transition ${u ? "invisible" : isBad ? "animate-shake border-rose-400 bg-rose-50 text-rose-600" : "cursor-pointer border-r-gold bg-white text-r-deep hover:-translate-y-1 hover:bg-r-gold/20 active:scale-95"}`}>
                  {w}
                </button>
              );
            })}
          </div>
        </>
      )}
      {bad && <Feedback ok={false}>❌ «{bad.w}» ليست الكلمة المناسبة لهذا الفراغ — جرّب كلمة أخرى 💪</Feedback>}
      {solved && <Feedback ok>🎉 ممتاز! أكملت جميع الفراغات بشكل صحيح.</Feedback>}
    </div>
  );
}

/* ======================= TRUE / FALSE ======================= */
export function TFActivity({ st, onDone, onAttempt }: P<"tf">) {
  const [ans, setAns] = useState<(boolean | null)[]>(() => st.statements.map(() => null));
  const [checked, setChecked] = useState(false);
  const per = st.points / st.statements.length;
  const correct = st.statements.filter((s, i) => ans[i] === s.a).length;
  const check = () => {
    if (ans.some((a) => a === null)) { sfx.wrong(); return alert("أجب عن جميع العبارات أولاً ✅❌"); }
    setChecked(true); onAttempt();
    correct === st.statements.length ? sfx.correct() : sfx.wrong();
  };
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 rounded-2xl bg-r-mint p-4">
        <p className="text-lg font-black text-r-deep">✅ {st.prompt}</p>
        <ListenBtn text={st.statements.map((s) => s.s).join(" . ")} k={`st-${st.id}`} />
      </div>
      {st.statements.map((s, i) => {
        const ok = checked && ans[i] === s.a;
        const bad = checked && ans[i] !== s.a;
        return (
          <div key={i} className={`flex flex-col gap-3 rounded-2xl border-2 p-4 sm:flex-row sm:items-center ${ok ? "border-emerald-400 bg-emerald-50" : bad ? "border-rose-300 bg-rose-50" : "border-emerald-100 bg-white"}`}>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-r-green font-black text-white">{i + 1}</span>
            <p className="flex-1 text-lg font-bold text-slate-700">{s.s}{bad && <span className="mr-2 text-sm font-black text-rose-600">(الصواب: {s.a ? "صح" : "خطأ"})</span>}</p>
            <div className="flex gap-2">
              {[true, false].map((v) => (
                <button key={String(v)} disabled={checked} onClick={() => { const b = [...ans]; b[i] = v; setAns(b); sfx.click(); }}
                  className={`cursor-pointer rounded-xl border-2 px-5 py-2 font-black transition ${ans[i] === v ? (v ? "border-emerald-500 bg-emerald-500 text-white" : "border-rose-500 bg-rose-500 text-white") : "border-slate-200 bg-white text-slate-600 hover:border-r-green"}`}>
                  {v ? "✔ صح" : "✖ خطأ"}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {!checked && <div className="text-center"><button className="btn-primary px-10" onClick={check}>✔️ تحقق من الإجابات</button></div>}
      {checked && (
        <>
          <Feedback ok={correct >= 3}>{correct === st.statements.length ? "🎉 رائع! جميع إجاباتك صحيحة" : `أجبت إجابة صحيحة عن ${correct} من ${st.statements.length} عبارات`} (+{Math.round(correct * per)} نقاط)</Feedback>
          <div className="text-center"><button className="btn-gold px-10" onClick={() => onDone(Math.round(correct * per), correct, st.statements.length)}>متابعة ←</button></div>
        </>
      )}
    </div>
  );
}

/* ======================= READ CONTENT ======================= */
function Box({ children, tone = "mint" }: { children: ReactNode; tone?: "mint" | "sand" | "white" }) {
  const t = tone === "sand" ? "border-r-gold/40 bg-r-sand" : tone === "white" ? "border-emerald-100 bg-white" : "border-emerald-100 bg-r-mint/60";
  return <div className={`rounded-2xl border-2 p-5 ${t}`}>{children}</div>;
}
const H = ({ children }: { children: ReactNode }) => <h3 className="mb-3 text-xl font-black text-r-deep">{children}</h3>;

function BlocksView({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "hero": return (
            <div key={i} className="relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl border-2 border-r-gold/50 bg-gradient-to-l from-r-sand via-white to-r-mint p-5 sm:flex-row">
              <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-r-gold/10" />
              {b.photo ? (
                <div className="relative shrink-0">
                  <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-amber-200 via-r-gold to-r-gold-dark" />
                  <Photo img={b.photo} round className="relative h-36 w-36 border-4 border-white shadow-xl sm:h-40 sm:w-40" />
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-3xl drop-shadow">👑</span>
                </div>
              ) : <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-4 border-r-gold bg-gradient-to-br from-r-mint to-white text-5xl shadow-inner">{b.icon}</div>}
              <div className="relative text-center sm:text-right"><h3 className="ayah text-3xl font-bold text-r-deep sm:text-4xl">{b.title}</h3>{b.subtitle && <p className="mt-2 inline-block rounded-full bg-r-green px-4 py-1 text-sm font-black text-white">{b.subtitle}</p>}</div>
            </div>
          );
          case "gallery": return <Gallery key={i} items={b.items} title={b.title} />;
          case "lead": return <Box key={i} tone="sand"><p className="text-center text-xl font-black leading-loose text-r-deep">{b.icon} {b.text}</p></Box>;
          case "section": return (
            <Box key={i} tone="white">
              <H>{b.icon} {b.title}</H>
              {b.text && <p className="text-lg font-bold leading-loose text-slate-700">{b.text}</p>}
              {b.list && <ul className="mt-2 space-y-2">{b.list.map((x) => <li key={x} className="flex items-start gap-2 rounded-xl bg-r-mint/50 p-3 text-lg font-bold leading-relaxed text-slate-700"><span className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-r-green bg-white" />{x}</li>)}</ul>}
            </Box>
          );
          case "info": return (
            <div key={i} className="overflow-hidden rounded-2xl border-2 border-r-green/40 bg-white">
              <p className="bg-r-green px-4 py-2 font-black text-white">💡 {b.title}</p>
              <ul className="space-y-1.5 p-4">{b.list.map((x) => <li key={x} className="flex items-start gap-2 font-bold text-slate-700"><span className="text-r-green">◀</span>{x}</li>)}</ul>
            </div>
          );
          case "quote": return <Box key={i} tone="sand"><p className="ayah text-center text-2xl font-bold leading-loose text-r-deep">{b.text}</p>{b.source && <p className="mt-2 text-center text-sm font-black text-slate-500">{b.source}</p>}</Box>;
          case "chips": return (
            <Box key={i}>
              <p className="mb-3 text-center"><span className="rounded-full bg-r-green px-4 py-1.5 font-black text-white">{b.title}</span></p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{b.items.map((x) => <span key={x} className="rounded-xl border-2 border-emerald-200 bg-white px-3 py-2 text-center font-black text-r-deep">{x}</span>)}</div>
            </Box>
          );
          case "cards": return <div key={i} className="grid grid-cols-2 gap-3 lg:grid-cols-4">{b.items.map(([ic, t, d], n) => <div key={t} className="relative rounded-2xl border-2 border-r-gold/50 bg-white p-4 text-center shadow-sm"><span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-r-gold text-sm font-black text-r-deep">{n + 1}</span><div className="text-4xl">{ic}</div><p className="mt-2 font-black text-r-deep">{t}</p><p className="text-sm font-bold text-slate-500">{d}</p></div>)}</div>;
          case "note": return <Box key={i} tone="white"><p className="text-center text-lg font-black text-r-green">📌 {b.text}</p></Box>;
        }
      })}
    </>
  );
}

export function ReadActivity({ st, onDone }: P<"read">) {
  let body: ReactNode = null;
  let tts = st.tts ?? "";
  if (st.blocks) {
    body = <BlocksView blocks={st.blocks} />;
    if (!tts) tts = st.title;
  }
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><ListenBtn text={tts} k={`st-${st.id}`} /></div>
      {body}
      <div className="pt-2 text-center"><button className="btn-primary px-10 py-4" onClick={() => { sfx.correct(); onDone(st.points, 1, 1); }}>✅ قرأت وفهمت — أتمم المحطة</button></div>
    </div>
  );
}

/* ======================= CLASSIFY (tap an item, then tap its category) ======================= */
export function ClassifyActivity({ st, onDone, onAttempt }: P<"classify">) {
  const [items] = useState(() => shuffle(st.items.map((it, i) => ({ ...it, i })), true));
  const [placed, setPlaced] = useState<Record<number, number>>({});
  const [misses, setMisses] = useState<Record<number, number>>({});
  const [sel, setSel] = useState<number | null>(null);
  const [bad, setBad] = useState<number | null>(null);
  const [dropCat, setDropCat] = useState<number | null>(null);
  const total = st.items.length;
  const done = Object.keys(placed).length === total;
  const per = st.points / total;

  const put = (itemIdx: number, cat: number) => {
    if (placed[itemIdx] !== undefined || done) return;
    if (st.items[itemIdx].cat === cat) {
      const next = { ...placed, [itemIdx]: cat };
      setPlaced(next); setSel(null); setDropCat(cat); sfx.correct();
      setTimeout(() => setDropCat(null), 500);
      if (Object.keys(next).length === total) {
        const pts = Math.round(st.items.reduce((a, _, k) => a + ((misses[k] ?? 0) === 0 ? per : (misses[k] ?? 0) === 1 ? per / 2 : 0), 0));
        const firstTry = st.items.filter((_, k) => !(misses[k] ?? 0)).length;
        setTimeout(() => onDone(pts, firstTry, total), 1300);
      }
    } else {
      setBad(cat); sfx.wrong(); onAttempt();
      setMisses((m) => ({ ...m, [itemIdx]: (m[itemIdx] ?? 0) + 1 }));
      setTimeout(() => setBad(null), 700);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 rounded-2xl bg-r-mint p-4">
        <p className="text-lg font-black text-r-deep">🗂️ {st.prompt}</p>
        <ListenBtn text={st.prompt + " " + st.items.map((x) => x.text).join("، ")} k={`st-${st.id}`} />
      </div>
      {!done && (
        <div className="rounded-2xl border-2 border-dashed border-r-gold/50 bg-r-sand p-4">
          <p className="mb-3 text-center text-sm font-black text-r-deep">{sel === null ? "👆 اضغط على الإنجاز أولاً" : "👇 الآن اضغط على المجال المناسب"}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {items.map((it) => placed[it.i] === undefined && (
              <button key={it.i} draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", String(it.i)); setSel(it.i); }} onClick={() => { setSel(sel === it.i ? null : it.i); sfx.click(); }}
                className={`cursor-pointer rounded-2xl border-2 px-4 py-2.5 font-black shadow-sm transition ${sel === it.i ? "scale-105 border-r-green bg-r-green text-white" : "border-r-gold bg-white text-r-deep hover:-translate-y-0.5 hover:bg-r-gold/20"}`}>
                {it.text}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-3">
        {st.categories.map((c, ci) => (
          <div key={c.name} onClick={() => sel !== null && put(sel, ci)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const i = Number(e.dataTransfer.getData("text/plain")); if (!Number.isNaN(i)) put(i, ci); }}
            className={`min-h-40 overflow-hidden rounded-2xl border-2 transition ${bad === ci ? "animate-shake border-rose-400 bg-rose-50" : sel !== null ? "cursor-pointer border-r-green bg-r-mint/40 ring-4 ring-r-green/10 hover:bg-r-mint" : "border-emerald-100 bg-white"}`}>
            <p className="bg-gradient-to-l from-r-green to-r-deep px-4 py-2.5 text-center text-lg font-black text-white">{c.icon} {c.name}</p>
            <div className="space-y-2 p-3">
              {st.items.map((it, i) => placed[i] === ci && <p key={i} className={`rounded-xl border-2 border-emerald-300 bg-emerald-50 px-3 py-2 text-center text-sm font-black text-emerald-800 ${dropCat === ci ? "drop-in" : ""}`}>✓ {it.text}</p>)}
              {!st.items.some((_, i) => placed[i] === ci) && <p className="py-6 text-center text-sm font-bold text-slate-300">ضع الإنجازات هنا</p>}
            </div>
          </div>
        ))}
      </div>
      {bad !== null && <Feedback ok={false}>❌ ليس هذا هو المجال المناسب — جرّب مجالاً آخر 💪</Feedback>}
      {done && <Feedback ok>🎉 {st.success ?? "أحسنت! صنّفت جميع العناصر تصنيفاً صحيحاً."}</Feedback>}
    </div>
  );
}

/* ======================= MATCH (column A ↔ column B) ======================= */
const PAIR_COLORS = ["bg-sky-100 border-sky-400 text-sky-900", "bg-amber-100 border-amber-400 text-amber-900", "bg-violet-100 border-violet-400 text-violet-900", "bg-rose-100 border-rose-400 text-rose-900", "bg-lime-100 border-lime-500 text-lime-900", "bg-teal-100 border-teal-400 text-teal-900"];
export function MatchActivity({ st, onDone, onAttempt }: P<"match">) {
  const [right] = useState(() => shuffle(st.pairs.map((p, i) => ({ text: p.b, i })), true));
  const [linked, setLinked] = useState<Record<number, number>>({}); // a index -> order number
  const [selA, setSelA] = useState<number | null>(null);
  const [bad, setBad] = useState<number | null>(null);
  const [misses, setMisses] = useState<Record<number, number>>({});
  const total = st.pairs.length;
  const done = Object.keys(linked).length === total;
  const per = st.points / total;

  const pickB = (bi: number) => {
    if (selA === null || linked[bi] !== undefined || done) return;
    if (bi === selA) {
      const next = { ...linked, [bi]: Object.keys(linked).length };
      setLinked(next); setSelA(null); sfx.correct();
      if (Object.keys(next).length === total) {
        const pts = Math.round(st.pairs.reduce((a, _, k) => a + ((misses[k] ?? 0) === 0 ? per : (misses[k] ?? 0) === 1 ? per / 2 : 0), 0));
        setTimeout(() => onDone(pts, st.pairs.filter((_, k) => !(misses[k] ?? 0)).length, total), 1300);
      }
    } else {
      setBad(bi); sfx.wrong(); onAttempt();
      setMisses((m) => ({ ...m, [selA]: (m[selA] ?? 0) + 1 }));
      setTimeout(() => setBad(null), 700);
    }
  };
  const colorOf = (i: number) => (linked[i] !== undefined ? PAIR_COLORS[linked[i] % PAIR_COLORS.length] : "");

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 rounded-2xl bg-r-mint p-4">
        <p className="text-lg font-black text-r-deep">🔗 {st.prompt}</p>
        <ListenBtn text={st.prompt + " " + st.pairs.map((p) => p.a).join("، ")} k={`st-${st.id}`} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <div className="space-y-2.5">
          <p className="mx-auto w-fit rounded-full bg-r-green px-5 py-1 text-lg font-black text-white">أ</p>
          {st.pairs.map((p, i) => (
            <button key={i} disabled={linked[i] !== undefined || done} onClick={() => { setSelA(selA === i ? null : i); sfx.click(); }}
              className={`relative flex min-h-16 w-full items-center justify-center rounded-2xl border-2 px-3 py-3 text-center font-black transition ${linked[i] !== undefined ? `${colorOf(i)} drop-in` : selA === i ? "scale-[1.03] cursor-pointer border-r-green bg-r-green text-white shadow-lg" : "cursor-pointer border-r-green/40 bg-gradient-to-l from-r-green to-teal-600 text-white hover:brightness-110"}`}>
              {linked[i] !== undefined && <span className="absolute right-2 top-1 text-xs">✓ {linked[i] + 1}</span>}
              {p.a}
            </button>
          ))}
        </div>
        <div className="space-y-2.5">
          <p className="mx-auto w-fit rounded-full bg-r-gold px-5 py-1 text-lg font-black text-r-deep">ب</p>
          {right.map((r) => (
            <button key={r.i} disabled={linked[r.i] !== undefined || done} onClick={() => pickB(r.i)}
              className={`relative flex min-h-16 w-full items-center justify-center rounded-2xl border-2 px-3 py-3 text-center font-bold transition ${linked[r.i] !== undefined ? `${colorOf(r.i)} drop-in` : bad === r.i ? "animate-shake border-rose-400 bg-rose-50 text-rose-700" : selA !== null ? "cursor-pointer border-r-gold bg-r-gold/10 text-r-deep ring-4 ring-r-gold/15 hover:bg-r-gold/25" : "border-sky-300 bg-white text-r-deep"}`}>
              {linked[r.i] !== undefined && <span className="absolute right-2 top-1 text-xs">✓ {linked[r.i] + 1}</span>}
              {r.text}
            </button>
          ))}
        </div>
      </div>
      {!done && <p className="text-center text-sm font-black text-slate-500">{selA === null ? "👆 اختر عبارة من العمود (أ)" : "👈 الآن اختر ما يناسبها من العمود (ب)"}</p>}
      {bad !== null && <Feedback ok={false}>❌ ليست هي العبارة المناسبة — جرّب مرة أخرى 💪</Feedback>}
      {done && <Feedback ok>🎉 {st.success ?? "أحسنت! ربطت جميع العبارات ربطاً صحيحاً."}</Feedback>}
    </div>
  );
}
