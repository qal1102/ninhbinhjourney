"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { Vung } from "@/content/viet-nam";
import { THUONG_HIEU } from "@/content/viet-nam/thuong-hieu";
import { GHI_CONG_ANH } from "@/content/viet-nam/ghi-cong-anh";
import type { NgonNgu } from "@/lib/ngon-ngu";
import { NutNgonNgu } from "@/components/shared/nut-ngon-ngu";
import { useReducedMotion } from "@/components/shared/use-reduced-motion";
import { BanDoChuS } from "./ban-do-chu-s";
import { ChuongVung } from "./chuong-vung";
import { lienKetTheoNgonNgu } from "./chu";
import type { TomTatVung } from "@/lib/danh-gia-ngoai/tom-tat";

const BanDoVietNam = dynamic(() => import("./ban-do-viet-nam"), { ssr: false });

/** Bảng màu màn mở đầu: sơn mài nâu đen, nét vàng. */
const MO_DAU = { nen: "#1c0f0a", chu: "#f3e6cf", nhan: "#d6a64b" };

const CHU = {
  moDau: {
    vi: "Kéo xuống là đi dọc đất nước: từ cột cờ Lũng Cú trên cao nguyên đá tới hoàng hôn Phú Quốc.",
    en: "Scroll and you travel the length of the country, from the Lung Cu flag tower on the karst plateau to sunset on Phu Quoc.",
  },
  nhanMoDau: { vi: "Chín vùng, Bắc vào Nam", en: "Nine regions, north to south" },
  keo: { vi: "Kéo xuống", en: "Scroll" },
  dan: { vi: "Các vùng", en: "Regions" },
  ketTieuDe: { vi: "Chín vùng trên một bản đồ", en: "All nine on one map" },
  ketMoTa: {
    vi: "Ninh Bình bán vé và lên lịch ngay trên trang. Tám vùng còn lại có trang riêng: nơi nên ghé, mùa đẹp, khách đang nói gì.",
    en: "Ninh Binh sells tickets and plans trips right here. The other eight regions each have a page: where to go, when to go, what visitors say.",
  },
  anh: { vi: "Ảnh", en: "Photos" },
  anhMoTa: {
    vi: "Ảnh từ Wikimedia Commons, dùng theo giấy phép ghi bên cạnh. Ảnh Ninh Bình của Ninh Bình Journey.",
    en: "Photos from Wikimedia Commons, used under the licences shown. Ninh Binh photos by Ninh Binh Journey.",
  },
  veDau: { vi: "Lên đầu trang", en: "Back to top" },
} as const;

