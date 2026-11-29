import Image from "next/image";
import Link from "next/link";
import { CAC_VUNG, trongMua, type Nguon, type Vung } from "@/content/viet-nam";
import { GHI_CONG_ANH } from "@/content/viet-nam/ghi-cong-anh";
import type { NgonNgu } from "@/lib/ngon-ngu";
import { DauTrangVietNam } from "./dau-trang";
import { HoaTiet } from "./hoa-tiet";
import { dongMua, lienKetTheoNgonNgu, viDo } from "./chu";
import { KhachNoiGi } from "./khach-noi-gi";
import type { TomTatTrangVung } from "@/lib/danh-gia-ngoai/tom-tat";

const THANG_NGAN = { vi: ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };

const CHU = {
  noiNenGhe: { vi: "Nơi nên ghé", en: "Where to go" },
  muaTrongNam: { vi: "Mùa trong năm", en: "Through the year" },
  luongKhach: { vi: "Lượng khách", en: "Visitors" },
  nguon: { vi: "Nguồn", en: "Sources" },
  vungTruoc: { vi: "Vùng phía bắc", en: "Further north" },
  vungSau: { vi: "Vùng phía nam", en: "Further south" },
  veTrangChu: { vi: "Về câu chuyện chín vùng", en: "Back to all nine regions" },
  anh: { vi: "Ảnh", en: "Photos" },
  luot: { vi: "lượt khách", en: "visits" },
  luotQuocTe: { vi: "lượt khách quốc tế", en: "international visits" },
} as const;

