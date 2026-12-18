import { useEffect, useState } from "react";
import { slotImage, useMediaVersion } from "../store";
import { createPortal } from "react-dom";
import type { Img } from "../lessons/types";

/** Photo with graceful fallback (tries each source, then shows an emoji card) and tap-to-zoom lightbox. */
export function Photo({ img, className = "", rounded = "rounded-2xl", round = false, showCaption = true, zoom = true }: { img: Img; className?: string; rounded?: string; round?: boolean; showCaption?: boolean; zoom?: boolean }) {
  useMediaVersion();
  const custom = img.slot ? slotImage(img.slot) : undefined;
  const srcs = custom ? [custom, ...img.srcs] : img.srcs;
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => setI(0), [custom]);
  const failed = i >= srcs.length;
  const src = srcs[i];
  const shape = round ? "rounded-full" : rounded;
  return (
    <figure className={`group relative overflow-hidden ${shape} ${className}`}>
      {failed ? (
        <div className={`grid h-full w-full place-items-center bg-gradient-to-br from-r-mint to-r-sand text-5xl ${shape}`}>{img.fallback ?? "🖼️"}</div>
      ) : (
        <img src={src} alt={img.caption ?? ""} loading="lazy" decoding="async" onError={() => setI((n) => n + 1)} onClick={() => zoom && setOpen(true)}
          className={`h-full w-full object-cover transition duration-500 ${zoom ? "cursor-zoom-in group-hover:scale-105" : ""} ${shape}`} />
      )}
      {showCaption && img.caption && !round && (
        <figcaption className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-r-green/90 px-3 py-1 text-xs font-black text-white shadow sm:text-sm">{img.caption}</figcaption>
      )}
      {open && !failed && createPortal(
        <div className="no-print fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4" onClick={() => setOpen(false)}>
          <div className="animate-pop max-h-full max-w-4xl text-center" onClick={(e) => e.stopPropagation()}>
            <img src={src} alt={img.caption ?? ""} className="mx-auto max-h-[78vh] rounded-2xl border-4 border-white object-contain shadow-2xl" />
            {img.caption && <p className="mt-3 text-xl font-black text-white">{img.caption}</p>}
            {img.credit && !(custom && i === 0) && <p className="mt-1 text-xs font-bold text-white/60" dir="ltr">📷 {img.credit}</p>}
            <button className="btn-gold mt-3 px-6 py-2" onClick={() => setOpen(false)}>✕ إغلاق</button>
          </div>
        </div>,
        document.body,
      )}
    </figure>
  );
}

export function Gallery({ items, title }: { items: Img[]; title?: string }) {
  if (!items.length) return null;
  const cols = items.length === 1 ? "grid-cols-1" : items.length === 2 ? "grid-cols-2" : "grid-cols-2 md:grid-cols-3";
  return (
    <div>
      {title && <p className="mb-2 font-black text-r-deep">📷 {title}</p>}
      <div className={`grid gap-3 ${cols}`}>
        {items.map((im, k) => (
          <Photo key={k} img={im} className={`${items.length === 1 ? "aspect-[16/7]" : "aspect-[4/3]"} border-4 border-white shadow-lg shadow-emerald-900/10 ${items.length === 3 && k === 0 ? "col-span-2 md:col-span-1" : ""}`} />
        ))}
      </div>
    </div>
  );
}
