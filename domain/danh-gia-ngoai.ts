import { z } from "zod";
import cauHinh from "@/config/danh-gia-ngoai.json";

/**
 * Đánh giá của khách trên Google Maps và Tripadvisor về các điểm hot chín vùng
 * (kế hoạch VN mục 7). Dữ liệu do `scripts/danh-gia-ngoai/cao.mjs` lấy hai lần
 * mỗi ngày (GitHub Actions) và ghi lên nhánh `du-lieu-danh-gia`; web chỉ đọc.
 *
 * Nguồn ngoài, tách khỏi "Lời khách đã tới đánh giá" (khách đã qua cổng chấm
 * trong web Ninh Bình), không gộp hai nguồn thành một con số.
 */

export type MaChuDe = keyof typeof cauHinh.chuDe;
export type MaNguon = keyof typeof cauHinh.nguon;
export type CamXuc = "tich-cuc" | "trung-lap" | "tieu-cuc";
type Chu = { vi: string; en: string };

export const CHU_DE = cauHinh.chuDe as Record<MaChuDe, string>;
/** Tên chủ đề viết thường để ghép câu, hai thứ tiếng. */
export const CHU_DE_CAU: Record<MaChuDe, Chu> = {
  "canh-quan": { vi: "cảnh", en: "the scenery" },
  "dich-vu": { vi: "cách phục vụ", en: "the service" },
  gia: { vi: "giá", en: "prices" },
  "ve-sinh": { vi: "vệ sinh", en: "cleanliness" },
  "cheo-keo": { vi: "chuyện chèo kéo, xin tip", en: "touting and tip requests" },
  "dong-duc": { vi: "đông đúc, chờ lâu", en: "crowds and queues" },
  "an-uong": { vi: "chuyện ăn uống", en: "food" },
  "di-lai": { vi: "đường đi, gửi xe", en: "getting there and parking" },
};
export const NGUON = Object.fromEntries(
  Object.entries(cauHinh.nguon).map(([ma, n]) => [ma, n.ten]),
) as Record<MaNguon, string>;

const MA_CHU_DE = Object.keys(CHU_DE) as [MaChuDe, ...MaChuDe[]];
const MA_NGUON = Object.keys(NGUON) as [MaNguon, ...MaNguon[]];

/** Các điểm đang được theo dõi, khoá `vung/diem` khớp `content/viet-nam`. */
export const DIEM_THEO_DOI: readonly { vung: string; diem: string }[] = cauHinh.diem.map((d) => ({ vung: d.vung, diem: d.diem }));

/** Tệp dữ liệu nằm trên nhánh riêng của repo công khai; đổi được bằng biến môi trường. */
export const DUONG_DAN_DU_LIEU_MAC_DINH = `https://raw.githubusercontent.com/qal1102/ninhbinhjourney/${cauHinh.nhanhDuLieu}/${cauHinh.tepDuLieu}`;

const banGhiSchema = z.object({
  id: z.string().min(1),
  nguon: z.enum(MA_NGUON),
  vung: z.string().min(1),
  diem: z.string().min(1),
  sao: z.number().int().min(1).max(5).nullable(),
  ngay: z.string().refine((s) => Number.isFinite(Date.parse(s))),
  ngonNgu: z.string(),
  noiDung: z.string(),
  lienKet: z.string().nullable().optional(),
  camXuc: z.enum(["tich-cuc", "trung-lap", "tieu-cuc"]).optional(),
  chuDe: z.array(z.object({ k: z.enum(MA_CHU_DE), tot: z.boolean() })).optional(),
  banDich: z.string().optional(),
  banDichEn: z.string().optional(),
});

const tongNguonSchema = z.object({
  diem: z.number().min(0).max(5),
  soDanhGia: z.number().int().nonnegative(),
  lienKet: z.string().optional(),
  luc: z.string().optional(),
});

const lanChaySchema = z.object({
  luc: z.string(),
  them: z.number(),
  phanLoai: z.number(),
  usd: z.number().optional(),
  loi: z.array(z.string()),
});

const duLieuSchema = z.object({
  capNhat: z.string().nullable(),
  banGhi: z.array(z.unknown()),
  tongQuan: z.record(z.string(), z.unknown()).default({}),
  lanChay: z.array(lanChaySchema).default([]),
});

export type DanhGiaNgoai = z.infer<typeof banGhiSchema>;
export type TongNguon = z.infer<typeof tongNguonSchema>;
export type LanChay = z.infer<typeof lanChaySchema>;
export type TongQuanDiem = Partial<Record<MaNguon, TongNguon>>;
export type DuLieuDanhGiaNgoai = {
  capNhat: string | null;
  banGhi: DanhGiaNgoai[];
  tongQuan: Record<string, TongQuanDiem>;
  lanChay: LanChay[];
};

