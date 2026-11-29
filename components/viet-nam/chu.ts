import { trongMua, type Vung } from "@/content/viet-nam";
import { DIEM_THEO_DOI } from "@/domain/danh-gia-ngoai";
import type { NgonNgu } from "@/lib/ngon-ngu";

const THANG_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function tenThang(t: number, lang: NgonNgu) {
  return lang === "en" ? THANG_EN[t - 1] : `tháng ${t}`;
}

/** "Đang vào mùa tam giác mạch" nếu tháng này trong mùa, không thì "Đẹp nhất: tháng 10 – 11". */
export function dongMua(v: Vung, thang: number, lang: NgonNgu): { dangMua: boolean; chu: string } {
  const dang = v.mua.find((m) => trongMua(thang, m.tuThang, m.denThang));
  if (dang) {
    return { dangMua: true, chu: lang === "en" ? `In season now: ${dang.ten.en}` : `Đang vào mùa ${dang.ten.vi}` };
  }
  const m = v.mua[0];
  const khoang =
    m.tuThang === m.denThang
      ? tenThang(m.tuThang, lang)
      : lang === "en"
        ? `${tenThang(m.tuThang, lang)} – ${tenThang(m.denThang, lang)}`
        : `tháng ${m.tuThang} – ${m.denThang}`;
  return { dangMua: false, chu: lang === "en" ? `Best: ${khoang}, ${m.ten.en}` : `Đẹp nhất: ${khoang}, ${m.ten.vi}` };
}

/** Thêm `?lang=en` khi khách đang xem tiếng Anh (luật ngôn ngữ `lib/ngon-ngu.ts`). */
export function lienKetTheoNgonNgu(href: string, lang: NgonNgu) {
  return lang === "en" ? `${href}${href.includes("?") ? "&" : "?"}lang=en` : href;
}

/** Vĩ độ kiểu "23,05°B" / "23.05°N". */
export function viDo(vi: number, lang: NgonNgu) {
  return lang === "en" ? `${vi.toFixed(2)}°N` : `${vi.toFixed(2).replace(".", ",")}°B`;
}

export function nutChinh(v: Vung, lang: NgonNgu) {
  if (v.trangThai === "van-hanh") return lang === "en" ? "Tickets and trip planning" : "Mua vé và lên lịch";
  return lang === "en" ? `See ${v.ten.en}` : `Xem ${v.ten.vi}`;
}

/**
 * Ba điểm hot hiện ở chương trang chủ: điểm đang lấy đánh giá đứng trước, để
 * chạm vào là có lời khách; còn lại giữ thứ tự biên tập.
 */
export function diemTrenTrangChu(v: Vung) {
  const coDanhGia = new Set(DIEM_THEO_DOI.filter((d) => d.vung === v.slug).map((d) => d.diem));
  return [...v.diemHot].sort((a, b) => Number(coDanhGia.has(b.slug)) - Number(coDanhGia.has(a.slug))).slice(0, 3);
}
