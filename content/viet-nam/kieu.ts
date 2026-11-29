/**
 * Kiểu dữ liệu chín vùng của cổng du lịch Việt Nam (kế hoạch VN, mục 4.2).
 *
 * Luật: mọi dữ kiện về nơi có thật đều kèm nguồn đã đọc (`Nguon`), có ngày tra.
 * Dữ kiện nào không tra được nguồn thì bỏ, đừng viết vòng. Lượng khách chỉ ghi
 * số đã công bố; không có thì để trống, giao diện ẩn luôn ô ấy.
 */

export type Chu = { vi: string; en: string };

/** `ngayTra` dạng "2026-11-29". */
export type Nguon = { ten: string; url: string; ngayTra: string };

export type DiemHot = {
  slug: string;
  ten: Chu;
  /** Một câu, chỉ dữ kiện đã tra. */
  mot: Chu;
  /** [vĩ độ, kinh độ] */
  toaDo: readonly [number, number];
  /** Đường dẫn trong `public/`. */
  anh?: string;
  nguon: readonly Nguon[];
  /** Cho VN-04: đường dẫn Google Maps `/maps/place/...` và trang Tripadvisor. */
  timDanhGia?: { google?: string; tripadvisor?: string };
};

export type MuaDep = {
  tuThang: number;
  denThang: number;
  ten: Chu;
  mot: Chu;
  nguon: readonly Nguon[];
};

export type LuongKhach = {
  so: number;
  donVi: "luot" | "luot-quoc-te";
  /** "2025", "9 tháng 2026"… */
  ky: string;
  /** Phạm vi số liệu khi không trùng tên vùng, ví dụ cả tỉnh Quảng Ninh. */
  phamVi?: Chu;
  nguon: Nguon;
};

export type HoaTiet =
  | "deo"
  | "duong-tau"
  | "nui-nuoc"
  | "thuyen-hang"
  | "song-cua"
  | "den-long"
  | "suong-hoa"
  | "dong-den"
  | "hoang-hon";

export type BanSac = {
  /** Mã hex; `chu` trên `nen` phải đạt tương phản AA (≥ 4,5). */
  mau: { nen: string; chu: string; nhan: string; phu: string };
  hoaTiet: HoaTiet;
  /** Câu dẫn chương, ≤ 12 chữ. */
  chuDan: Chu;
};

export type Vung = {
  slug: string;
  ten: Chu;
  /** Chỉ ghi khi đã tra địa giới sau sắp xếp 2025. */
  tinh?: Chu;
  /** Tâm vùng trên bản đồ Việt Nam. */
  toaDo: readonly [number, number];
  /** Chỉ Ninh Bình vận hành thật (bán vé, ERP đầy đủ). */
  trangThai: "van-hanh" | "noi-dung";
  lienKet: string;
  banSac: BanSac;
  /** 2–4 câu, kể chứ không liệt kê. */
  cauChuyen: Chu;
  anhChinh: { src: string; alt: Chu; viTri?: string };
  video?: { youtubeId: string; batDau?: number };
  /** 3–5 điểm. */
  diemHot: readonly DiemHot[];
  mua: readonly MuaDep[];
  luongKhach?: readonly LuongKhach[];
  /** Nguồn cho `cauChuyen` và `tinh`. */
  nguon: readonly Nguon[];
};