/** Đọc tệp JSON; dòng hỏng thì bỏ riêng dòng ấy, không bỏ cả tệp. */
export function docDuLieuDanhGia(tho: unknown): DuLieuDanhGiaNgoai | null {
  const ra = duLieuSchema.safeParse(tho);
  if (!ra.success) return null;
  const banGhi: DanhGiaNgoai[] = [];
  for (const dong of ra.data.banGhi) {
    const bg = banGhiSchema.safeParse(dong);
    if (bg.success) banGhi.push(bg.data);
  }
  const tongQuan: Record<string, TongQuanDiem> = {};
  for (const [khoa, gt] of Object.entries(ra.data.tongQuan)) {
    if (!gt || typeof gt !== "object") continue;
    const diem: TongQuanDiem = {};
    for (const ma of MA_NGUON) {
      const n = tongNguonSchema.safeParse((gt as Record<string, unknown>)[ma]);
      if (n.success) diem[ma] = n.data;
    }
    if (Object.keys(diem).length) tongQuan[khoa] = diem;
  }
  return { capNhat: ra.data.capNhat, banGhi, tongQuan, lanChay: ra.data.lanChay };
}

/** Cảm xúc: lấy kết quả AI; chưa phân loại thì suy từ số sao. */
export function camXucCua(bg: Pick<DanhGiaNgoai, "camXuc" | "sao">): CamXuc | null {
  if (bg.camXuc) return bg.camXuc;
  if (bg.sao == null) return null;
  if (bg.sao >= 4) return "tich-cuc";
  if (bg.sao === 3) return "trung-lap";
  return "tieu-cuc";
}

export function laKhachViet(bg: Pick<DanhGiaNgoai, "ngonNgu">) {
  return bg.ngonNgu === "vi";
}

export function diemTrungBinh(ds: readonly DanhGiaNgoai[]): number | null {
  const sao = ds.map((bg) => bg.sao).filter((s): s is number => s != null);
  if (sao.length === 0) return null;
  return Math.round((sao.reduce((a, b) => a + b, 0) / sao.length) * 10) / 10;
}

export type DemChuDe = { ma: MaChuDe; ten: string; khen: number; che: number };

export function demTheoChuDe(ds: readonly DanhGiaNgoai[]): DemChuDe[] {
  const dem = new Map<MaChuDe, DemChuDe>(MA_CHU_DE.map((ma) => [ma, { ma, ten: CHU_DE[ma], khen: 0, che: 0 }]));
  for (const bg of ds) {
    for (const c of bg.chuDe ?? []) {
      const o = dem.get(c.k);
      if (o) o[c.tot ? "khen" : "che"] += 1;
    }
  }
  return [...dem.values()].filter((o) => o.khen + o.che > 0).sort((a, b) => b.khen + b.che - (a.khen + a.che));
}

/** Lọc theo khoảng ngày tính tới mốc `bayGio`; `boQua` ngày gần nhất thì lấy khoảng trước đó. */
export function trongKhoang(ds: readonly DanhGiaNgoai[], soNgay: number, bayGio: Date, boQua = 0): DanhGiaNgoai[] {
  const den = bayGio.getTime() - boQua * 24 * 60 * 60 * 1000;
  const tu = den - soNgay * 24 * 60 * 60 * 1000;
  return ds.filter((bg) => {
    const t = Date.parse(bg.ngay);
    return t >= tu && t < den;
  });
}

/** Điểm chung của nhiều nơi, mỗi nơi nặng theo số đánh giá của nó. */
export function diemGop(dsTong: readonly TongNguon[]): { diem: number; soDanhGia: number } | null {
  const tong = dsTong.reduce((a, t) => a + t.soDanhGia, 0);
  if (tong === 0) return null;
  const diem = dsTong.reduce((a, t) => a + t.diem * t.soDanhGia, 0) / tong;
  return { diem: Math.round(diem * 10) / 10, soDanhGia: tong };
}

/** Một câu nói như người: "Khách khen cảnh, phàn nàn chuyện chèo kéo, xin tip." Không ghi phần trăm. */
export function cauTong(ds: readonly DanhGiaNgoai[]): Chu | null {
  const chuDe = demTheoChuDe(ds);
  const khen = [...chuDe].sort((a, b) => b.khen - a.khen)[0];
  // Chê phải là chủ đề khác chủ đề được khen nhất, và nhắc ít nhất hai lần mới đáng nói.
  const che = [...chuDe].filter((c) => c.ma !== khen?.ma).sort((a, b) => b.che - a.che)[0];
  const coKhen = khen && khen.khen > 0;
  const coChe = che && che.che >= 2;
  if (!coKhen && !coChe) return null;
  if (coKhen && coChe) {
    return {
      vi: `Khách khen ${CHU_DE_CAU[khen.ma].vi}, phàn nàn ${CHU_DE_CAU[che.ma].vi}.`,
      en: `Visitors praise ${CHU_DE_CAU[khen.ma].en} and complain about ${CHU_DE_CAU[che.ma].en}.`,
    };
  }
  if (coKhen) return { vi: `Khách khen ${CHU_DE_CAU[khen.ma].vi} nhiều nhất.`, en: `Visitors praise ${CHU_DE_CAU[khen.ma].en} most.` };
  return { vi: `Khách phàn nàn ${CHU_DE_CAU[che.ma].vi} nhiều nhất.`, en: `Visitors complain most about ${CHU_DE_CAU[che.ma].en}.` };
}

