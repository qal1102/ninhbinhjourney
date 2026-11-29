import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { CAC_VUNG, layVung, THUONG_HIEU } from "@/content/viet-nam";
import { docNgonNgu } from "@/lib/ngon-ngu-server";
import { TrangVung } from "@/components/viet-nam/trang-vung";
import { docDuLieuHoacRong } from "@/lib/danh-gia-ngoai/kho";
import { tomTatTrangVung } from "@/lib/danh-gia-ngoai/tom-tat";
import "@/components/viet-nam/viet-nam.css";

/** Trang một vùng (kế hoạch VN, VN-03). Ninh Bình có trang riêng `/ninh-binh`. */

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

// Slug ngoài danh sách hiện trang "không tìm thấy". Mã HTTP vẫn là 200 vì
// `app/loading.tsx` làm mọi trang trả theo luồng (trang `/destination/[slug]` cũng vậy).
export const dynamicParams = false;

export function generateStaticParams() {
  return CAC_VUNG.filter((v) => v.trangThai !== "van-hanh").map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const v = layVung((await params).slug);
  if (!v || v.trangThai === "van-hanh") return {};
  return {
    title: { absolute: `${v.ten.vi} · ${THUONG_HIEU.ten.vi}` },
    description: v.cauChuyen.vi.split(". ")[0] + ".",
    alternates: { canonical: v.lienKet },
    openGraph: { title: `${v.ten.vi} · ${THUONG_HIEU.ten.vi}`, images: [{ url: v.anhChinh.src }] },
  };
}

export default async function TrangVungPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const thamSo = (await searchParams) ?? {};
  const v = layVung(slug);
  if (!v) notFound();
  if (v.trangThai === "van-hanh") {
    // Giữ `lang` và `source` của lượt ghé khi chuyển sang trang Ninh Bình.
    const giu = new URLSearchParams();
    for (const k of ["lang", "source"]) {
      const g = thamSo[k];
      if (typeof g === "string") giu.set(k, g);
    }
    permanentRedirect(`${v.lienKet}${giu.size ? `?${giu}` : ""}`);
  }
  const lang = await docNgonNgu(thamSo);
  const thang = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Ho_Chi_Minh", month: "numeric" }).format(new Date()));
  const danhGia = tomTatTrangVung(await docDuLieuHoacRong(), v.slug, v.diemHot.map((d) => d.slug), new Date());
  return <TrangVung v={v} lang={lang} thang={thang} danhGia={danhGia} />;
}
