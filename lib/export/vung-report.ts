import { NGUON, type MaNguon } from "@/domain/danh-gia-ngoai";
import type { ChiTietVung, DongVung } from "@/domain/theo-doi-vung";
import type { LuongKhach } from "@/content/viet-nam";
import type { ErpReport } from "./report";

/**
 * VN-05: báo cáo Excel / bản in của màn "Chín vùng", dựng từ đúng số màn hình
 * đang vẽ (xem `lib/export/report.ts`).
 */

const NGUON_DANH_GIA = "Google Maps và Tripadvisor, lấy mỗi ngày qua Apify; lượng khách theo nguồn công bố ghi ở từng vùng";

export function chuLuongKhach(l: LuongKhach | null): string | null {
  if (!l) return null;
  const so = l.so >= 1_000_000 ? `${(l.so / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} triệu` : l.so.toLocaleString("vi-VN");
  const loai = l.donVi === "luot-quoc-te" ? "lượt khách quốc tế" : "lượt khách";
  return `${so} ${loai} · ${l.ky}${l.phamVi ? `, ${l.phamVi.vi}` : ""}`;
}

export function baoCaoChinVung(dong: readonly DongVung[], capNhat: string): ErpReport {
  return {
    screen: "Chín vùng",
    site: "Toàn quốc",
    period: "30 ngày gần nhất",
    source: `${NGUON_DANH_GIA}. Dữ liệu cập nhật ${capNhat}.`,
    fileSlug: "chin-vung",
    sheets: [
      {
        name: "Chín vùng",
        tables: [
          {
            title: "Theo dõi chín vùng",
            columns: [
              { header: "Vùng", kind: "text" },
              { header: "Điểm 30 ngày", kind: "number" },
              { header: "Lời 30 ngày", kind: "integer" },
              { header: "Điểm 30 ngày trước", kind: "number" },
              { header: "Chênh", kind: "number" },
              { header: "Lời mới 7 ngày", kind: "integer" },
              { header: "Bị chê nhiều nhất", kind: "text" },
              { header: "Mùa đang vào", kind: "text" },
              { header: "Lượng khách có nguồn", kind: "text" },
              { header: "Điểm chung Google + Tripadvisor", kind: "number" },
              { header: "Số đánh giá chung", kind: "integer" },
            ],
            rows: dong.map((d) => [
              d.ten,
              d.diem30,
              d.so30,
              d.diemTruoc,
              d.chenh,
              d.moi7,
              d.cheNhieu ? `${d.cheNhieu.ten} (${d.cheNhieu.che})` : null,
              d.mua ? d.mua.ten.vi.charAt(0).toLocaleUpperCase("vi-VN") + d.mua.ten.vi.slice(1) : null,
              chuLuongKhach(d.luongKhach),
              d.tongNen?.diem ?? null,
              d.tongNen?.soDanhGia ?? null,
            ]),
          },
        ],
      },
    ],
  };
}

export function baoCaoMotVung(ct: ChiTietVung, capNhat: string): ErpReport {
  const nguon = Object.keys(NGUON) as MaNguon[];
  return {
    screen: "Theo dõi vùng",
    site: ct.ten,
    period: "30 ngày gần nhất, điểm theo tuần 8 tuần",
    source: `${NGUON_DANH_GIA}. Dữ liệu cập nhật ${capNhat}.`,
    fileSlug: "theo-doi-vung",
    fileQualifiers: [ct.slug],
    sheets: [
      {
        name: "Điểm đến",
        tables: [
          {
            title: "Từng điểm đến",
            columns: [
              { header: "Điểm đến", kind: "text" },
              ...nguon.flatMap((ma) => [
                { header: `Điểm ${NGUON[ma]}`, kind: "number" as const },
                { header: `Số đánh giá ${NGUON[ma]}`, kind: "integer" as const },
              ]),
              { header: "Điểm 30 ngày", kind: "number" },
              { header: "Lời 30 ngày", kind: "integer" },
              { header: "Khen nhiều", kind: "text" },
              { header: "Chê nhiều", kind: "text" },
            ],
            rows: ct.diemHot.map((d) => [
              d.ten,
              ...nguon.flatMap((ma) => [d.tongQuan[ma]?.diem ?? null, d.tongQuan[ma]?.soDanhGia ?? null]),
              d.diem30,
              d.so30,
              d.khen.map((c) => `${c.ten} (${c.khen})`).join(", ") || null,
              d.che.map((c) => `${c.ten} (${c.che})`).join(", ") || null,
            ]),
          },
        ],
      },
      {
        name: "Theo tuần",
        tables: [
          {
            title: "Điểm theo tuần",
            columns: [
              { header: "Tuần từ ngày", kind: "date" },
              { header: "Điểm", kind: "number" },
              { header: "Số lời", kind: "integer" },
            ],
            rows: ct.tuan.map((t) => [t.tu, t.diem, t.so]),
          },
          {
            title: "Lượng khách có nguồn",
            columns: [
              { header: "Kỳ", kind: "text" },
              { header: "Số lượt", kind: "integer" },
              { header: "Loại", kind: "text" },
              { header: "Nguồn", kind: "text" },
            ],
            rows: ct.luongKhachDs.map((l) => [
              l.phamVi ? `${l.ky} (${l.phamVi.vi})` : l.ky,
              l.so,
              l.donVi === "luot-quoc-te" ? "Khách quốc tế" : "Tổng lượt khách",
              `${l.nguon.ten} — ${l.nguon.url}`,
            ]),
            emptyText: "Chưa tìm được số lượng khách có nguồn công bố cho vùng này.",
          },
        ],
      },
    ],
  };
}
