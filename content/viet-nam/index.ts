import type { Vung } from "./kieu";
import { DA_LAT } from "./vung/da-lat";
import { HA_GIANG } from "./vung/ha-giang";
import { HA_LONG } from "./vung/ha-long";
import { HA_NOI } from "./vung/ha-noi";
import { HOI_AN_DA_NANG } from "./vung/hoi-an-da-nang";
import { HUE } from "./vung/hue";
import { NINH_BINH } from "./vung/ninh-binh";
import { PHU_QUOC } from "./vung/phu-quoc";
import { TP_HCM } from "./vung/tp-hcm";

export type { Chu, DiemHot, LuongKhach, MuaDep, Nguon, Vung } from "./kieu";
export { THUONG_HIEU } from "./thuong-hieu";

/** Chín vùng theo thứ tự Bắc → Nam, đúng thứ tự chương trên trang chủ. */
export const CAC_VUNG: readonly Vung[] = Object.freeze([
  HA_GIANG,
  HA_NOI,
  HA_LONG,
  NINH_BINH,
  HUE,
  HOI_AN_DA_NANG,
  DA_LAT,
  TP_HCM,
  PHU_QUOC,
]);

export function layVung(slug: string): Vung | undefined {
  return CAC_VUNG.find((v) => v.slug === slug);
}

/** Tháng `thang` (1–12) có nằm trong mùa, kể cả mùa vắt qua năm mới (12 → 3). */
export function trongMua(thang: number, tuThang: number, denThang: number): boolean {
  return tuThang <= denThang ? thang >= tuThang && thang <= denThang : thang >= tuThang || thang <= denThang;
}
