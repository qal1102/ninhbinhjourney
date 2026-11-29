/**
 * Giảm vé cổ phục (VN-08, migration 135). Khách mặc cổ phục thuê ở tiệm đã
 * được giám đốc duyệt thì được giảm vé Tràng An, Bái Đính theo phần trăm của
 * tiệm (5–30%, không miễn). Tiệm đăng ký ở `/co-phuc`, giám đốc duyệt ở
 * `/erp/co-phuc`; tiệm nhận một mã `CP-XXXXXX` để đưa khách. Hoa Lư không bán
 * vé nên không có giảm.
 */

/** Hai cơ sở nhận mã cổ phục: Tràng An, Bái Đính (khớp `co_phuc_giam_don`). */
export const SITE_NHAN_CO_PHUC = Object.freeze({
  "trang-an": "10000000-0000-4000-8000-000000000001",
  "bai-dinh": "10000000-0000-4000-8000-000000000003",
} as const);
const UUID_NHAN = new Set<string>(Object.values(SITE_NHAN_CO_PHUC));

export const PHAN_TRAM_CO_PHUC = { thapNhat: 5, caoNhat: 30, macDinh: 10 } as const;

const KHUON_MA_CO_PHUC = /^CP-[A-Z0-9]{6}$/;

/** Viết hoa, bỏ khoảng trắng; sai khuôn thì `null`. */
export function chuanHoaMaCoPhuc(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const ma = raw.trim().toUpperCase().replace(/\s+/g, "");
  return KHUON_MA_CO_PHUC.test(ma) ? ma : null;
}

export function siteNhanCoPhuc(siteIdHoacSlug: string): boolean {
  return UUID_NHAN.has(siteIdHoacSlug) || siteIdHoacSlug in SITE_NHAN_CO_PHUC;
}

/** Gói có ít nhất một điểm nhận mã cổ phục. */
export function goiNhanCoPhuc(siteIds: readonly string[]): boolean {
  return siteIds.some((id) => UUID_NHAN.has(id));
}

/** Phần giảm ở quầy, đúng phép tính của `erp_create_counter_sale`: làm tròn xuống nghìn. */
export function giamCoPhucQuay(tongVnd: number, phanTram: number): number {
  if (!Number.isFinite(tongVnd) || tongVnd <= 0) return 0;
  const pct = Math.min(PHAN_TRAM_CO_PHUC.caoNhat, Math.max(0, Math.trunc(phanTram)));
  return Math.floor((Math.trunc(tongVnd) * pct) / 100 / 1000) * 1000;
}

export type TrangThaiTiem = "cho-duyet" | "da-duyet" | "tu-choi" | "tam-dung";

export const TEN_TRANG_THAI_TIEM: Record<TrangThaiTiem, string> = {
  "cho-duyet": "Chờ duyệt",
  "da-duyet": "Đang nhận mã",
  "tu-choi": "Đã từ chối",
  "tam-dung": "Tạm dừng",
};

export type TiemCoPhuc = {
  id: string;
  ten: string;
  diaChi: string;
  soDienThoai: string;
  nguoiLienHe: string;
  ma: string | null;
  phanTram: number | null;
  trangThai: TrangThaiTiem;
  lyDo: string | null;
  dangKyLuc: string;
  quyetLuc: string | null;
  quyetBoi: string | null;
  luotQuay: number;
  khachQuay: number;
  giamQuayVnd: number;
  donWeb: number;
  giamWebVnd: number;
};

const TRANG_THAI = new Set<TrangThaiTiem>(["cho-duyet", "da-duyet", "tu-choi", "tam-dung"]);

function chuoi(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}
function so(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function docDanhSachTiem(raw: unknown): TiemCoPhuc[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((x) => {
    if (!x || typeof x !== "object") return [];
    const r = x as Record<string, unknown>;
    const id = chuoi(r.id);
    const trangThai = r.trang_thai as TrangThaiTiem;
    if (!id || !TRANG_THAI.has(trangThai)) return [];
    return [
      {
        id,
        ten: String(r.ten ?? ""),
        diaChi: String(r.dia_chi ?? ""),
        soDienThoai: String(r.so_dien_thoai ?? ""),
        nguoiLienHe: String(r.nguoi_lien_he ?? ""),
        ma: chuoi(r.ma),
        phanTram: r.phan_tram == null ? null : so(r.phan_tram),
        trangThai,
        lyDo: chuoi(r.ly_do),
        dangKyLuc: String(r.dang_ky_luc ?? ""),
        quyetLuc: chuoi(r.quyet_luc),
        quyetBoi: chuoi(r.quyet_boi),
        luotQuay: so(r.luot_quay),
        khachQuay: so(r.khach_quay),
        giamQuayVnd: so(r.giam_quay_vnd),
        donWeb: so(r.don_web),
        giamWebVnd: so(r.giam_web_vnd),
      },
    ];
  });
}

export type DonDangKyTiem = { ten: string; diaChi: string; soDienThoai: string; nguoiLienHe: string };

/** Soát đơn đăng ký trước khi gửi; trả câu báo lỗi đầu tiên hoặc `null`. */
export function soatDonDangKy(d: DonDangKyTiem): string | null {
  if (d.ten.trim().length < 2) return "Mời bạn ghi tên tiệm.";
  if (d.diaChi.trim().length < 4) return "Mời bạn ghi địa chỉ tiệm để khách tìm được.";
  const sdt = d.soDienThoai.replace(/[^0-9+]/g, "");
  if (!/^[0-9+]{9,15}$/.test(sdt)) return "Số điện thoại cần từ 9 tới 15 chữ số.";
  if (d.nguoiLienHe.trim().length < 2) return "Mời bạn ghi tên người liên hệ.";
  return null;
}
