import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { docDanhSachTiem, type DonDangKyTiem, type TiemCoPhuc } from "@/domain/co-phuc";
import { findRpcBusinessMessage } from "@/lib/erp/rpc-error-messages";

/**
 * Giảm vé cổ phục (VN-08, migration 135). Mọi quyết định nằm ở PostgreSQL:
 * `co_phuc_dang_ky`, `erp_co_phuc_danh_sach`, `erp_co_phuc_quyet`,
 * `co_phuc_tra_ma`. Tệp này chỉ gọi và đọc kết quả.
 */

const TENANT_ID = "00000000-0000-4000-8000-000000000001";

export class CoPhucError extends Error {
  constructor(
    message: string,
    readonly code: "CONFIGURATION_MISSING" | "REJECTED",
  ) {
    super(message);
    this.name = "CoPhucError";
  }
}

function khach(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !secret) throw new CoPhucError("Chương trình cổ phục chưa nối được vào kho dữ liệu ở môi trường này.", "CONFIGURATION_MISSING");
  return createClient(url, secret, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
    global: { headers: { "X-Client-Info": "ninh-binh-journey-co-phuc" } },
  });
}

function tuChoi(error: unknown): CoPhucError {
  return new CoPhucError(findRpcBusinessMessage(error) ?? "Chưa lưu được lúc này, mời thử lại sau ít phút.", "REJECTED");
}

export async function dangKyTiem(don: DonDangKyTiem & { requestKey: string }): Promise<{ id: string; ten: string; trangThai: string }> {
  const { data, error } = await khach().rpc("co_phuc_dang_ky", {
    p_tenant_id: TENANT_ID,
    p_ten: don.ten,
    p_dia_chi: don.diaChi,
    p_so_dien_thoai: don.soDienThoai,
    p_nguoi_lien_he: don.nguoiLienHe,
    p_request_key: don.requestKey,
  });
  if (error || !data) throw tuChoi(error);
  const r = data as Record<string, unknown>;
  return { id: String(r.id), ten: String(r.ten ?? ""), trangThai: String(r.trang_thai ?? "cho-duyet") };
}

export async function danhSachTiem(): Promise<TiemCoPhuc[]> {
  const { data, error } = await khach().rpc("erp_co_phuc_danh_sach", { p_tenant_id: TENANT_ID });
  if (error) throw tuChoi(error);
  return docDanhSachTiem(data);
}

export async function quyetTiem(input: {
  tiemId: string;
  actorAccountId: string;
  quyet: "duyet" | "tu-choi" | "tam-dung";
  phanTram?: number | null;
  lyDo?: string | null;
}): Promise<{ ma: string | null; trangThai: string }> {
  const { data, error } = await khach().rpc("erp_co_phuc_quyet", {
    p_tenant_id: TENANT_ID,
    p_tiem_id: input.tiemId,
    p_actor_account_id: input.actorAccountId,
    p_quyet: input.quyet,
    p_phan_tram: input.phanTram ?? null,
    p_ly_do: input.lyDo ?? null,
  });
  if (error || !data) throw tuChoi(error);
  const r = data as Record<string, unknown>;
  return { ma: typeof r.ma === "string" ? r.ma : null, trangThai: String(r.trang_thai ?? "") };
}

/** Tiệm của một mã, chỉ khi đang nhận mã; không thì `null`. */
export async function traMaCoPhuc(ma: string): Promise<{ ten: string; ma: string; phanTram: number } | null> {
  const { data, error } = await khach().rpc("co_phuc_tra_ma", { p_tenant_id: TENANT_ID, p_ma: ma });
  if (error) throw tuChoi(error);
  if (!data || typeof data !== "object") return null;
  const r = data as Record<string, unknown>;
  return { ten: String(r.ten ?? ""), ma: String(r.ma ?? ""), phanTram: Number(r.phan_tram ?? 0) };
}
