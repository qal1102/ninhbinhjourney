import {
  demTheoChuDe,
  diemTrungBinh,
  tongVung,
  trongKhoang,
  type DanhGiaNgoai,
  type DemChuDe,
  type DuLieuDanhGiaNgoai,
  type TongQuanDiem,
} from "@/domain/danh-gia-ngoai";
import { trongMua, type LuongKhach, type MuaDep, type Vung } from "@/content/viet-nam";

/**
 * VN-05: số liệu cho màn ERP "Chín vùng" của giám đốc. Hàm thuần, đọc cùng tệp
 * đánh giá ngoài mà trang khách đang đọc, nên số ở ERP không lệch số khách thấy.
 * Không sinh số khách mẫu: vùng chưa có nguồn công bố thì để trống.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

export type DongVung = {
  slug: string;
  ten: string;
  vanHanh: boolean;
  /** Điểm trung bình sao của lời mới trong 30 ngày qua. */
  diem30: number | null;
  so30: number;
  /** Điểm 30 ngày trước đó (ngày 31 → 60). */
  diemTruoc: number | null;
  /** diem30 − diemTruoc, làm tròn một chữ số; thiếu một bên thì null. */
  chenh: number | null;
  moi7: number;
  /** Chủ đề bị chê nhiều nhất trong 30 ngày qua (ít nhất 2 lời). */
  cheNhieu: DemChuDe | null;
  mua: MuaDep | null;
  luongKhach: LuongKhach | null;
  /** Điểm chung trên Google + Tripadvisor (toàn bộ lịch sử), nặng theo số đánh giá. */
  tongNen: { diem: number; soDanhGia: number } | null;
};

function lamTron1(n: number) {
  return Math.round(n * 10) / 10;
}

export function muaDangVao(vung: Pick<Vung, "mua">, thang: number): MuaDep | null {
  return vung.mua.find((m) => trongMua(thang, m.tuThang, m.denThang)) ?? null;
}

/** Số khách có nguồn gần nhất: kỳ ghi sau cùng trong mảng (mảng ghi theo thời gian). */
export function luongKhachGanNhat(vung: Pick<Vung, "luongKhach">): LuongKhach | null {
  const ds = vung.luongKhach ?? [];
  return ds.length ? ds[ds.length - 1] : null;
}

export function cheNhieuNhat(ds: readonly DanhGiaNgoai[]): DemChuDe | null {
  const top = [...demTheoChuDe(ds)].filter((c) => c.che >= 2).sort((a, b) => b.che - a.che)[0];
  return top ?? null;
}

export function dongVung(duLieu: DuLieuDanhGiaNgoai | null, vung: Vung, thang: number, bayGio: Date): DongVung {
  const cua = duLieu ? duLieu.banGhi.filter((bg) => bg.vung === vung.slug) : [];
  const ba0 = trongKhoang(cua, 30, bayGio);
  const truoc = trongKhoang(cua, 30, bayGio, 30);
  const diem30 = diemTrungBinh(ba0);
  const diemTruoc = diemTrungBinh(truoc);
  const nen = duLieu ? tongVung(duLieu, vung.slug, bayGio).tongNen : null;
  return {
    slug: vung.slug,
    ten: vung.ten.vi,
    vanHanh: vung.trangThai === "van-hanh",
    diem30,
    so30: ba0.length,
    diemTruoc,
    chenh: diem30 != null && diemTruoc != null ? lamTron1(diem30 - diemTruoc) : null,
    moi7: trongKhoang(cua, 7, bayGio).length,
    cheNhieu: cheNhieuNhat(ba0),
    mua: muaDangVao(vung, thang),
    luongKhach: luongKhachGanNhat(vung),
    tongNen: nen ? { diem: nen.diem, soDanhGia: nen.soDanhGia } : null,
  };
}

export type DiemTuan = {
  /** Ngày đầu tuần "YYYY-MM-DD" theo giờ Việt Nam. */
  tu: string;
  diem: number | null;
  so: number;
};

/**
 * Điểm theo tuần, cũ trước mới sau. Tuần là 7 ngày lùi dần từ `bayGio`, không
 * bám thứ Hai, để tuần cuối luôn đủ 7 ngày gần nhất.
 */
export function diemTheoTuan(ds: readonly DanhGiaNgoai[], bayGio: Date, soTuan = 8): DiemTuan[] {
  const ra: DiemTuan[] = [];
  for (let i = soTuan - 1; i >= 0; i -= 1) {
    const trong = trongKhoang(ds, 7, bayGio, i * 7);
    const tu = new Date(bayGio.getTime() - (i + 1) * 7 * DAY_MS);
    ra.push({ tu: tu.toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }), diem: diemTrungBinh(trong), so: trong.length });
  }
  return ra;
}

export type DongDiem = {
  slug: string;
  ten: string;
  tongQuan: TongQuanDiem;
  diem30: number | null;
  so30: number;
  /** Tổng số lời đang lưu cho điểm này (mọi thời gian). */
  soLuu: number;
  khen: DemChuDe[];
  che: DemChuDe[];
};

export type ChiTietVung = DongVung & {
  diemHot: DongDiem[];
  tuan: DiemTuan[];
  luongKhachDs: readonly LuongKhach[];
};

export function chiTietVung(duLieu: DuLieuDanhGiaNgoai | null, vung: Vung, thang: number, bayGio: Date): ChiTietVung {
  const cua = duLieu ? duLieu.banGhi.filter((bg) => bg.vung === vung.slug) : [];
  return {
    ...dongVung(duLieu, vung, thang, bayGio),
    diemHot: vung.diemHot.map((d) => {
      const cuaDiem = cua.filter((bg) => bg.diem === d.slug);
      const ba0 = trongKhoang(cuaDiem, 30, bayGio);
      const chuDe = demTheoChuDe(cuaDiem);
      return {
        slug: d.slug,
        ten: d.ten.vi,
        tongQuan: duLieu?.tongQuan[`${vung.slug}/${d.slug}`] ?? {},
        diem30: diemTrungBinh(ba0),
        so30: ba0.length,
        soLuu: cuaDiem.length,
        khen: chuDe.filter((c) => c.khen > 0).sort((a, b) => b.khen - a.khen).slice(0, 3),
        che: chuDe.filter((c) => c.che > 0).sort((a, b) => b.che - a.che).slice(0, 3),
      };
    }),
    tuan: diemTheoTuan(cua, bayGio),
    luongKhachDs: vung.luongKhach ?? [],
  };
}