const TEN_NGON_NGU: Record<string, Chu> = {
  vi: { vi: "khách Việt", en: "a Vietnamese visitor" },
  en: { vi: "khách viết tiếng Anh", en: "written in English" },
  fr: { vi: "khách viết tiếng Pháp", en: "written in French" },
  de: { vi: "khách viết tiếng Đức", en: "written in German" },
  es: { vi: "khách viết tiếng Tây Ban Nha", en: "written in Spanish" },
  it: { vi: "khách viết tiếng Ý", en: "written in Italian" },
  nl: { vi: "khách viết tiếng Hà Lan", en: "written in Dutch" },
  ru: { vi: "khách viết tiếng Nga", en: "written in Russian" },
  ko: { vi: "khách viết tiếng Hàn", en: "written in Korean" },
  ja: { vi: "khách viết tiếng Nhật", en: "written in Japanese" },
  zh: { vi: "khách viết tiếng Trung", en: "written in Chinese" },
  th: { vi: "khách viết tiếng Thái", en: "written in Thai" },
  pt: { vi: "khách viết tiếng Bồ Đào Nha", en: "written in Portuguese" },
  pl: { vi: "khách viết tiếng Ba Lan", en: "written in Polish" },
  he: { vi: "khách viết tiếng Do Thái", en: "written in Hebrew" },
  iw: { vi: "khách viết tiếng Do Thái", en: "written in Hebrew" },
  tr: { vi: "khách viết tiếng Thổ Nhĩ Kỳ", en: "written in Turkish" },
};

export function nguoiViet(ngonNgu: string): Chu {
  return TEN_NGON_NGU[ngonNgu] ?? { vi: "khách nước ngoài", en: "an international visitor" };
}

/** Rút một lời còn ≤ `toiDa` ký tự, cắt ở ranh giới chữ. */
export function rutGon(chu: string, toiDa = 160): string {
  // Nguồn có khi trả cả thẻ xuống dòng (`<br>`) trong lời: đổi thành khoảng trắng, bỏ thẻ khác.
  const gon = chu.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  if (gon.length <= toiDa) return gon;
  const cat = gon.slice(0, toiDa - 1);
  // Chữ cuối vừa khít (ký tự kế tiếp là khoảng trắng) thì giữ nguyên chữ ấy.
  const khoang = gon[toiDa - 1] === " " ? cat.length : cat.lastIndexOf(" ");
  return `${(khoang > toiDa * 0.6 ? cat.slice(0, khoang) : cat).replace(/[,.;:!?\s]+$/, "")}…`;
}

export type LoiTrich = {
  id: string;
  nguon: MaNguon;
  diem: string;
  sao: number | null;
  ngay: string;
  ngonNgu: string;
  goc: string;
  dichVi?: string;
  dichEn?: string;
  lienKet: string | null;
};

/**
 * Liên kết dự phòng khi nguồn không trả đường dẫn riêng của lời (Google tắt dữ
 * liệu cá nhân thì không có): trỏ về trang của nơi ấy trên đúng nguồn.
 */
export type LienKetNoi = (bg: DanhGiaNgoai) => string | null;

export function lienKetTheoTongQuan(tongQuan: Record<string, TongQuanDiem>): LienKetNoi {
  return (bg) => tongQuan[`${bg.vung}/${bg.diem}`]?.[bg.nguon]?.lienKet ?? null;
}

function trich(bg: DanhGiaNgoai, toiDa: number, duPhong?: LienKetNoi): LoiTrich {
  return {
    id: bg.id,
    nguon: bg.nguon,
    diem: bg.diem,
    sao: bg.sao,
    ngay: bg.ngay,
    ngonNgu: bg.ngonNgu,
    goc: rutGon(bg.noiDung, toiDa),
    ...(bg.banDich ? { dichVi: rutGon(bg.banDich, toiDa) } : {}),
    ...(bg.banDichEn ? { dichEn: rutGon(bg.banDichEn, toiDa) } : {}),
    lienKet: bg.lienKet ?? duPhong?.(bg) ?? null,
  };
}

