"use client";

import Image from "next/image";
import { useId, useState } from "react";
import {
  CHU_DE_CAU,
  NGUON,
  nguoiViet,
  type LoiTrich,
  type MaChuDe,
  type MaNguon,
} from "@/domain/danh-gia-ngoai";
import type { DiemHot, Vung } from "@/content/viet-nam";
import type { TomTatDiem } from "@/lib/danh-gia-ngoai/tom-tat";
import type { NgonNgu } from "@/lib/ngon-ngu";

/**
 * Ba nơi nên ghé của một vùng, mỗi thẻ là một nút: chạm nơi nào thì khung bên
 * dưới hiện đánh giá của đúng nơi ấy (góp ý chủ dự án 29/11: không dùng một con
 * số chung cho cả vùng). Điểm Google/Tripadvisor, khen chê theo chủ đề, lời
 * khách thật kèm liên kết nguồn; không ghi tên người viết.
 */

type Mau = Vung["banSac"]["mau"];

function so(n: number, lang: NgonNgu, le = 1) {
  return n.toLocaleString(lang === "en" ? "en-GB" : "vi-VN", {
    minimumFractionDigits: le,
    maximumFractionDigits: le,
  });
}

/**
 * Chữ cho chip khen. "Khen đông đúc" nghe ngược: khách khen chủ đề ấy nghĩa là
 * không đông, không bị chèo kéo, nên hai chủ đề này nói thẳng điều được khen.
 */
const KHEN_RIENG: Partial<Record<MaChuDe, { vi: string; en: string }>> = {
  "dong-duc": { vi: "Không quá đông", en: "Not too crowded" },
  "cheo-keo": { vi: "Không bị chèo kéo", en: "No touting" },
};
function chuKhen(ma: MaChuDe, lang: NgonNgu) {
  const rieng = KHEN_RIENG[ma];
  if (rieng) return rieng[lang];
  return lang === "en" ? `Praised: ${CHU_DE_CAU[ma].en}` : `Khen ${CHU_DE_CAU[ma].vi}`;
}

function hoaDau(chu: string) {
  return chu.charAt(0).toLocaleUpperCase() + chu.slice(1);
}

/** Năm ngôi sao, phần sáng đúng theo điểm (4,6 → 92%). */
function Sao({
  diem,
  mau,
  lon = false,
}: {
  diem: number;
  mau: string;
  lon?: boolean;
}) {
  const w = lon ? "text-xl tracking-[0.12em]" : "text-xs tracking-[0.08em]";
  return (
    <span
      className={`relative inline-block leading-none ${w}`}
      aria-hidden="true"
    >
      <span style={{ opacity: 0.25 }}>★★★★★</span>
      <span
        className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap"
        style={{ width: `${(diem / 5) * 100}%`, color: mau }}
      >
        ★★★★★
      </span>
    </span>
  );
}

