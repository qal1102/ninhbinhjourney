import type { Vung } from "@/content/viet-nam";

/**
 * Hình chữ S Việt Nam tự vẽ (đường viền giản lược, chừng 90 điểm toạ độ thật)
 * kèm Quần đảo Hoàng Sa và Quần đảo Trường Sa. Dùng ở màn mở đầu (to, đúng tỉ lệ)
 * và ở dải dẫn đường trên điện thoại (nhỏ, nén ngang cho gọn mép màn).
 *
 * Kế hoạch VN mục 2: bản đồ Việt Nam nào trên trang cũng phải vẽ hai quần đảo,
 * ghi tên tiếng Việt.
 */

type KinhVi = readonly [number, number];

const DAT_LIEN: readonly KinhVi[] = [
  [102.14, 22.4], [102.48, 22.77], [103.03, 22.44], [103.5, 22.7], [104.05, 22.72], [104.38, 22.84],
  [104.82, 22.8], [105.35, 23.2], [105.33, 23.36], [105.85, 22.95], [106.25, 22.87], [106.7, 22.86],
  [106.55, 22.45], [106.75, 22.0], [107.35, 21.65], [108.05, 21.55], [107.8, 21.3], [107.25, 20.95],
  [106.8, 20.7], [106.55, 20.25], [106.1, 19.85], [105.8, 19.3], [105.7, 18.85], [106.2, 18.3],
  [106.6, 17.5], [107.1, 16.85], [107.65, 16.45], [108.25, 16.05], [108.7, 15.4], [108.95, 14.8],
  [109.25, 13.9], [109.3, 13.05], [109.2, 12.4], [109.15, 11.7], [108.75, 11.15], [108.2, 10.9],
  [107.35, 10.45], [106.8, 10.35], [106.55, 9.8], [106.2, 9.4], [105.55, 8.95], [105.1, 8.6],
  [104.8, 8.7], [104.85, 9.5], [104.7, 10.0], [104.5, 10.4], [105.05, 10.9], [105.85, 11.0],
  [106.15, 11.4], [106.45, 11.7], [106.95, 11.95], [107.55, 12.3], [107.55, 13.0], [107.5, 13.8],
  [107.55, 14.6], [107.7, 15.2], [107.4, 15.6], [107.15, 16.15], [106.7, 16.45], [106.5, 16.9],
  [106.1, 17.4], [105.6, 18.0], [105.15, 18.6], [104.55, 18.85], [103.9, 19.25], [104.35, 19.7],
  [104.7, 20.1], [104.4, 20.45], [103.7, 20.7], [103.2, 20.85], [102.85, 21.25], [102.7, 21.7],
  [102.15, 22.0],
];

const PHU_QUOC: readonly KinhVi[] = [[103.85, 10.45], [104.08, 10.4], [104.05, 10.05], [103.95, 10.1]];

export const HOANG_SA: readonly KinhVi[] = [[111.2, 16.5], [111.6, 16.9], [112.3, 16.8], [112.0, 16.3], [111.7, 16.05], [112.7, 16.6]];
export const TRUONG_SA: readonly KinhVi[] = [
  [111.9, 8.6], [112.5, 9.6], [113.8, 8.9], [114.4, 10.4], [114.9, 11.4], [115.8, 10.7], [116.6, 9.9], [113.2, 10.8],
];

export const TEN_QUAN_DAO = {
  hoangSa: { vi: "Quần đảo Hoàng Sa", en: "Hoang Sa (Paracel) Islands, Viet Nam" },
  truongSa: { vi: "Quần đảo Trường Sa", en: "Truong Sa (Spratly) Islands, Viet Nam" },
} as const;

const TAY = 101.9;
const BAC = 23.6;
const DONG = 117.2;
const NAM = 8.2;

function chieu(nen: number) {
  return ([kinh, vi]: KinhVi): [number, number] => [(kinh - TAY) * 10 * nen, (BAC - vi) * 10];
}

function duong(diem: readonly KinhVi[], nen: number) {
  const c = chieu(nen);
  return diem.map((d, i) => `${i ? "L" : "M"}${c(d)[0].toFixed(1)} ${c(d)[1].toFixed(1)}`).join("") + "Z";
}

