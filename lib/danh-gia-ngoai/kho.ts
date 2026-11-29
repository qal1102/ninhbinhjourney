import "server-only";

import { DUONG_DAN_DU_LIEU_MAC_DINH, docDuLieuDanhGia, type DuLieuDanhGiaNgoai } from "@/domain/danh-gia-ngoai";

export type KetQuaDocDanhGia =
  | { trangThai: "co"; duLieu: DuLieuDanhGiaNgoai }
  | { trangThai: "chua-co" }
  | { trangThai: "loi" };

/**
 * Đọc tệp đánh giá ngoài trên nhánh dữ liệu (lấy từ PR #1, trước nằm ở
 * `lib/erp/danh-gia-ngoai-repository.ts`; nay là đồ của web khách).
 * Giữ bản đọc 10 phút: dữ liệu chỉ đổi hai lần mỗi ngày. 404 nghĩa là lịch lấy
 * chưa chạy lần nào (chưa có nhánh), khác với lỗi mạng. Đọc ở máy chủ nên
 * không phải nới `connect-src` của CSP.
 */
export async function docDanhGiaNgoai(): Promise<KetQuaDocDanhGia> {
  const url = process.env.DANH_GIA_NGOAI_URL || DUONG_DAN_DU_LIEU_MAC_DINH;
  try {
    const res = await fetch(url, { next: { revalidate: 600 }, signal: AbortSignal.timeout(8000) });
    if (res.status === 404) return { trangThai: "chua-co" };
    if (!res.ok) return { trangThai: "loi" };
    const duLieu = docDuLieuDanhGia(await res.json());
    return duLieu ? { trangThai: "co", duLieu } : { trangThai: "loi" };
  } catch (error) {
    console.error("Đọc đánh giá ngoài thất bại", error);
    return { trangThai: "loi" };
  }
}

/** Dữ liệu nếu có, không thì `null` (giao diện ẩn hẳn phần lời khách). */
export async function docDuLieuHoacRong(): Promise<DuLieuDanhGiaNgoai | null> {
  const kq = await docDanhGiaNgoai();
  return kq.trangThai === "co" ? kq.duLieu : null;
}
