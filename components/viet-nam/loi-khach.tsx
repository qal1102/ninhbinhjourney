"use client";

import { useState } from "react";
import { nguoiViet, type LoiTrich } from "@/domain/danh-gia-ngoai";
import type { NgonNgu } from "@/lib/ngon-ngu";

/**
 * Một lời khách: trích ngắn, chữ nghiêng, không tên người viết, luôn có liên
 * kết về bài gốc. Khách xem tiếng Việt thấy bản dịch (nếu lời viết tiếng khác),
 * bấm "xem lời gốc" để lật (kế hoạch VN mục 7.3).
 */
export function LoiKhach({ loi, lang, className }: { loi: LoiTrich; lang: NgonNgu; className?: string }) {
  const dich = lang === "vi" ? (loi.ngonNgu !== "vi" ? loi.dichVi : undefined) : loi.ngonNgu !== "en" ? loi.dichEn : undefined;
  const [xemGoc, setXemGoc] = useState(false);
  const chu = dich && !xemGoc ? dich : loi.goc;
  const nguon = loi.nguon === "google" ? "Google" : "Tripadvisor";
  return (
    <figure className={className}>
      <blockquote lang={dich && !xemGoc ? lang : loi.ngonNgu} className="font-display text-lg italic leading-snug sm:text-xl">
        “{chu}”
      </blockquote>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs opacity-70">
        <span>{nguoiViet(loi.ngonNgu)[lang]}</span>
        {loi.sao ? <span>· {loi.sao} {lang === "en" ? (loi.sao === 1 ? "star" : "stars") : "sao"}</span> : null}
        {loi.lienKet ? (
          <a href={loi.lienKet} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            · {lang === "en" ? `read on ${nguon}` : `đọc trên ${nguon}`}
          </a>
        ) : null}
        {dich ? (
          <button type="button" onClick={() => setXemGoc((x) => !x)} className="min-h-6 underline underline-offset-2" aria-pressed={xemGoc}>
            · {xemGoc ? (lang === "en" ? "show translation" : "xem bản dịch") : lang === "en" ? "show original" : "xem lời gốc"}
          </button>
        ) : null}
      </figcaption>
    </figure>
  );
}
