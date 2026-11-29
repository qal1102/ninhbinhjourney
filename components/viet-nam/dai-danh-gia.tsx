"use client";

import { useReducedMotion } from "@/components/shared/use-reduced-motion";
import type { TomTatVung } from "@/lib/danh-gia-ngoai/tom-tat";
import type { NgonNgu } from "@/lib/ngon-ngu";
import { LoiKhach } from "./loi-khach";

/**
 * Dải lời khách trong một chương trang chủ (kế hoạch VN mục 7.3):
 * bên trái điểm chung chữ thật lớn, bên phải lời khách trôi ngang chậm.
 * Dải dừng khi rê chuột, chạm hay đưa phím vào; giảm chuyển động thì ba lời đứng yên.
 * Không có dữ liệu thì chương không gọi tới component này.
 */
export function DaiDanhGia({ t, lang, mauNhan }: { t: TomTatVung; lang: NgonNgu; mauNhan: string }) {
  const giam = useReducedMotion();
  const so = (n: number, le = 1) => n.toLocaleString(lang === "en" ? "en-GB" : "vi-VN", { minimumFractionDigits: le, maximumFractionDigits: le });
  const dongCapNhat = t.capNhat
    ? t.cu
      ? lang === "en" ? `Last updated ${t.capNhat}` : `Lần cập nhật gần nhất: ${t.capNhat}`
      : lang === "en" ? `updated ${t.capNhat}` : `cập nhật ${t.capNhat}`
    : null;
  const chay = !giam && t.loi.length > 2;
  const loi = chay ? [...t.loi, ...t.loi] : t.loi.slice(0, 3);

  return (
    <section className="vn-dai-danh-gia mt-12 border-t pt-8" style={{ borderColor: "color-mix(in srgb, currentColor 18%, transparent)" }} aria-label={lang === "en" ? "What visitors say" : "Khách nói gì"} data-dai-danh-gia>
      {/* minmax(0,…): dải lời trôi rộng bằng w-max, đừng để nó kéo cột rộng quá màn hình. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <div>
          {t.tongNen ? (
            <>
              <p className="font-display text-7xl leading-none" style={{ color: mauNhan }}>{so(t.tongNen.diem)}</p>
              <p className="mt-2 text-sm leading-snug opacity-80">
                {lang === "en"
                  ? `from ${so(t.tongNen.soDanhGia, 0)} reviews on ${t.tongNen.tenNguon.join(" and ")}`
                  : `trên ${so(t.tongNen.soDanhGia, 0)} đánh giá ${t.tongNen.tenNguon.join(" và ")}`}
              </p>
            </>
          ) : null}
          {t.diem30 != null && t.so30 > 0 ? (
            <p className="mt-2 text-xs opacity-70">
              {lang === "en" ? `Last 30 days: ${so(t.diem30)} from ${t.so30} new reviews` : `30 ngày qua: ${so(t.diem30)} từ ${t.so30} lời mới`}
            </p>
          ) : null}
          {dongCapNhat ? <p className="mt-1 text-xs opacity-60">{dongCapNhat}</p> : null}
        </div>
        <div className="min-w-0">
          {t.cau ? <p className="mb-5 text-base font-semibold">{t.cau[lang]}</p> : null}
          {loi.length ? (
            <div className={chay ? "vn-loi-truot overflow-hidden" : ""} tabIndex={chay ? 0 : undefined} aria-label={chay ? (lang === "en" ? "Visitor quotes, scrolling; hover or focus to pause" : "Lời khách đang trôi; rê chuột hay chạm để dừng") : undefined}>
              <ul className={chay ? "vn-loi-bang flex w-max gap-10" : "grid gap-6 sm:grid-cols-3"}>
                {loi.map((l, i) => (
                  <li key={`${l.id}-${i}`} className={chay ? "w-[min(78vw,22rem)] shrink-0" : ""} inert={chay && i >= t.loi.length ? true : undefined}>
                    <LoiKhach loi={l} lang={lang} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
