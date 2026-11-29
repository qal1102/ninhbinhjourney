import { describe, expect, it } from "vitest";
import { chuanHoaMaCoPhuc, docDanhSachTiem, giamCoPhucQuay, goiNhanCoPhuc, siteNhanCoPhuc, soatDonDangKy } from "@/domain/co-phuc";
import { CustomerBookingHoldRequestSchema } from "@/domain/customer-booking";
import { PACKAGES } from "@/content/packages";

describe("giảm vé cổ phục (VN-08)", () => {
  it("chuẩn hoá mã CP-, sai khuôn thì null", () => {
    expect(chuanHoaMaCoPhuc(" cp-7k2q9m ")).toBe("CP-7K2Q9M");
    expect(chuanHoaMaCoPhuc("CP-7K2Q9")).toBeNull();
    expect(chuanHoaMaCoPhuc("MOI-AB12CD")).toBeNull();
    expect(chuanHoaMaCoPhuc(null)).toBeNull();
  });

  it("chỉ Tràng An, Bái Đính nhận mã", () => {
    expect(siteNhanCoPhuc("trang-an")).toBe(true);
    expect(siteNhanCoPhuc("bai-dinh")).toBe(true);
    expect(siteNhanCoPhuc("tam-coc")).toBe(false);
    expect(siteNhanCoPhuc("tam-chuc")).toBe(false);
    expect(siteNhanCoPhuc("10000000-0000-4000-8000-000000000001")).toBe(true);
    // Có ít nhất một gói nhận mã và một gói không nhận, để trang đặt vé báo đúng.
    expect(PACKAGES.some((g) => goiNhanCoPhuc(g.siteIds))).toBe(true);
    expect(PACKAGES.some((g) => !goiNhanCoPhuc(g.siteIds))).toBe(true);
  });

  it("phần giảm ở quầy khớp phép tính của kho: làm tròn xuống nghìn, trần 30%", () => {
    // 2 người lớn 250.000 + 1 trẻ 120.000 = 620.000; 15% = 93.000 (đã thử trên PGlite).
    expect(giamCoPhucQuay(620_000, 15)).toBe(93_000);
    expect(giamCoPhucQuay(250_000, 10)).toBe(25_000);
    expect(giamCoPhucQuay(255_500, 10)).toBe(25_000);
    expect(giamCoPhucQuay(100_000, 90)).toBe(30_000);
    expect(giamCoPhucQuay(0, 15)).toBe(0);
  });

  it("soát đơn đăng ký tiệm", () => {
    const tot = { ten: "Tiệm Áo Dài Cố Đô", diaChi: "12 Trần Hưng Đạo", soDienThoai: "0912 345 678", nguoiLienHe: "Chị Lan" };
    expect(soatDonDangKy(tot)).toBeNull();
    expect(soatDonDangKy({ ...tot, soDienThoai: "12" })).toMatch(/9 tới 15/);
    expect(soatDonDangKy({ ...tot, ten: "" })).toMatch(/tên tiệm/);
  });

  it("đọc danh sách tiệm, bỏ dòng hỏng", () => {
    const ds = docDanhSachTiem([
      { id: "a", ten: "Tiệm A", trang_thai: "da-duyet", ma: "CP-AAAAAA", phan_tram: 15, luot_quay: "2", giam_quay_vnd: 93000 },
      { id: "b", trang_thai: "la-lung" },
      null,
    ]);
    expect(ds).toHaveLength(1);
    expect(ds[0]).toMatchObject({ ma: "CP-AAAAAA", phanTram: 15, luotQuay: 2, giamQuayVnd: 93000 });
  });

  it("ô mã ở trang đặt vé nhận cả mã mời và mã cổ phục", () => {
    const goc = {
      request_id: "11111111-1111-4111-8111-111111111111",
      anonymous_id: "22222222-2222-4222-8222-222222222222",
      product_id: "40000000-0000-4000-8000-000000000001",
      visit_date: "2026-12-10",
      party_size: 2,
      slot_starts_at: "2026-12-10T01:00:00+00:00",
    };
    const thu = (ma: string) => CustomerBookingHoldRequestSchema.safeParse({ ...goc, ma_moi: ma }).success;
    expect(thu("MOI-AB12CD")).toBe(true);
    expect(thu("cp-7k2q9m")).toBe(true);
    expect(thu("XX-123456")).toBe(false);
  });
});