/** Lời mới, có nội dung đủ đọc; xen khen và chê để không chỉ toàn lời khen. */
export function chonLoi(ds: readonly DanhGiaNgoai[], soLuong: number, toiDa = 160, duPhong?: LienKetNoi): LoiTrich[] {
  const doc = [...ds]
    .filter((bg) => bg.noiDung.trim().length >= 25)
    .sort((a, b) => Date.parse(b.ngay) - Date.parse(a.ngay));
  const tot = doc.filter((bg) => camXucCua(bg) !== "tieu-cuc");
  const xau = doc.filter((bg) => camXucCua(bg) === "tieu-cuc");
  const ra: DanhGiaNgoai[] = [];
  // Cứ ba lời thì một lời chê, nếu có.
  while (ra.length < soLuong && (tot.length || xau.length)) {
    const lay = (ra.length + 1) % 3 === 0 && xau.length ? xau.shift() : tot.shift() ?? xau.shift();
    if (lay) ra.push(lay);
  }
  return ra.map((bg) => trich(bg, toiDa, duPhong));
}

export type TongVung = {
  /** Điểm chung trên Google + Tripadvisor của các điểm theo dõi, nặng theo số đánh giá. */
  tongNen: { diem: number; soDanhGia: number; soDiem: number; nguon: MaNguon[] } | null;
  diem30: number | null;
  so30: number;
  cau: Chu | null;
  khen: DemChuDe[];
  che: DemChuDe[];
};

export function tongVung(duLieu: DuLieuDanhGiaNgoai, vung: string, bayGio: Date): TongVung {
  const cua = duLieu.banGhi.filter((bg) => bg.vung === vung);
  const ba0 = trongKhoang(cua, 30, bayGio);
  const tq = Object.entries(duLieu.tongQuan).filter(([k]) => k.startsWith(`${vung}/`));
  const ds: TongNguon[] = [];
  const nguon = new Set<MaNguon>();
  for (const [, d] of tq) {
    for (const ma of MA_NGUON) {
      const n = d[ma];
      if (n) {
        ds.push(n);
        nguon.add(ma);
      }
    }
  }
  const gop = diemGop(ds);
  const chuDe = demTheoChuDe(cua);
  return {
    tongNen: gop ? { ...gop, soDiem: tq.length, nguon: [...nguon] } : null,
    diem30: diemTrungBinh(ba0),
    so30: ba0.length,
    cau: cauTong(cua),
    // Từ 2 lượt nhắc trở lên mới thành "khen nhiều" / "phàn nàn nhiều".
    khen: [...chuDe].filter((c) => c.khen >= 2).sort((a, b) => b.khen - a.khen).slice(0, 3),
    che: [...chuDe].filter((c) => c.che >= 2).sort((a, b) => b.che - a.che).slice(0, 3),
  };
}

export type TongDiem = { tongQuan: TongQuanDiem; diem30: number | null; so30: number };

export function tongDiem(duLieu: DuLieuDanhGiaNgoai, vung: string, diem: string, bayGio: Date): TongDiem {
  const cua = duLieu.banGhi.filter((bg) => bg.vung === vung && bg.diem === diem);
  const ba0 = trongKhoang(cua, 30, bayGio);
  return { tongQuan: duLieu.tongQuan[`${vung}/${diem}`] ?? {}, diem30: diemTrungBinh(ba0), so30: ba0.length };
}

/** Một lời làm bằng chứng cho một chủ đề: lời mới nhất nhắc chủ đề ấy đúng chiều khen/chê. */
export function loiChoChuDe(
  ds: readonly DanhGiaNgoai[],
  ma: MaChuDe,
  tot: boolean,
  toiDa = 140,
  duPhong?: LienKetNoi,
  boQua: ReadonlySet<string> = new Set(),
): LoiTrich | null {
  const bg = [...ds]
    .filter((x) => x.chuDe?.some((c) => c.k === ma && c.tot === tot) && x.noiDung.trim().length >= 20 && !boQua.has(x.id))
    // Bằng chứng cho lời chê không lấy lời khen trọn vẹn 5 sao (mô hình có khi gắn nhầm chiều).
    .filter((x) => tot || camXucCua(x) !== "tich-cuc" || (x.sao ?? 5) <= 4)
    .sort((a, b) => Date.parse(b.ngay) - Date.parse(a.ngay))[0];
  return bg ? trich(bg, toiDa, duPhong) : null;
}

/** Dữ liệu cũ hơn 48 giờ: giao diện ghi "lần cập nhật gần nhất" thay vì "cập nhật lúc". */
export function daCu(capNhat: string | null, bayGio: Date): boolean {
  if (!capNhat) return true;
  return bayGio.getTime() - Date.parse(capNhat) > 48 * 60 * 60 * 1000;
}
