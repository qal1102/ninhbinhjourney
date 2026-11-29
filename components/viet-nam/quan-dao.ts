/**
 * Toạ độ đảo tiêu biểu và tên hai quần đảo Hoàng Sa, Trường Sa: bản đồ MapLibre
 * vẽ lớp riêng này để tên tiếng Việt luôn hiện, thay nhãn nền nước ngoài.
 */
type KinhVi = readonly [number, number];

export const HOANG_SA: readonly KinhVi[] = [[111.2, 16.5], [111.6, 16.9], [112.3, 16.8], [112.0, 16.3], [111.7, 16.05], [112.7, 16.6]];
export const TRUONG_SA: readonly KinhVi[] = [
  [111.9, 8.6], [112.5, 9.6], [113.8, 8.9], [114.4, 10.4], [114.9, 11.4], [115.8, 10.7], [116.6, 9.9], [113.2, 10.8],
];

export const TEN_QUAN_DAO = {
  hoangSa: { vi: "Quần đảo Hoàng Sa", en: "Hoang Sa (Paracel) Islands, Viet Nam" },
  truongSa: { vi: "Quần đảo Trường Sa", en: "Truong Sa (Spratly) Islands, Viet Nam" },
} as const;