function DongNguon({ ds, lang }: { ds: readonly Nguon[]; lang: NgonNgu }) {
  return (
    <p className="mt-2 text-xs leading-relaxed opacity-60">
      {CHU.nguon[lang]}:{" "}
      {ds.map((n, i) => (
        <span key={n.url}>
          {i ? " · " : ""}
          <a href={n.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {n.ten}
          </a>
        </span>
      ))}
    </p>
  );
}

/** Điểm Google, Tripadvisor của một nơi, có liên kết về trang của nơi ấy. */
function DiemDanhGia({ t, lang, mauNhan }: { t?: TomTatTrangVung["theoDiem"][string]; lang: NgonNgu; mauNhan: string }) {
  if (!t) return null;
  const ds = (["google", "tripadvisor"] as const).flatMap((n) => {
    const x = t.tongQuan[n];
    return x ? [{ n, ...x }] : [];
  });
  if (!ds.length) return null;
  const so = (n: number, le: number) => n.toLocaleString(lang === "en" ? "en-GB" : "vi-VN", { minimumFractionDigits: le, maximumFractionDigits: le });
  return (
    <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {ds.map((x) => {
        const chu = (
          <>
            <span className="font-semibold" style={{ color: mauNhan }}>{so(x.diem, 1)}</span> {x.n === "google" ? "Google" : "Tripadvisor"}{" "}
            <span className="opacity-60">({so(x.soDanhGia, 0)})</span>
          </>
        );
        return x.lienKet ? (
          <a key={x.n} href={x.lienKet} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">{chu}</a>
        ) : (
          <span key={x.n}>{chu}</span>
        );
      })}
    </p>
  );
}

function soDep(so: number, lang: NgonNgu) {
  if (so >= 1_000_000) {
    const tr = (so / 1_000_000).toLocaleString(lang === "en" ? "en-GB" : "vi-VN", { maximumFractionDigits: 1 });
    return lang === "en" ? `${tr} million` : `${tr} triệu`;
  }
  return so.toLocaleString(lang === "en" ? "en-GB" : "vi-VN");
}

export function TrangVung({ v, lang, thang, danhGia }: { v: Vung; lang: NgonNgu; thang: number; danhGia?: TomTatTrangVung | null }) {
  const m = v.banSac.mau;
  const viTri = CAC_VUNG.findIndex((x) => x.slug === v.slug);
  const truoc = CAC_VUNG[viTri - 1];
  const sau = CAC_VUNG[viTri + 1];
  const mua = dongMua(v, thang, lang);
  const anhTrang = [v.anhChinh.src, ...v.diemHot.map((d) => d.anh ?? "")].filter((s) => GHI_CONG_ANH[s]);

  return (
    <div className="vn-goc relative min-h-svh" style={{ "--vn-nen": m.nen, "--vn-chu": m.chu, "--vn-nhan": m.nhan } as React.CSSProperties} data-trang-vung={v.slug}>
      <DauTrangVietNam lang={lang} />
      <main lang={lang}>
        <section className="relative flex h-[88svh] min-h-[560px] items-end overflow-hidden">
          <Image src={v.anhChinh.src} alt={v.anhChinh.alt[lang]} fill priority sizes="100vw" className="object-cover" style={{ objectPosition: v.anhChinh.viTri ?? "center" }} />
          <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 30%, ${m.nen}00 50%, ${m.nen} 100%)` }} />
          <div className="relative w-full px-5 pb-8 sm:px-10 lg:px-16">
            <p className="vn-nhan-nho" style={{ color: m.nhan }}>
              {v.tinh && v.tinh.vi !== v.ten.vi ? <span>{v.tinh[lang]} · </span> : null}
              <span className="vn-so">{viDo(v.toaDo[0], lang)}</span>
            </p>
            <h1 className="vn-ten-vung lg:!text-[11rem]">{v.ten[lang]}</h1>
            <p className="vn-chu-dan mt-3" style={{ color: m.nhan }}>{v.banSac.chuDan[lang]}</p>
          </div>
        </section>

        <section className="relative px-5 pb-16 pt-10 sm:px-10 lg:grid lg:grid-cols-[1fr_16rem] lg:gap-16 lg:px-16">
          <div>
            <p className="max-w-[60ch] text-lg leading-relaxed sm:text-xl">{v.cauChuyen[lang]}</p>
            <DongNguon ds={v.nguon} lang={lang} />
            <p className="mt-6 flex items-center gap-2 text-sm font-semibold">
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: mua.dangMua ? m.nhan : "currentColor", opacity: mua.dangMua ? 1 : 0.5 }} />
              {mua.chu}
            </p>
          </div>
          <span aria-hidden="true" className="mt-10 block h-40 w-40 lg:mt-0 lg:h-64 lg:w-64" style={{ color: m.nhan }}>
            <HoaTiet kieu={v.banSac.hoaTiet} className="h-full w-full" />
          </span>
        </section>

        <section className="px-5 pb-20 sm:px-10 lg:px-16" aria-labelledby="noi-nen-ghe">
          <h2 id="noi-nen-ghe" className="vn-nhan-nho" style={{ color: m.nhan }}>{CHU.noiNenGhe[lang]}</h2>
          <ol className={`mt-8 grid gap-12 sm:grid-cols-2 ${v.diemHot.length === 4 ? "lg:grid-cols-4 lg:gap-8" : "lg:grid-cols-3"}`}>
            {v.diemHot.map((d) => (
              <li key={d.slug} id={d.slug}>
                {d.anh ? (
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image src={d.anh} alt={d.ten[lang]} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
                  </div>
                ) : null}
                <h3 className="mt-4 font-display text-3xl leading-tight">{d.ten[lang]}</h3>
                <p className="mt-2 max-w-[48ch] leading-relaxed opacity-85">{d.mot[lang]}</p>
                <DiemDanhGia t={danhGia?.theoDiem[d.slug]} lang={lang} mauNhan={m.nhan} />
                <DongNguon ds={d.nguon} lang={lang} />
              </li>
            ))}
          </ol>
        </section>

        <section className="px-5 pb-20 sm:px-10 lg:px-16" aria-labelledby="mua-trong-nam">
          <h2 id="mua-trong-nam" className="vn-nhan-nho" style={{ color: m.nhan }}>{CHU.muaTrongNam[lang]}</h2>
          <ol className="mt-6 grid grid-cols-6 gap-1 sm:grid-cols-12" aria-label={CHU.muaTrongNam[lang]}>
            {THANG_NGAN[lang].map((t, i) => {
              const dep = v.mua.some((x) => trongMua(i + 1, x.tuThang, x.denThang));
              const nay = i + 1 === thang;
              return (
                <li
                  key={t}
                  className="flex h-14 flex-col items-center justify-center text-sm font-semibold"
                  style={{ background: dep ? m.nhan : `color-mix(in srgb, ${m.chu} 8%, transparent)`, color: dep ? m.nen : m.chu, outline: nay ? `2px solid ${m.chu}` : undefined, outlineOffset: nay ? 2 : undefined }}
                  aria-label={`${t}${dep ? (lang === "en" ? ", good season" : ", mùa đẹp") : ""}${nay ? (lang === "en" ? ", this month" : ", tháng này") : ""}`}
                >
                  {t}
                </li>
              );
            })}
          </ol>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {v.mua.map((x) => (
              <li key={x.ten.vi}>
                <p className="font-display text-2xl">{x.ten[lang]}</p>
                <p className="mt-1 opacity-85">{x.mot[lang]}</p>
                <DongNguon ds={x.nguon} lang={lang} />
              </li>
            ))}
          </ul>
        </section>

        {v.luongKhach?.length ? (
          <section className="px-5 pb-20 sm:px-10 lg:px-16" aria-labelledby="luong-khach">
            <h2 id="luong-khach" className="vn-nhan-nho" style={{ color: m.nhan }}>{CHU.luongKhach[lang]}</h2>
            {v.luongKhach.map((l) => (
              <div key={l.ky} className="mt-4">
                <p className="font-display text-6xl leading-none sm:text-7xl">{soDep(l.so, lang)}</p>
                <p className="mt-2 opacity-85">
                  {l.donVi === "luot" ? CHU.luot[lang] : CHU.luotQuocTe[lang]} · {l.ky}
                  {l.phamVi ? ` · ${l.phamVi[lang]}` : ""}
                </p>
                <DongNguon ds={[l.nguon]} lang={lang} />
              </div>
            ))}
          </section>
        ) : null}

        {danhGia ? <KhachNoiGi t={danhGia} lang={lang} mauNhan={m.nhan} /> : null}

        <nav className="grid border-t sm:grid-cols-2" style={{ borderColor: `color-mix(in srgb, ${m.chu} 18%, transparent)` }} aria-label={lang === "en" ? "Neighbouring regions" : "Vùng kế bên"}>
          {[truoc && { v: truoc, nhan: CHU.vungTruoc[lang], mui: "↑" }, sau && { v: sau, nhan: CHU.vungSau[lang], mui: "↓" }]
            .filter(Boolean)
            .map((x) => x && (
              <Link key={x.v.slug} href={lienKetTheoNgonNgu(x.v.lienKet, lang)} className="group block px-5 py-10 sm:px-10 lg:px-16" style={{ background: x.v.banSac.mau.nen, color: x.v.banSac.mau.chu }}>
                <span className="vn-nhan-nho" style={{ color: x.v.banSac.mau.nhan }}>{x.mui} {x.nhan}</span>
                <span className="mt-2 block font-display text-4xl transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none sm:text-5xl">{x.v.ten[lang]}</span>
              </Link>
            ))}
        </nav>
      </main>

      <footer className="px-5 py-10 text-sm sm:px-10 lg:px-16">
        <Link href={`/${lang === "en" ? "?lang=en" : ""}#vung-${v.slug}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          ← {CHU.veTrangChu[lang]}
        </Link>
        <details className="mt-6">
          <summary className="cursor-pointer font-semibold">{CHU.anh[lang]}</summary>
          <ul className="mt-3 grid gap-1 opacity-75">
            {anhTrang.map((src) => (
              <li key={src}>
                <a href={GHI_CONG_ANH[src].goc} target="_blank" rel="noreferrer" className="underline underline-offset-2">{src.split("/").pop()}</a> · {GHI_CONG_ANH[src].tacGia} · {GHI_CONG_ANH[src].giayPhep}
              </li>
            ))}
          </ul>
        </details>
      </footer>
    </div>
  );
}
