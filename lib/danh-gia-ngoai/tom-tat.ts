import {
  chonLoi,
  daCu,
  demTheoChuDe,
  diemGop,
  lienKetTheoTongQuan,
  loiChoChuDe,
  NGUON,
  tongDiem,
  tongVung,
  type DemChuDe,
  type DuLieuDanhGiaNgoai,
  type LoiTrich,
  type MaChuDe,
  type MaNguon,
  type TongNguon,
  type TongQuanDiem,
} from "@/domain/danh-gia-ngoai";

/**
 * Tóm tắt lời khách gửi xuống trình duyệt: chỉ phần một chương hay một trang
 * vùng cần, không gửi cả tệp vài nghìn lời.
 */

type Chu = { vi: string; en: string };

/** Đánh giá của một điểm hot: hiện khi khách chạm vào điểm ấy trên trang chủ. */
export type TomTatDiem = {
  tongQuan: TongQuanDiem;
  /** Điểm chung Google + Tripadvisor, nặng theo số đánh giá. */
  gop: { diem: number; soDanhGia: number } | null;
  diem30: number | null;
  so30: number;
  khen: { ma: MaChuDe; so: number }[];
  che: { ma: MaChuDe; so: number }[];
  loi: LoiTrich[];
};

export type TomTatVung = {
  tongNen: { diem: number; soDanhGia: number; soDiem: number; tenNguon: string[] } | null;
  diem30: number | null;
  so30: number;
  cau: Chu | null;
  loi: LoiTrich[];
  /** "07:17" nếu hôm nay, không thì "26/11 07:17"; đã tính theo giờ Việt Nam. */
  capNhat: string | null;
  cu: boolean;
  theoDiem: Record<string, TomTatDiem>;
};

export type TomTatTrangVung = TomTatVung & {
  khen: { chuDe: DemChuDe; loi: LoiTrich | null }[];
  che: { chuDe: DemChuDe; loi: LoiTrich | null }[];
  loiViet: LoiTrich[];
  loiQuocTe: LoiTrich[];
};

/** Mỗi chủ đề một lời làm bằng chứng, không dùng một lời cho hai chủ đề. */
function bangChung(
  cua: Parameters<typeof loiChoChuDe>[0],
  ds: DemChuDe[],
  tot: boolean,
  lk: ReturnType<typeof lienKetTheoTongQuan>,
) {
  const daDung = new Set<string>();
  return ds
    .map((c) => {
      const loi = loiChoChuDe(cua, c.ma, tot, 140, lk, daDung);
      if (loi) daDung.add(loi.id);
      return { chuDe: c, loi };
    })
    // Chủ đề nào không có lời làm bằng chứng thì không nói tới.
    .filter((x) => x.loi);
}

export function gioCapNhat(capNhat: string | null, bayGio: Date): string | null {
  if (!capNhat) return null;
  const tz = "Asia/Ho_Chi_Minh";
  const ngay = (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, day: "2-digit", month: "2-digit" }).format(d);
  const gio = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(capNhat));
  return ngay(new Date(capNhat)) === ngay(bayGio) ? gio : `${ngay(new Date(capNhat))} ${gio}`;
}

export function tomTatDiem(duLieu: DuLieuDanhGiaNgoai, vung: string, diem: string, bayGio: Date): TomTatDiem | null {
  const cua = duLieu.banGhi.filter((bg) => bg.vung === vung && bg.diem === diem);
  const t = tongDiem(duLieu, vung, diem, bayGio);
  const nguon = Object.values(t.tongQuan).filter((n): n is TongNguon => Boolean(n));
  if (cua.length === 0 && nguon.length === 0) return null;
  const chuDe = demTheoChuDe(cua);
  return {
    tongQuan: t.tongQuan,
    gop: diemGop(nguon),
    diem30: t.diem30,
    so30: t.so30,
    khen: chuDe.filter((c) => c.khen >= 2).sort((a, b) => b.khen - a.khen).slice(0, 3).map((c) => ({ ma: c.ma, so: c.khen })),
    // Khen, chê đều từ 2 lời trở lên mới nói, để một lời lẻ không thành "khách khen/chê".
    che: chuDe.filter((c) => c.che >= 2).sort((a, b) => b.che - a.che).slice(0, 2).map((c) => ({ ma: c.ma, so: c.che })),
    loi: chonLoi(cua, 4, 240, lienKetTheoTongQuan(duLieu.tongQuan)),
  };
}

export function tomTatVung(duLieu: DuLieuDanhGiaNgoai | null, vung: string, bayGio: Date, soLoi = 8, cacDiem: readonly string[] = []): TomTatVung | null {
  if (!duLieu) return null;
  const t = tongVung(duLieu, vung, bayGio);
  const loi = chonLoi(duLieu.banGhi.filter((bg) => bg.vung === vung), soLoi, 160, lienKetTheoTongQuan(duLieu.tongQuan));
  if (!t.tongNen && loi.length === 0) return null;
  return {
    tongNen: t.tongNen ? { diem: t.tongNen.diem, soDanhGia: t.tongNen.soDanhGia, soDiem: t.tongNen.soDiem, tenNguon: t.tongNen.nguon.map((n: MaNguon) => NGUON[n]) } : null,
    diem30: t.diem30,
    so30: t.so30,
    cau: t.cau,
    loi,
    capNhat: gioCapNhat(duLieu.capNhat, bayGio),
    cu: daCu(duLieu.capNhat, bayGio),
    theoDiem: Object.fromEntries(
      cacDiem.flatMap((d) => {
        const td = tomTatDiem(duLieu, vung, d, bayGio);
        return td ? [[d, td] as const] : [];
      }),
    ),
  };
}

export function tomTatTrangVung(duLieu: DuLieuDanhGiaNgoai | null, vung: string, cacDiem: readonly string[], bayGio: Date): TomTatTrangVung | null {
  const co = tomTatVung(duLieu, vung, bayGio, 6, cacDiem);
  if (!duLieu || !co) return null;
  const cua = duLieu.banGhi.filter((bg) => bg.vung === vung);
  const t = tongVung(duLieu, vung, bayGio);
  const lk = lienKetTheoTongQuan(duLieu.tongQuan);
  return {
    ...co,
    khen: bangChung(cua, t.khen, true, lk),
    che: bangChung(cua, t.che, false, lk),
    loiViet: chonLoi(cua.filter((bg) => bg.ngonNgu === "vi"), 6, 220, lk),
    loiQuocTe: chonLoi(cua.filter((bg) => bg.ngonNgu !== "vi"), 6, 220, lk),
  };
}