/** Một lời khách dạng thẻ: sao, nguồn, lời (bản dịch nếu viết tiếng khác), liên kết về bài gốc. */
export function MotLoi({ loi, lang, mauNhan }: { loi: LoiTrich; lang: NgonNgu; mauNhan: string }) {
  const dich =
    lang === "vi"
      ? loi.ngonNgu !== "vi"
        ? loi.dichVi
        : undefined
      : loi.ngonNgu !== "en"
        ? loi.dichEn
        : undefined;
  const [xemGoc, setXemGoc] = useState(false);
  const chu = dich && !xemGoc ? dich : loi.goc;
  const nguon = NGUON[loi.nguon];
  return (
    <figure className="vn-the-loi flex h-full flex-col rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3">
        {loi.sao ? <Sao diem={loi.sao} mau={mauNhan} /> : <span />}
        <span className="whitespace-nowrap text-[11px] uppercase tracking-[0.14em] opacity-60">
          {nguon}
        </span>
      </div>
      <blockquote
        lang={dich && !xemGoc ? lang : loi.ngonNgu}
        className="mt-3 flex-1 text-[0.98rem] leading-relaxed"
      >
        {chu}
      </blockquote>
      <figcaption className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs opacity-70">
        <span>{hoaDau(nguoiViet(loi.ngonNgu)[lang])}</span>
        {dich ? (
          <button
            type="button"
            onClick={() => setXemGoc((x) => !x)}
            className="min-h-8 underline underline-offset-2"
            aria-pressed={xemGoc}
          >
            {xemGoc
              ? lang === "en"
                ? "Show translation"
                : "Xem bản dịch"
              : lang === "en"
                ? "Show original"
                : "Xem lời gốc"}
          </button>
        ) : null}
        {loi.lienKet ? (
          <a
            href={loi.lienKet}
            target="_blank"
            rel="noreferrer"
            className="min-h-8 content-center underline underline-offset-2"
          >
            {lang === "en" ? `Read on ${nguon}` : `Đọc trên ${nguon}`}
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}

function KhungDanhGia({
  diem,
  t,
  lang,
  mau,
  capNhat,
}: {
  diem: DiemHot;
  t: TomTatDiem | undefined;
  lang: NgonNgu;
  mau: Mau;
  capNhat: string | null;
}) {
  const [them, setThem] = useState(false);
  if (!t) {
    return (
      <div className="vn-khung-danh-gia rounded-3xl p-6 sm:p-8">
        <p className="font-display text-2xl">{diem.ten[lang]}</p>
        <p className="mt-2 max-w-[52ch] text-sm leading-relaxed opacity-75">
          {diem.mot[lang]}
        </p>
        <p className="mt-4 text-sm opacity-70">
          {lang === "en"
            ? "We do not collect reviews for this place yet."
            : "Nơi này chưa có trong danh sách lấy lời khách."}
        </p>
      </div>
    );
  }
  const nguon = (Object.keys(NGUON) as MaNguon[]).filter(
    (ma) => t.tongQuan[ma],
  );
  const loi = them ? t.loi : t.loi.slice(0, 2);
  return (
    <div className="vn-khung-danh-gia rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-70">
            {diem.ten[lang]}
          </p>
          {t.gop ? (
            <>
              <p
                className="font-display mt-3 text-7xl leading-none"
                style={{ color: mau.nhan }}
              >
                {so(t.gop.diem, lang)}
              </p>
              <p className="mt-3">
                <Sao diem={t.gop.diem} mau={mau.nhan} lon />
              </p>
              <p className="mt-2 text-sm opacity-75">
                {lang === "en"
                  ? `${so(t.gop.soDanhGia, lang, 0)} reviews`
                  : `${so(t.gop.soDanhGia, lang, 0)} đánh giá`}
              </p>
            </>
          ) : null}
        </div>
        <div className="w-full sm:w-72">
          <ul className="grid gap-2 text-sm">
            {nguon.map((ma) => {
              const n = t.tongQuan[ma]!;
              const noi = (
                <>
                  <span className="opacity-75">{NGUON[ma]}</span>
                  <span className="font-semibold tabular-nums">
                    {so(n.diem, lang)}{" "}
                    <span className="font-normal opacity-60">
                      · {so(n.soDanhGia, lang, 0)}
                    </span>
                  </span>
                </>
              );
              return (
                <li key={ma}>
                  {n.lienKet ? (
                    <a
                      href={n.lienKet}
                      target="_blank"
                      rel="noreferrer"
                      className="vn-dong-nguon flex min-h-10 items-center justify-between gap-3 rounded-xl px-3"
                    >
                      {noi}
                    </a>
                  ) : (
                    <span className="vn-dong-nguon flex min-h-10 items-center justify-between gap-3 rounded-xl px-3">
                      {noi}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {t.so30 > 0 && t.diem30 != null ? (
            <p className="mt-4 text-xs opacity-65">
              {lang === "en"
                ? `Last 30 days: ${so(t.diem30, lang)} from ${t.so30} new reviews`
                : `30 ngày qua: ${so(t.diem30, lang)} từ ${t.so30} lời mới`}
              {capNhat
                ? lang === "en"
                  ? ` · updated ${capNhat}`
                  : ` · cập nhật ${capNhat}`
                : ""}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-7 min-w-0">
        {t.khen.length || t.che.length ? (
          <div className="flex flex-wrap gap-2">
            {t.khen.map((c) => (
              <span
                key={`k-${c.ma}`}
                className="vn-chip inline-flex min-h-9 items-center gap-2 rounded-full px-3.5 text-sm"
                style={{
                  borderColor: `color-mix(in srgb, ${mau.nhan} 55%, transparent)`,
                }}
              >
                <span aria-hidden="true" style={{ color: mau.nhan }}>
                  ＋
                </span>
                {chuKhen(c.ma, lang)}
                <span className="tabular-nums opacity-60">{c.so}</span>
              </span>
            ))}
            {t.che.map((c) => (
              <span
                key={`c-${c.ma}`}
                className="vn-chip vn-chip-che inline-flex min-h-9 items-center gap-2 rounded-full px-3.5 text-sm"
              >
                <span aria-hidden="true">−</span>
                {lang === "en"
                  ? `Complaints: ${CHU_DE_CAU[c.ma].en}`
                  : `Chê ${CHU_DE_CAU[c.ma].vi}`}
                <span className="tabular-nums opacity-60">{c.so}</span>
              </span>
            ))}
          </div>
        ) : null}
        {loi.length ? (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {loi.map((l) => (
              <li key={l.id}>
                <MotLoi loi={l} lang={lang} mauNhan={mau.nhan} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-sm opacity-70">
            {lang === "en"
              ? "No written reviews yet, only star ratings."
              : "Chưa có lời viết, mới có điểm sao."}
          </p>
        )}
        {t.loi.length > 2 ? (
          <button
            type="button"
            onClick={() => setThem((x) => !x)}
            className="mt-4 min-h-11 text-sm font-semibold underline underline-offset-4"
            aria-expanded={them}
          >
            {them
              ? lang === "en"
                ? "Show fewer"
                : "Thu gọn"
              : lang === "en"
                ? `More reviews (${t.loi.length - 2})`
                : `Thêm lời khách (${t.loi.length - 2})`}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function DiemVaDanhGia({
  v,
  cacDiem,
  theoDiem,
  lang,
  capNhat,
  hienNguon = false,
}: {
  v: Vung;
  cacDiem: readonly DiemHot[];
  theoDiem: Record<string, TomTatDiem>;
  lang: NgonNgu;
  capNhat: string | null;
  /** Trang vùng: ghi nguồn dữ kiện của từng nơi dưới thẻ. */
  hienNguon?: boolean;
}) {
  const mau = v.banSac.mau;
  const [chon, setChon] = useState(cacDiem[0]?.slug);
  const id = useId();
  const dang = cacDiem.find((d) => d.slug === chon) ?? cacDiem[0];
  const coDanhGia = Object.keys(theoDiem).length > 0;

  return (
    <div className="mt-9" data-diem-va-danh-gia>
      {coDanhGia ? (
        <p className="mb-4 text-sm opacity-75">
          {lang === "en"
            ? "Tap a place to see what visitors say about it."
            : "Chạm vào một nơi để xem khách nói gì về nơi ấy."}
        </p>
      ) : null}
      <ul
        className="vn-diem-hot"
        style={{ "--vn-so-cot": cacDiem.length } as React.CSSProperties}
        aria-label={
          lang === "en"
            ? `Where to go in ${v.ten.en}`
            : `Nơi nên ghé ở ${v.ten.vi}`
        }
      >
        {cacDiem.map((d) => {
          const t = theoDiem[d.slug];
          const la = d.slug === dang?.slug;
          return (
            <li key={d.slug} className="vn-diem">
              <button
                type="button"
                onClick={() => setChon(d.slug)}
                aria-pressed={la}
                aria-controls={id}
                className="vn-nut-diem group block w-full text-left"
                data-diem={d.slug}
                style={{ "--vn-vien": mau.nhan } as React.CSSProperties}
              >
                <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl">
                  {d.anh ? (
                    <Image
                      src={d.anh}
                      alt=""
                      fill
                      loading="lazy"
                      quality={85}
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 30vw, 70vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
                  />
                  {t?.gop ? (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
                      <span style={{ color: mau.nhan }} aria-hidden="true">
                        ★
                      </span>{" "}
                      {so(t.gop.diem, lang)}
                    </span>
                  ) : null}
                  <span className="absolute inset-x-3 bottom-3 block text-base font-semibold leading-snug text-white">
                    {d.ten[lang]}
                  </span>
                </span>
              </button>
              <p className="mt-3 text-sm leading-snug opacity-75">{d.mot[lang]}</p>
              {hienNguon && d.nguon.length ? (
                <p className="mt-2 text-xs opacity-55">
                  {lang === "en" ? "Sources: " : "Nguồn: "}
                  {d.nguon.map((n, i) => (
                    <span key={n.url}>
                      {i ? " · " : ""}
                      <a href={n.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                        {n.ten}
                      </a>
                    </span>
                  ))}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {coDanhGia && dang ? (
        <div id={id} aria-live="polite" className="mt-6">
          <div key={dang.slug} className="vn-hien-dan">
            <KhungDanhGia
              diem={dang}
              t={theoDiem[dang.slug]}
              lang={lang}
              mau={mau}
              capNhat={capNhat}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
