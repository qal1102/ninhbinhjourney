import { isSameOriginCustomerRequest } from "@/domain/customer-identity";
import { chuanHoaMaCoPhuc, soatDonDangKy } from "@/domain/co-phuc";
import { CoPhucError, dangKyTiem, traMaCoPhuc } from "@/lib/erp/co-phuc-repository";

/**
 * Giảm vé cổ phục (VN-08).
 * GET `?ma=CP-XXXXXX`: tra tiệm của mã (trang đặt vé báo ngay phần trăm, mã sai).
 * POST: tiệm gửi đơn đăng ký; giám đốc duyệt ở ERP.
 */

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const ma = chuanHoaMaCoPhuc(new URL(request.url).searchParams.get("ma"));
  if (!ma) return Response.json({ found: false }, { status: 400, headers: NO_STORE });
  try {
    const tiem = await traMaCoPhuc(ma);
    return Response.json(tiem ? { found: true, ten: tiem.ten, ma: tiem.ma, phan_tram: tiem.phanTram } : { found: false }, { headers: NO_STORE });
  } catch (error) {
    const msg = error instanceof CoPhucError ? error.message : "Chưa tra được mã lúc này.";
    return Response.json({ found: false, error: msg }, { status: 503, headers: NO_STORE });
  }
}

export async function POST(request: Request) {
  if (!isSameOriginCustomerRequest(request)) {
    return Response.json({ accepted: false, error: "Chỉ nhận đơn gửi từ trang đăng ký." }, { status: 403, headers: NO_STORE });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const don = {
    ten: String(body?.ten ?? "").slice(0, 120),
    diaChi: String(body?.dia_chi ?? "").slice(0, 240),
    soDienThoai: String(body?.so_dien_thoai ?? "").slice(0, 20),
    nguoiLienHe: String(body?.nguoi_lien_he ?? "").slice(0, 120),
  };
  const requestKey = String(body?.request_key ?? "");
  const loi = soatDonDangKy(don) ?? (requestKey.length < 8 || requestKey.length > 128 ? "Đơn chưa đọc được, mời tải lại trang." : null);
  if (loi) return Response.json({ accepted: false, error: loi }, { status: 400, headers: NO_STORE });
  try {
    const kq = await dangKyTiem({ ...don, requestKey });
    return Response.json({ accepted: true, id: kq.id, ten: kq.ten, trang_thai: kq.trangThai }, { status: 201, headers: NO_STORE });
  } catch (error) {
    const e = error instanceof CoPhucError ? error : null;
    return Response.json(
      { accepted: false, error: e?.message ?? "Chưa gửi được lúc này, mời thử lại sau ít phút." },
      { status: e?.code === "CONFIGURATION_MISSING" ? 503 : 400, headers: NO_STORE },
    );
  }
}