export function CauChuyenVietNam({ vung, lang, thang, danhGia = {} }: { vung: readonly Vung[]; lang: NgonNgu; thang: number; danhGia?: Record<string, TomTatVung | null> }) {
  const [dangXem, setDangXem] = useState(-1);
  const [oKet, setOKet] = useState(false);
  const goc = useRef<HTMLDivElement>(null);
  const giam = useReducedMotion();

  useEffect(() => {
    const root = goc.current;
    if (!root) return;
    const chuong = Array.from(root.querySelectorAll<HTMLElement>("[data-chuong]"));
    const moDau = root.querySelector<HTMLElement>("[data-mo-dau]");
    const ket = root.querySelector<HTMLElement>("[data-ket]");
    // Dải giữa màn hình: chương nào chạm dải ấy là chương đang xem.
    const io = new IntersectionObserver(
      (ds) => {
        for (const d of ds) {
          if (!d.isIntersecting) continue;
          const el = d.target as HTMLElement;
          if (el.dataset.chuong !== undefined) {
            setDangXem(Number(el.dataset.chuong));
            setOKet(false);
          } else if (el === moDau) {
            setDangXem(-1);
            setOKet(false);
          } else if (el === ket) setOKet(true);
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    [...chuong, moDau, ket].forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const nhayToi = useCallback(
    (i: number) => {
      document.getElementById(`vung-${vung[i].slug}`)?.scrollIntoView({ behavior: giam ? "auto" : "smooth", block: "start" });
    },
    [vung, giam],
  );

  const bang = dangXem >= 0 && !oKet ? vung[dangXem].banSac.mau : MO_DAU;
  const anhCoGhiCong = vung.flatMap((v) => [v.anhChinh.src, ...v.diemHot.slice(0, 3).map((d) => d.anh ?? "")]).filter((s) => GHI_CONG_ANH[s]);

  return (
    <div
      ref={goc}
      className="vn-goc relative"
      style={{ "--vn-nen": bang.nen, "--vn-chu": bang.chu, "--vn-nhan": bang.nhan } as React.CSSProperties}
      data-testid="cau-chuyen-viet-nam"
      data-motion={giam ? "reduced" : "full"}
    >
      <header
        className="vn-dau-trang fixed inset-x-0 top-0 z-[60] flex items-center justify-between gap-3 px-4 py-2 sm:px-8"
        data-da-cuon={dangXem >= 0 || oKet ? "true" : undefined}
        style={{ color: "var(--vn-chu)" }}
      >
        <Link href={lienKetTheoNgonNgu("/", lang)} className="vn-thuong-hieu inline-flex min-h-11 items-center">
          {THUONG_HIEU.ten[lang]}
        </Link>
        <Suspense fallback={null}>
          <NutNgonNgu lang={lang} tone="dark" />
        </Suspense>
      </header>

      <main lang={lang}>
        <section data-mo-dau className="relative flex min-h-svh flex-col justify-end overflow-hidden px-5 pb-14 pt-24 sm:px-10 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-10 lg:px-14 lg:pb-0">
          <div className="relative z-10 lg:pb-10">
            <p className="vn-nhan-nho" style={{ color: MO_DAU.nhan }}>{CHU.nhanMoDau[lang]}</p>
            <h1 className="vn-tieu-de-mo mt-4">{THUONG_HIEU.ten[lang]}</h1>
            <p className="mt-6 max-w-[34ch] text-lg leading-relaxed opacity-90 sm:text-xl">{CHU.moDau[lang]}</p>
            <a href={`#vung-${vung[0].slug}`} className="vn-keo mt-10" onClick={(e) => { e.preventDefault(); nhayToi(0); }}>
              <span>{CHU.keo[lang]}</span>
              <span aria-hidden="true" className="vn-keo-mui">↓</span>
            </a>
          </div>
          {/* Điện thoại: chữ S đủ cả hai quần đảo nằm trọn bề ngang, chìm sau tiêu đề. */}
          <div className="pointer-events-none absolute inset-x-3 top-16 opacity-55 sm:inset-x-auto sm:right-6 sm:w-[64vw] sm:opacity-75 lg:pointer-events-auto lg:relative lg:right-auto lg:top-auto lg:w-auto lg:opacity-100" style={{ color: MO_DAU.nhan }}>
            <BanDoChuS vung={vung} lang={lang} veDan={!giam} hienTen className="h-auto w-full lg:h-[86vh] lg:w-auto" onChon={nhayToi} />
          </div>
        </section>

        <div className="lg:grid lg:grid-cols-[40%_60%]">
          <aside className="hidden lg:block" aria-label={CHU.dan[lang]}>
            <div className="sticky top-0 h-screen">
              <BanDoVietNam vung={vung} lang={lang} dangXem={dangXem} onChon={nhayToi} className="h-full w-full" mauNhan={MO_DAU.nhan} />
            </div>
          </aside>
          <div>
            {vung.map((v, i) => (
              <ChuongVung key={v.slug} v={v} i={i} tong={vung.length} lang={lang} thang={thang} danhGia={danhGia[v.slug]} />
            ))}
          </div>
        </div>

        <nav
          aria-label={CHU.dan[lang]}
          className="vn-dai-s fixed bottom-4 right-2 z-50 h-[24svh] rounded-full px-1.5 py-3 transition-opacity duration-500 lg:hidden"
          data-hien={dangXem >= 0 && !oKet ? "true" : undefined}
          style={{ color: "var(--vn-nhan)" }}
        >
          <BanDoChuS vung={vung} lang={lang} dangXem={dangXem} nen={0.3} onChon={nhayToi} className="h-full w-auto" />
        </nav>

        <section data-ket className="px-5 pb-16 pt-24 sm:px-10 lg:px-14" aria-labelledby="ket-tieu-de">
          <h2 id="ket-tieu-de" className="vn-tieu-de-ket scroll-mt-24">{CHU.ketTieuDe[lang]}</h2>
          <p className="mt-4 max-w-[60ch] text-lg opacity-85">{CHU.ketMoTa[lang]}</p>
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
            <KetBanDo vung={vung} lang={lang} />
            <ol className="vn-ds-vung">
              {vung.map((v) => (
                <li key={v.slug}>
                  <Link href={lienKetTheoNgonNgu(v.lienKet, lang)} className="group flex min-h-12 items-baseline justify-between gap-4 border-b py-3" style={{ borderColor: "color-mix(in srgb, var(--vn-chu) 18%, transparent)" }}>
                    <span className="font-display text-2xl sm:text-3xl">{v.ten[lang]}</span>
                    <span className="text-sm opacity-70 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
                      {v.trangThai === "van-hanh" ? (lang === "en" ? "Tickets →" : "Mua vé →") : "→"}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="px-5 pb-12 text-sm sm:px-10 lg:px-14" style={{ color: "var(--vn-chu)" }}>
        <details className="border-t pt-6" style={{ borderColor: "color-mix(in srgb, var(--vn-chu) 18%, transparent)" }}>
          <summary className="cursor-pointer font-semibold">{CHU.anh[lang]}</summary>
          <p className="mt-3 max-w-[70ch] opacity-75">{CHU.anhMoTa[lang]}</p>
          <ul className="mt-3 grid gap-1 opacity-75 sm:grid-cols-2">
            {anhCoGhiCong.map((src) => {
              const g = GHI_CONG_ANH[src];
              return (
                <li key={src}>
                  <a href={g.goc} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                    {src.split("/").slice(-2).join("/")}
                  </a>{" "}
                  · {g.tacGia} · {g.giayPhep}
                </li>
              );
            })}
          </ul>
        </details>
        <p className="mt-6 flex flex-wrap justify-between gap-3 opacity-70">
          <span>{THUONG_HIEU.ten[lang]}</span>
          <a href="#" className="underline underline-offset-2">{CHU.veDau[lang]}</a>
        </p>
      </footer>
    </div>
  );
}

/** Bản đồ cả chín vùng ở phần kết: chỉ dựng khi khách cuộn gần tới. */
function KetBanDo({ vung, lang }: { vung: readonly Vung[]; lang: NgonNgu }) {
  const khung = useRef<HTMLDivElement>(null);
  const [hien, setHien] = useState(false);
  useEffect(() => {
    const el = khung.current;
    if (!el) return;
    const io = new IntersectionObserver(([d]) => d.isIntersecting && setHien(true), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const moTrang = useCallback(
    (i: number) => {
      window.location.assign(lienKetTheoNgonNgu(vung[i].lienKet, lang));
    },
    [vung, lang],
  );
  return (
    <div ref={khung} className="relative h-[70svh] min-h-[420px] overflow-hidden" data-ket-ban-do>
      {hien ? <BanDoVietNam vung={vung} lang={lang} dangXem={-1} onChon={moTrang} className="h-full w-full" mauNhan={MO_DAU.nhan} /> : null}
    </div>
  );
}
