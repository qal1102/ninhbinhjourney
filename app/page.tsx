import type { Metadata } from "next";
import { CAC_VUNG, THUONG_HIEU } from "@/content/viet-nam";
import { docNgonNgu } from "@/lib/ngon-ngu-server";
import { CauChuyenVietNam } from "@/components/viet-nam/cau-chuyen-viet-nam";
import { docDuLieuHoacRong } from "@/lib/danh-gia-ngoai/kho";
import { tomTatVung } from "@/lib/danh-gia-ngoai/tom-tat";
import { diemTrenTrangChu } from "@/components/viet-nam/chu";
import "@/components/viet-nam/viet-nam.css";

/**
 * Trang chủ chín vùng (kế hoạch VN, VN-02). Trước 29/11/2026 trang này là trang
 * Ninh Bình; trang ấy nay ở `/ninh-binh`.
 */
export const metadata: Metadata = {
  title: { absolute: THUONG_HIEU.ten.vi },
  description: THUONG_HIEU.moTaNgan.vi,
  alternates: { canonical: "/" },
};

type PageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TrangChu({ searchParams }: PageProps) {
  const lang = await docNgonNgu((await searchParams) ?? {});
  // Tháng theo giờ Việt Nam, để dòng "đang vào mùa" đúng cả lúc nửa đêm.
  const thang = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Ho_Chi_Minh", month: "numeric" }).format(new Date()));
  // Lời khách thật (VN-04): chưa có dữ liệu thì mọi chương ẩn hẳn dải lời khách.
  const duLieu = await docDuLieuHoacRong();
  const bayGio = new Date();
  const danhGia = Object.fromEntries(CAC_VUNG.map((v) => [v.slug, tomTatVung(duLieu, v.slug, bayGio, 0, diemTrenTrangChu(v).map((d) => d.slug))]));
  return <CauChuyenVietNam key={lang} vung={CAC_VUNG} lang={lang} thang={thang} danhGia={danhGia} />;
}
