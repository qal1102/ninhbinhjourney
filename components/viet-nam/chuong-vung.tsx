import Image from "next/image";
import Link from "next/link";
import type { Vung } from "@/content/viet-nam";
import type { NgonNgu } from "@/lib/ngon-ngu";
import { HoaTiet } from "./hoa-tiet";
import { DaiDanhGia } from "./dai-danh-gia";
import type { TomTatVung } from "@/lib/danh-gia-ngoai/tom-tat";
import { dongMua, lienKetTheoNgonNgu, nutChinh, viDo } from "./chu";

/**
 * Một chương vùng trên trang chủ. Nền chương trong suốt: màu nền do khung
 * ngoài đổi mượt theo chương đang xem (`--vn-nen`), nên chuyển vùng không cắt cứng.
 */
export function ChuongVung({ v, i, tong, lang, thang, danhGia }: { v: Vung; i: number; tong: number; lang: NgonNgu; thang: number; danhGia?: TomTatVung | null }) {
  const mua = dongMua(v, thang, lang);
  const so = `${String(i + 1).padStart(2, "0")} / ${String(tong).padStart(2, "0")}`;
  return (
    <section
      id={`vung-${v.slug}`}
      data-chuong={i}
      data-vung={v.slug}
      aria-labelledby={`ten-${v.slug}`}
      className="relative min-h-svh scroll-mt-0"
      style={{ color: v.banSac.mau.chu }}
    >
      <div className="relative h-[66svh] overflow-hidden lg:h-[78vh]">
        <Image
          src={v.anhChinh.src}
          alt={v.anhChinh.alt[lang]}
          fill
          priority={i === 0}
          loading={i === 0 ? undefined : "lazy"}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover"
          style={{ objectPosition: v.anhChinh.viTri ?? "center" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: `linear-gradient(180deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,0) 34%, ${v.banSac.mau.nen}00 52%, ${v.banSac.mau.nen} 100%)` }}
        />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-2 sm:px-10 lg:px-14">
          <p className="vn-nhan-nho" style={{ color: v.banSac.mau.nhan }}>
            <span>{so}</span>
            {v.tinh && v.tinh.vi !== v.ten.vi ? <span> · {v.tinh[lang]}</span> : null}
            <span className="vn-so"> · {viDo(v.toaDo[0], lang)}</span>
          </p>
          <h2 id={`ten-${v.slug}`} className="vn-ten-vung">
            {v.ten[lang]}
          </h2>
        </div>
      </div>

      {/* Điện thoại: chừa mép phải cho dải chữ S dẫn đường. */}
      <div className="relative pb-24 pl-5 pr-16 pt-6 sm:px-10 lg:px-14">
        <span aria-hidden="true" className="pointer-events-none absolute -top-16 right-3 h-28 w-28 sm:right-8 sm:h-40 sm:w-40 lg:-top-24 lg:h-48 lg:w-48" style={{ color: v.banSac.mau.nhan }}>
          <HoaTiet kieu={v.banSac.hoaTiet} className="h-full w-full" />
        </span>
        <span aria-hidden="true" className="block h-6 sm:h-10" />
        <p className="vn-chu-dan" style={{ color: v.banSac.mau.nhan }}>
          {v.banSac.chuDan[lang]}
        </p>
        <p className="mt-5 max-w-[60ch] text-[1.0625rem] leading-relaxed opacity-90">{v.cauChuyen[lang]}</p>
        <p className="mt-6 flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: mua.dangMua ? v.banSac.mau.nhan : "currentColor", opacity: mua.dangMua ? 1 : 0.5 }} />
          {mua.chu}
        </p>

        {/* Hàng vuốt ngang trên điện thoại: cho bàn phím chạm tới để cuộn được. */}
        <ul tabIndex={0} className="vn-diem-hot mt-9 focus-visible:outline-2 focus-visible:outline-offset-4" aria-label={lang === "en" ? `Where to go in ${v.ten.en}` : `Nơi nên ghé ở ${v.ten.vi}`}>
          {v.diemHot.slice(0, 3).map((d) => (
            <li key={d.slug} className="vn-diem">
              {d.anh ? (
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Image src={d.anh} alt={d.ten[lang]} fill loading="lazy" sizes="(min-width: 1024px) 18vw, 62vw" className="object-cover transition-transform duration-700 motion-reduce:transition-none hover:scale-[1.03]" />
                </div>
              ) : null}
              <p className="mt-3 font-semibold leading-snug">{d.ten[lang]}</p>
              <p className="mt-1 text-sm leading-snug opacity-75">{d.mot[lang]}</p>
            </li>
          ))}
        </ul>

        {danhGia ? <DaiDanhGia t={danhGia} lang={lang} mauNhan={v.banSac.mau.nhan} /> : null}

        <Link
          href={lienKetTheoNgonNgu(v.lienKet, lang)}
          className="vn-nut-chinh mt-10"
          style={{ borderColor: v.banSac.mau.nhan }}
          data-vung-lien-ket={v.slug}
        >
          {nutChinh(v, lang)}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

