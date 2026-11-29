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
import { ChuongVung } from "./chuong-vung";
import { lienKetTheoNgonNgu } from "./chu";
import type { TomTatVung } from "@/lib/danh-gia-ngoai/tom-tat";

const BanDoVietNam = dynamic(() => import("./ban-do-viet-nam"), { ssr: false });

/**
 * Chừa chỗ cho chữ màn mở đầu: máy tính chữ nằm nửa trái, điện thoại chữ nằm
 * dưới đáy. Bản đồ vừa khung cả nước trong phần còn lại.
 */
function chuaMoDau() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return w >= 1024
    ? { top: 90, bottom: 40, left: Math.round(w * 0.46), right: 48 }
    : { top: 84, bottom: Math.round(h * 0.44), left: 24, right: 24 };
}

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
        <section data-mo-dau className="relative h-svh min-h-[560px] overflow-hidden">
          {/* Bản đồ thật cả nước làm nền màn mở đầu: chín chấm vàng bấm được, Hoàng Sa, Trường Sa có tên. */}
          <div className="absolute inset-0">
            <BanDoVietNam vung={vung} lang={lang} dangXem={-1} onChon={nhayToi} className="h-full w-full" mauNhan={MO_DAU.nhan} hienTen chua={chuaMoDau} />
          </div>
          <div aria-hidden="true" className="vn-mo-dau-phu pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pb-10 sm:px-10 lg:inset-y-0 lg:right-auto lg:flex lg:w-[46%] lg:flex-col lg:justify-center lg:px-14 lg:pb-0">
            <p className="vn-nhan-nho" style={{ color: MO_DAU.nhan }}>{CHU.nhanMoDau[lang]}</p>
            <h1 className="vn-tieu-de-mo mt-3">{THUONG_HIEU.ten[lang]}</h1>
            <p className="mt-5 max-w-[34ch] text-base leading-relaxed opacity-90 sm:text-xl">{CHU.moDau[lang]}</p>
            <a href={`#vung-${vung[0].slug}`} className="vn-keo pointer-events-auto mt-8" onClick={(e) => { e.preventDefault(); nhayToi(0); }}>
              <span>{CHU.keo[lang]}</span>
              <span aria-hidden="true" className="vn-keo-mui">↓</span>
            </a>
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