type Props = {
  vung: readonly Vung[];
  lang: "vi" | "en";
  dangXem?: number;
  /** Nén chiều ngang (1 = đúng tỉ lệ). Dải điện thoại dùng khoảng 0,5. */
  nen?: number;
  hienTen?: boolean;
  /** Bấm một chấm vùng; không truyền thì chấm chỉ để nhìn. */
  onChon?: (i: number) => void;
  className?: string;
  /** Vẽ dần đường viền lúc mở trang (màn mở đầu). */
  veDan?: boolean;
};

export function BanDoChuS({ vung, lang, dangXem = -1, nen = 1, hienTen = false, onChon, className, veDan }: Props) {
  const c = chieu(nen);
  const rong = (DONG - TAY) * 10 * nen;
  const cao = (BAC - NAM) * 10;
  const nhanHs = c([111.2, 17.35]);
  const nhanTs = c([112.6, 12.05]);
  return (
    <svg
      viewBox={`0 0 ${rong.toFixed(1)} ${cao.toFixed(1)}`}
      className={className}
      // Có chấm bấm được thì là một nhóm điều khiển, không phải ảnh (ảnh không được chứa nút).
      role={onChon ? "group" : "img"}
      aria-label={lang === "en" ? "Map of Vietnam with the Hoang Sa and Truong Sa archipelagos" : "Bản đồ Việt Nam, có Quần đảo Hoàng Sa và Quần đảo Trường Sa"}
      data-ban-do-chu-s
    >
      <path
        d={duong(DAT_LIEN, nen)}
        fill="currentColor"
        fillOpacity={0.08}
        stroke="currentColor"
        strokeWidth={veDan ? 0.9 : 1.2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        className={veDan ? "vn-ve-dan" : undefined}
      />
      <path d={duong(PHU_QUOC, nen)} fill="currentColor" fillOpacity={0.5} />
      <g data-quan-dao="hoang-sa" fill="currentColor">
        <title>{TEN_QUAN_DAO.hoangSa[lang]}</title>
        {HOANG_SA.map((d) => {
          const [x, y] = c(d);
          return <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} />;
        })}
      </g>
      <g data-quan-dao="truong-sa" fill="currentColor">
        <title>{TEN_QUAN_DAO.truongSa[lang]}</title>
        {TRUONG_SA.map((d) => {
          const [x, y] = c(d);
          return <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} />;
        })}
      </g>
      {hienTen ? (
        <g fill="currentColor" fontSize={4.6} letterSpacing={0.3} style={{ fontFamily: "var(--font-body)" }}>
          <text x={nhanHs[0]} y={nhanHs[1]}>{lang === "en" ? "Hoang Sa Is. (Viet Nam)" : "QĐ. Hoàng Sa"}</text>
          <text x={nhanTs[0]} y={nhanTs[1]}>{lang === "en" ? "Truong Sa Is. (Viet Nam)" : "QĐ. Trường Sa"}</text>
        </g>
      ) : null}
      {vung.map((v, i) => {
        const [x, y] = c([v.toaDo[1], v.toaDo[0]]);
        const dang = i === dangXem;
        const cham = (
          <>
            <circle cx={x} cy={y} r={dang ? 5.5 : 3} className="vn-cham" data-dang={dang ? "true" : undefined} style={veDan ? { animationDelay: `${1.2 + i * 0.12}s` } : undefined} />
            {dang ? <circle cx={x} cy={y} r={9} fill="none" stroke="currentColor" strokeWidth={0.8} opacity={0.6} /> : null}
          </>
        );
        return onChon ? (
          <g key={v.slug} role="button" tabIndex={0} aria-label={v.ten[lang]} aria-current={dang ? "true" : undefined}
            onClick={() => onChon(i)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChon(i); } }}
            className="cursor-pointer outline-none [&:focus-visible_.vn-cham]:stroke-[currentColor] [&:focus-visible_.vn-cham]:stroke-2"
          >
            {/* Vùng bấm rộng hơn chấm nhìn thấy. */}
            <circle cx={x} cy={y} r={12} fill="transparent" />
            {cham}
          </g>
        ) : (
          <g key={v.slug}>{cham}</g>
        );
      })}
    </svg>
  );
}
