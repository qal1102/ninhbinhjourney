"use client";

import { useState } from "react";
import { CHU_DE, CHU_DE_CAU } from "@/domain/danh-gia-ngoai";
import type { TomTatTrangVung } from "@/lib/danh-gia-ngoai/tom-tat";
import type { NgonNgu } from "@/lib/ngon-ngu";
import { MotLoi } from "./diem-va-danh-gia";

/**
 * "Khách đang nói gì" ở trang vùng (kế hoạch VN mục 7.3): điểm chung, hai cột
 * khen nhiều / phàn nàn nhiều mỗi chủ đề kèm một lời làm bằng chứng, rồi sáu
 * lời mới dạng cột chữ. Chỉ một công tắc Khách Việt / Khách quốc tế.
 */
export function KhachNoiGi({ t, lang, mauNhan }: { t: TomTatTrangVung; lang: NgonNgu; mauNhan: string }) {
  const [nhom, setNhom] = useState<"viet" | "quoc-te">(lang === "en" || t.loiViet.length === 0 ? "quoc-te" : "viet");
  const so = (n: number, le = 1) => n.toLocaleString(lang === "en" ? "en-GB" : "vi-VN", { minimumFractionDigits: le, maximumFractionDigits: le });
  const tenChuDe = (ma: keyof typeof CHU_DE) => (lang === "en" ? CHU_DE_CAU[ma].en.replace(/^the /, "").replace(/^./, (c) => c.toUpperCase()) : CHU_DE[ma]);
  const loi = nhom === "viet" ? t.loiViet : t.loiQuocTe;
  const capNhat = t.capNhat ? (t.cu ? (lang === "en" ? `Last updated ${t.capNhat}` : `Lần cập nhật gần nhất: ${t.capNhat}`) : lang === "en" ? `Updated ${t.capNhat}` : `Cập nhật ${t.capNhat}`) : null;

  const cot = (tieuDe: string, ds: TomTatTrangVung["khen"], tot: boolean) =>
    ds.length ? (
      <div>
        <h3 className="vn-nhan-nho" style={{ color: mauNhan }}>{tieuDe}</h3>
        <ul className="mt-4 grid gap-6">
          {ds.map(({ chuDe, loi: bangChung }) => (
            <li key={chuDe.ma}>
              <p className="font-display text-2xl">
                {tenChuDe(chuDe.ma)}{" "}
                <span className="text-sm opacity-60" style={{ fontFamily: "var(--font-body)" }}>
                  {tot ? chuDe.khen : chuDe.che} {lang === "en" ? "mentions" : "lượt nhắc"}
                </span>
              </p>
              {bangChung ? <div className="mt-3"><MotLoi loi={bangChung} lang={lang} mauNhan={mauNhan} /></div> : null}
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <section className="px-5 pb-20 sm:px-10 lg:px-16" aria-labelledby="khach-noi-gi" data-khach-noi-gi>
      <h2 id="khach-noi-gi" className="vn-nhan-nho" style={{ color: mauNhan }}>{lang === "en" ? "What visitors are saying" : "Khách đang nói gì"}</h2>
      <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-3">
        {t.tongNen ? (
          <p>
            <span className="font-display text-7xl leading-none" style={{ color: mauNhan }}>{so(t.tongNen.diem)}</span>
            <span className="ml-3 text-sm opacity-80">
              {lang === "en"
                ? `from ${so(t.tongNen.soDanhGia, 0)} reviews on ${t.tongNen.tenNguon.join(" and ")}`
                : `trên ${so(t.tongNen.soDanhGia, 0)} đánh giá ${t.tongNen.tenNguon.join(" và ")}`}
            </span>
          </p>
        ) : null}
        {t.cau ? <p className="max-w-[40ch] text-lg font-semibold">{t.cau[lang]}</p> : null}
      </div>
      {capNhat ? <p className="mt-2 text-xs opacity-60">{capNhat}</p> : null}

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {cot(lang === "en" ? "Praised most" : "Khen nhiều", t.khen, true)}
        {cot(lang === "en" ? "Complained about most" : "Phàn nàn nhiều", t.che, false)}
      </div>

      <div className="mt-14">
        <div role="group" aria-label={lang === "en" ? "Whose reviews" : "Lời của ai"} className="flex gap-6 text-sm font-semibold">
          {(["viet", "quoc-te"] as const).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={nhom === n}
              onClick={() => setNhom(n)}
              className="min-h-11 underline-offset-8 aria-pressed:underline aria-[pressed=false]:opacity-60"
              style={nhom === n ? { textDecorationColor: mauNhan, textDecorationThickness: 2 } : undefined}
            >
              {n === "viet" ? (lang === "en" ? "Vietnamese visitors" : "Khách Việt") : lang === "en" ? "International visitors" : "Khách quốc tế"}
            </button>
          ))}
        </div>
        {loi.length ? (
          <ul className="mt-6 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {loi.map((l) => (
              <li key={l.id} className="mb-4 break-inside-avoid">
                <MotLoi loi={l} lang={lang} mauNhan={mauNhan} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-sm opacity-70">{lang === "en" ? "No reviews from this group yet." : "Chưa có lời nào của nhóm khách này."}</p>
        )}
      </div>
    </section>
  );
}
