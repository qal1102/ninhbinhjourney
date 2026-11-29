import { describe, expect, it } from "vitest";
import { CAC_VUNG, layVung } from "@/content/viet-nam";
import type { DanhGiaNgoai, DuLieuDanhGiaNgoai } from "@/domain/danh-gia-ngoai";
import { chiTietVung, cheNhieuNhat, diemTheoTuan, dongVung, luongKhachGanNhat, muaDangVao } from "@/domain/theo-doi-vung";
import { baoCaoChinVung, baoCaoMotVung, chuLuongKhach } from "@/lib/export/vung-report";
import { buildReportXlsx } from "@/lib/export/report";

const BAY_GIO = new Date("2026-11-29T05:00:00Z");
const ngayTruoc = (n: number) => new Date(BAY_GIO.getTime() - n * 86_400_000).toISOString();

let dem = 0;
function loi(vung: string, diem: string, sao: number, ngayLui: number, chuDe: DanhGiaNgoai["chuDe"] = []): DanhGiaNgoai {
  dem += 1;
  return { id: `x${dem}`, nguon: "google", vung, diem, sao, ngay: ngayTruoc(ngayLui), ngonNgu: "vi", noiDung: "…", chuDe };
}

function duLieu(banGhi: DanhGiaNgoai[]): DuLieuDanhGiaNgoai {
  return {
    capNhat: BAY_GIO.toISOString(),
    banGhi,
    tongQuan: { "hue/dai-noi": { google: { diem: 4.5, soDanhGia: 1000 }, tripadvisor: { diem: 4.0, soDanhGia: 1000 } } },
    lanChay: [],
  };
}

const HUE = layVung("hue")!;

describe("dongVung", () => {
  it("tính điểm 30 ngày, 30 ngày trước, chênh và lời 7 ngày", () => {
    const d = duLieu([
      loi("hue", "dai-noi", 5, 2),
      loi("hue", "dai-noi", 4, 10),
      loi("hue", "thien-mu", 3, 40),
      loi("hue", "thien-mu", 5, 45),
      loi("ha-noi", "ho-guom", 1, 1),
    ]);
    const r = dongVung(d, HUE, 11, BAY_GIO);
    expect(r.diem30).toBe(4.5);
    expect(r.so30).toBe(2);
    expect(r.diemTruoc).toBe(4);
    expect(r.chenh).toBe(0.5);
    expect(r.moi7).toBe(1);
    expect(r.tongNen).toEqual({ diem: 4.3, soDanhGia: 2000 });
  });

  it("không có dữ liệu thì điểm trống nhưng mùa và lượng khách vẫn có", () => {
    const hn = layVung("ha-noi")!;
    const r = dongVung(null, hn, 11, BAY_GIO);
    expect(r.diem30).toBeNull();
    expect(r.chenh).toBeNull();
    expect(r.moi7).toBe(0);
    expect(r.luongKhach?.so).toBe(33_700_000);
  });

  it("chín dòng đúng thứ tự Bắc → Nam, chỉ Ninh Bình vận hành", () => {
    const ds = CAC_VUNG.map((v) => dongVung(null, v, 11, BAY_GIO));
    expect(ds).toHaveLength(9);
    expect(ds.filter((d) => d.vanHanh).map((d) => d.slug)).toEqual(["ninh-binh"]);
  });
});

describe("cheNhieuNhat", () => {
  it("cần ít nhất 2 lời chê cùng chủ đề", () => {
    expect(cheNhieuNhat([loi("hue", "dai-noi", 2, 1, [{ k: "gia", tot: false }])])).toBeNull();
    const top = cheNhieuNhat([
      loi("hue", "dai-noi", 2, 1, [{ k: "gia", tot: false }]),
      loi("hue", "dai-noi", 2, 1, [{ k: "gia", tot: false }, { k: "dong-duc", tot: false }]),
      loi("hue", "dai-noi", 5, 1, [{ k: "canh-quan", tot: true }]),
    ]);
    expect(top?.ma).toBe("gia");
    expect(top?.che).toBe(2);
  });
});

describe("diemTheoTuan", () => {
  it("tám tuần cũ trước mới sau, tuần trống để null", () => {
    const t = diemTheoTuan([loi("hue", "dai-noi", 4, 1), loi("hue", "dai-noi", 2, 3), loi("hue", "dai-noi", 5, 50)], BAY_GIO);
    expect(t).toHaveLength(8);
    expect(t[7]).toMatchObject({ diem: 3, so: 2 });
    expect(t[0]).toMatchObject({ diem: 5, so: 1 });
    expect(t[3].diem).toBeNull();
    expect(t[0].tu < t[7].tu).toBe(true);
  });
});

describe("mùa và lượng khách", () => {
  it("mùa vắt qua năm mới vẫn nhận", () => {
    const v = { mua: [{ tuThang: 12, denThang: 3, ten: { vi: "Đông", en: "Winter" }, mot: { vi: "", en: "" }, nguon: [] }] };
    expect(muaDangVao(v, 1)?.ten.vi).toBe("Đông");
    expect(muaDangVao(v, 6)).toBeNull();
  });

  it("vùng không có số công bố thì trống, không ước", () => {
    expect(luongKhachGanNhat(HUE)).toBe(HUE.luongKhach?.at(-1) ?? null);
    expect(chuLuongKhach(null)).toBeNull();
    expect(chuLuongKhach(layVung("ha-noi")!.luongKhach![0])).toBe("33,7 triệu lượt khách · 2025");
  });
});

describe("báo cáo Excel", () => {
  it("dựng được tệp cho cả chín vùng và một vùng", () => {
    const d = duLieu([loi("hue", "dai-noi", 5, 2, [{ k: "canh-quan", tot: true }])]);
    const ds = CAC_VUNG.map((v) => dongVung(d, v, 11, BAY_GIO));
    const bc = baoCaoChinVung(ds, "29/11/2026 12:00");
    expect(bc.sheets[0].tables[0].rows).toHaveLength(9);
    expect(buildReportXlsx(bc, BAY_GIO).byteLength).toBeGreaterThan(1000);

    const ct = chiTietVung(d, HUE, 11, BAY_GIO);
    expect(ct.diemHot.map((x) => x.slug)).toEqual(HUE.diemHot.map((x) => x.slug));
    expect(ct.diemHot.find((x) => x.slug === "dai-noi")?.khen[0]?.ma).toBe("canh-quan");
    const bc1 = baoCaoMotVung(ct, "29/11/2026 12:00");
    expect(bc1.fileQualifiers).toEqual(["hue"]);
    expect(buildReportXlsx(bc1, BAY_GIO).byteLength).toBeGreaterThan(1000);
  });
});
