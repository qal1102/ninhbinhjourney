import type { Nguon } from "./kieu";

/**
 * Nguồn dùng chung cho nhiều vùng. Mỗi mục đã có người mở ra đọc vào ngày
 * `ngayTra`; nguồn chỉ dùng một chỗ thì để ngay trong tệp vùng.
 */
const TRA = "2026-11-29";

export const NGHI_QUYET_202: Nguon = {
  ten: "Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh",
  url: "https://luatvietnam.vn/hanh-chinh/nghi-quyet-202-2025-qh15-cua-quoc-hoi-ve-viec-sap-xep-don-vi-hanh-chinh-cap-tinh-402728-d1.html",
  ngayTra: TRA,
};

export function vietnamTravel(ten: string, url: string): Nguon {
  return { ten: `Cục Du lịch Quốc gia Việt Nam (vietnam.travel): ${ten}`, url, ngayTra: TRA };
}

export function unesco(ten: string, so: number): Nguon {
  return { ten: `UNESCO World Heritage: ${ten}`, url: `https://whc.unesco.org/en/list/${so}/`, ngayTra: TRA };
}

export function bao(ten: string, url: string): Nguon {
  return { ten, url, ngayTra: TRA };
}
