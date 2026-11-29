"use server";

import { revalidatePath } from "next/cache";
import { PHAN_TRAM_CO_PHUC } from "@/domain/co-phuc";
import { CoPhucError, quyetTiem } from "@/lib/erp/co-phuc-repository";
import { getCurrentErpUser } from "@/lib/erp/demo-session";

/** VN-08: giám đốc duyệt, từ chối hay tạm dừng một tiệm cổ phục. */
export async function quyetTiemAction(input: {
  tiemId: string;
  quyet: "duyet" | "tu-choi" | "tam-dung";
  phanTram?: number;
  lyDo?: string;
}): Promise<{ ok: true; ma: string | null } | { ok: false; message: string }> {
  const user = await getCurrentErpUser();
  if (!user) return { ok: false, message: "Phiên đăng nhập đã hết hạn." };
  if (user.role !== "director") return { ok: false, message: "Chỉ giám đốc được duyệt tiệm cổ phục." };
  if (!["duyet", "tu-choi", "tam-dung"].includes(input.quyet)) return { ok: false, message: "Thao tác không hợp lệ." };
  const phanTram = input.quyet === "duyet" ? Math.trunc(Number(input.phanTram)) : null;
  if (phanTram !== null && !(phanTram >= PHAN_TRAM_CO_PHUC.thapNhat && phanTram <= PHAN_TRAM_CO_PHUC.caoNhat)) {
    return { ok: false, message: `Phần trăm giảm từ ${PHAN_TRAM_CO_PHUC.thapNhat} tới ${PHAN_TRAM_CO_PHUC.caoNhat}.` };
  }
  try {
    const kq = await quyetTiem({
      tiemId: String(input.tiemId),
      actorAccountId: user.id,
      quyet: input.quyet,
      phanTram,
      lyDo: String(input.lyDo ?? "").trim().slice(0, 300) || null,
    });
    revalidatePath("/erp/co-phuc");
    return { ok: true, ma: kq.ma };
  } catch (error) {
    return { ok: false, message: error instanceof CoPhucError ? error.message : "Chưa lưu được. Xin thử lại." };
  }
}
