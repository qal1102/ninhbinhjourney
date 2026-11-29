import { describe, expect, it } from "vitest";
import cauHinh from "@/config/danh-gia-ngoai.json";
import { CAC_VUNG } from "@/content/viet-nam";
import {
  camXucCua,
  cauTong,
  chonLoi,
  daCu,
  demTheoChuDe,
  diemGop,
  diemTrungBinh,
  docDuLieuDanhGia,
  loiChoChuDe,
  rutGon,
  tongDiem,
  tongVung,
  trongKhoang,
  type DanhGiaNgoai,
  type DuLieuDanhGiaNgoai,
} from "@/domain/danh-gia-ngoai";
import * as cao from "@/scripts/danh-gia-ngoai/cao.mjs";

const cauHinhChuDe = { "canh-quan": "Cảnh quan", "cheo-keo": "Chèo kéo, xin tip" };
const bayGio = new Date("2026-11-29T00:00:00.000Z");

function bg(phan: Partial<DanhGiaNgoai>): DanhGiaNgoai {
  return {
    id: phan.id ?? `google:${Math.random()}`,
    nguon: "google",
    vung: "ninh-binh",
    diem: "trang-an",
    sao: 5,
    ngay: "2026-11-20T03:00:00.000Z",
    ngonNgu: "vi",
    noiDung: "Cảnh đẹp, thuyền đi chậm, đáng tiền vé",
    ...phan,
  };
}

describe("cấu hình điểm theo dõi", () => {
  it("mọi điểm khớp một điểm hot trong content/viet-nam, không trùng, 2–3 điểm mỗi vùng", () => {
    const khoa = cauHinh.diem.map((d) => `${d.vung}/${d.diem}`);
    expect(new Set(khoa).size).toBe(khoa.length);
    for (const d of cauHinh.diem) {
      const v = CAC_VUNG.find((x) => x.slug === d.vung);
      expect(v, d.vung).toBeDefined();
      expect(v!.diemHot.some((h) => h.slug === d.diem), `${d.vung}/${d.diem}`).toBe(true);
      expect(d.google, `${d.vung}/${d.diem}`).toMatch(/^ChIJ/);
      if ("tripadvisor" in d && d.tripadvisor) expect(cao.maTripadvisor(d.tripadvisor), d.diem).toMatch(/^\d+$/);
    }
    for (const v of CAC_VUNG) {
      const so = cauHinh.diem.filter((d) => d.vung === v.slug).length;
      expect(so, v.slug).toBeGreaterThanOrEqual(1);
      expect(so, v.slug).toBeLessThanOrEqual(3);
    }
  });
});

describe("đánh giá ngoài: số gộp", () => {
  const ds = [
    bg({ sao: 5, chuDe: [{ k: "canh-quan", tot: true }] }),
    bg({ sao: 2, chuDe: [{ k: "cheo-keo", tot: false }, { k: "canh-quan", tot: true }] }),
    bg({ sao: 4, ngonNgu: "en", diem: "tam-coc-bich-dong", chuDe: [{ k: "cheo-keo", tot: false }] }),
    bg({ sao: null, ngonNgu: "en", diem: "tam-coc-bich-dong", camXuc: "tich-cuc" }),
  ];

  it("cảm xúc lấy kết quả AI trước, thiếu thì suy từ sao", () => {
    expect(camXucCua({ sao: 1, camXuc: "tich-cuc" })).toBe("tich-cuc");
    expect(camXucCua({ sao: 3 })).toBe("trung-lap");
    expect(camXucCua({ sao: null })).toBeNull();
  });

  it("điểm trung bình bỏ lời không có sao", () => {
    expect(diemTrungBinh(ds)).toBe(3.7);
    expect(diemTrungBinh([])).toBeNull();
  });

  it("đếm chủ đề và xếp theo số lượt", () => {
    expect(demTheoChuDe(ds).map((c) => [c.ma, c.khen, c.che])).toEqual([
      ["canh-quan", 2, 0],
      ["cheo-keo", 0, 2],
    ]);
  });

  it("câu tổng nói như người, không có phần trăm", () => {
    expect(cauTong(ds)).toEqual({
      vi: "Khách khen cảnh, phàn nàn chuyện chèo kéo, xin tip.",
      en: "Visitors praise the scenery and complain about touting and tip requests.",
    });
    expect(cauTong([bg({})])).toBeNull();
    expect(cauTong(ds)?.vi).not.toContain("%");
  });

  it("điểm gộp nhiều nơi nặng theo số đánh giá", () => {
    expect(diemGop([{ diem: 4.7, soDanhGia: 9000 }, { diem: 4.1, soDanhGia: 1000 }])).toEqual({ diem: 4.6, soDanhGia: 10000 });
    expect(diemGop([])).toBeNull();
  });

  it("tổng theo vùng và theo điểm", () => {
    const duLieu: DuLieuDanhGiaNgoai = {
      capNhat: bayGio.toISOString(),
      banGhi: ds,
      tongQuan: {
        "ninh-binh/trang-an": { google: { diem: 4.7, soDanhGia: 14000 }, tripadvisor: { diem: 4.5, soDanhGia: 6000 } },
        "ha-noi/ho-guom": { google: { diem: 4.7, soDanhGia: 13000 } },
      },
      lanChay: [],
    };
    const v = tongVung(duLieu, "ninh-binh", bayGio);
    expect(v.tongNen).toEqual({ diem: 4.6, soDanhGia: 20000, soDiem: 1, nguon: ["google", "tripadvisor"] });
    expect(v.so30).toBe(4);
    expect(v.che[0].ma).toBe("cheo-keo");
    expect(tongDiem(duLieu, "ninh-binh", "tam-coc-bich-dong", bayGio).so30).toBe(2);
    expect(tongVung(duLieu, "hue", bayGio).tongNen).toBeNull();
  });

  it("chọn lời xen một lời chê sau mỗi hai lời khen, rút ≤ 160 ký tự", () => {
    const dai = "Rất đẹp ".repeat(40);
    const loi = chonLoi(
      [
        bg({ id: "a", ngay: "2026-11-25T00:00:00Z", noiDung: dai }),
        bg({ id: "b", ngay: "2026-11-24T00:00:00Z" }),
        bg({ id: "c", ngay: "2026-11-23T00:00:00Z" }),
        bg({ id: "x", ngay: "2026-11-01T00:00:00Z", sao: 1, noiDung: "Bị chèo kéo mua đồ suốt cả tuyến" }),
      ],
      3,
    );
    expect(loi.map((l) => l.id)).toEqual(["a", "b", "x"]);
    expect(loi[0].goc.length).toBeLessThanOrEqual(160);
    expect(loi[0].goc.endsWith("…")).toBe(true);
  });

  it("lời làm bằng chứng cho một chủ đề", () => {
    expect(loiChoChuDe(ds, "cheo-keo", false)?.diem).toBeDefined();
    expect(loiChoChuDe(ds, "gia", true)).toBeNull();
  });

  it("rút gọn giữ nguyên câu ngắn, cắt ở ranh giới chữ", () => {
    expect(rutGon("Ngắn thôi")).toBe("Ngắn thôi");
    expect(rutGon("một hai ba bốn năm sáu bảy tám", 15)).toBe("một hai ba bốn…");
  });

  it("lọc theo khoảng ngày, có khoảng liền trước", () => {
    const ds2 = [bg({ ngay: "2026-11-01T00:00:00.000Z" }), bg({ ngay: "2026-11-25T00:00:00.000Z" })];
    expect(trongKhoang(ds2, 7, bayGio)).toHaveLength(1);
    expect(trongKhoang(ds2, 30, bayGio, 7)).toHaveLength(1);
  });

  it("dữ liệu cũ hơn 48 giờ", () => {
    expect(daCu("2026-11-28T12:00:00Z", bayGio)).toBe(false);
    expect(daCu("2026-11-26T00:00:00Z", bayGio)).toBe(true);
    expect(daCu(null, bayGio)).toBe(true);
  });

  it("đọc tệp: dòng hỏng bị bỏ riêng, tổng quan hỏng bị bỏ, tệp sai khuôn trả null", () => {
    const ra = docDuLieuDanhGia({
      capNhat: null,
      banGhi: [bg({}), { id: "x" }, { ...bg({}), coSo: "trang-an", vung: undefined }],
      tongQuan: { "ninh-binh/trang-an": { google: { diem: 4.7, soDanhGia: 10 }, tripadvisor: { diem: 9 } } },
      lanChay: [],
    });
    expect(ra?.banGhi).toHaveLength(1);
    expect(ra?.tongQuan["ninh-binh/trang-an"]).toEqual({ google: { diem: 4.7, soDanhGia: 10 } });
    expect(docDuLieuDanhGia({ banGhi: "x" })).toBeNull();
  });
});

describe("script lấy đánh giá", () => {
  const muc = { vung: "ninh-binh", diem: "trang-an", google: "ChIJabc", tripadvisor: "https://www.tripadvisor.com/Attraction_Review-g1-d2484803-Reviews-x.html" };

  it("ngày bắt đầu: lượt đầu lùi 30 ngày; sau đó từ lời mới nhất nhưng không lùi quá 2 ngày", () => {
    const bay = new Date("2026-11-29T00:00:00.000Z");
    expect(cao.ngayBatDau([], "ninh-binh", "trang-an", "google", bay)).toBe("2026-10-30");
    const cu = [
      { vung: "ninh-binh", diem: "trang-an", nguon: "google", ngay: "2026-11-28T10:00:00.000Z" },
      { vung: "hue", diem: "dai-noi", nguon: "google", ngay: "2026-11-02T10:00:00.000Z" },
    ];
    expect(cao.ngayBatDau(cu, "ninh-binh", "trang-an", "google", bay)).toBe("2026-11-28");
    // Điểm vắng lời không kéo cả lượt về đầu tháng (trả tiền cho lời đã có).
    expect(cao.ngayBatDau(cu, "hue", "dai-noi", "google", bay)).toBe("2026-11-27");
    // Điểm chưa có lời nào nhưng nguồn đã có dữ liệu: cũng chỉ lùi 2 ngày.
    expect(cao.ngayBatDau(cu, "da-lat", "ga-da-lat", "google", bay)).toBe("2026-11-27");
    // Nguồn chưa có lời nào: lượt đầu lùi 30 ngày.
    expect(cao.ngayBatDau(cu, "ninh-binh", "trang-an", "tripadvisor", bay)).toBe("2026-10-30");
    expect(cao.ngaySomNhat(["2026-11-28", "2026-11-27"])).toBe("2026-11-27");
  });

  it("chuẩn hoá Google, không giữ tên người viết", () => {
    const r = cao.chuanHoaGoogle(
      { reviewId: "r1", publishedAtDate: "2026-11-20T00:00:00Z", stars: 4, text: " Đẹp ", originalLanguage: "vi", reviewUrl: "https://g.co/r1", name: "Nguyễn A" },
      muc,
    );
    expect(r).toEqual({ id: "google:r1", nguon: "google", vung: "ninh-binh", diem: "trang-an", sao: 4, ngay: "2026-11-20T00:00:00.000Z", ngonNgu: "vi", noiDung: "Đẹp", lienKet: "https://g.co/r1" });
    expect(JSON.stringify(r)).not.toContain("Nguyễn");
    expect(cao.chuanHoaGoogle({ reviewId: "", publishedAtDate: "x" }, muc)).toBeNull();
  });

  it("chuẩn hoá Tripadvisor ghép tiêu đề và thân, chặn liên kết không https", () => {
    const r = cao.chuanHoaTripadvisor({ id: 9, publishedDate: "2026-11-21", rating: 5, title: "Wow", text: "Great", lang: "en", url: "http://x" }, muc);
    expect(r?.noiDung).toBe("Wow. Great");
    expect(r?.lienKet).toBeNull();
  });

  it("tách kết quả về điểm theo mã nơi chốn", () => {
    const ds = [muc, { vung: "hue", diem: "thien-mu", google: "ChIJxyz", tripadvisor: "https://www.tripadvisor.com/Attraction_Review-g2-d451126-Reviews-y.html" }];
    expect(cao.diemCuaKetQua({ placeId: "ChIJxyz" }, "google", ds)?.diem).toBe("thien-mu");
    expect(cao.diemCuaKetQua({ placeInfo: { id: "2484803" } }, "tripadvisor", ds)?.diem).toBe("trang-an");
    expect(cao.diemCuaKetQua({ placeId: "khac" }, "google", ds)).toBeNull();
  });

  it("tổng quan nơi chốn lấy điểm và số đánh giá hợp lệ", () => {
    expect(cao.tongQuanTuKetQua({ totalScore: 4.66, reviewsCount: 14173, url: "https://www.google.com/maps/x" }, "google")).toEqual({ diem: 4.7, soDanhGia: 14173, lienKet: "https://www.google.com/maps/x" });
    expect(cao.tongQuanTuKetQua({ placeInfo: { rating: 4.5, numberOfReviews: 100 } }, "tripadvisor")).toEqual({ diem: 4.5, soDanhGia: 100 });
    expect(cao.tongQuanTuKetQua({ totalScore: 0, reviewsCount: 0 }, "google")).toBeNull();
  });

  it("một lượt mỗi nguồn gộp mọi điểm", () => {
    expect(cao.dauVaoGoogle([muc, { ...muc, google: "ChIJ2" }], "2026-11-01", 20)).toMatchObject({ placeIds: ["ChIJabc", "ChIJ2"], maxReviews: 20, personalData: false });
    expect(cao.dauVaoTripadvisor([muc], "2026-11-01", 20)).toMatchObject({ startUrls: [{ url: muc.tripadvisor }], scrapeReviewerInfo: false });
  });

  it("chặn chi tiền: không đọc được số đã dùng hoặc chạm giới hạn thì dừng", () => {
    expect(cao.duocCao({ data: { current: { monthlyUsageUsd: 1.2 } } }, 4).duoc).toBe(true);
    expect(cao.duocCao({ data: { current: { monthlyUsageUsd: 4 } } }, 4).duoc).toBe(false);
    expect(cao.duocCao({}, 4).duoc).toBe(false);
  });

  it("gộp bỏ trùng theo mã, giữ phân loại cũ", () => {
    const cu = [{ id: "a", ngay: "2026-11-01T00:00:00Z", camXuc: "tich-cuc" }];
    const { tatCa, themMoi } = cao.gop(cu, [{ id: "a", ngay: "2026-11-01T00:00:00Z" }, { id: "b", ngay: "2026-11-02T00:00:00Z" }, null]);
    expect(themMoi.map((x: { id: string }) => x.id)).toEqual(["b"]);
    expect(tatCa.find((x: { id: string }) => x.id === "a")).toMatchObject({ camXuc: "tich-cuc" });
  });

  it("đọc kết quả phân loại: chỉ nhận mã trong lô, chủ đề hợp lệ, có bản dịch hai thứ tiếng", () => {
    const ra = cao.docKetQuaPhanLoai(
      [
        { id: "a", camXuc: "tich-cuc", chuDe: [{ k: "canh-quan", tot: true }, { k: "la", tot: true }, { k: "canh-quan", tot: false }], banDich: "Đẹp", banDichEn: "" },
        { id: "z", camXuc: "tich-cuc", chuDe: [] },
        { id: "b", camXuc: "vui", chuDe: [] },
      ],
      new Set(["a", "b"]),
      cauHinhChuDe,
    );
    expect([...ra.keys()]).toEqual(["a"]);
    expect(ra.get("a")).toEqual({ camXuc: "tich-cuc", chuDe: [{ k: "canh-quan", tot: true }], banDich: "Đẹp" });
  });

  it("lời nhắc nói về du lịch Việt Nam, đòi bản dịch Anh", () => {
    const loi = cao.loiNhacPhanLoai([{ id: "a", sao: 5, ngonNgu: "fr", noiDung: "Magnifique" }], cauHinhChuDe);
    expect(loi).toContain("các điểm du lịch ở Việt Nam");
    expect(loi).toContain("banDichEn");
  });
});

describe("đánh giá ngoài: những lỗi đã thấy trên ảnh chụp 29/11", () => {
  it("bỏ thẻ <br> trong lời", () => {
    expect(rutGon("đẹp<br>1190 cô trèo thuyền")).toBe("đẹp 1190 cô trèo thuyền");
  });
  it("câu tổng không khen và chê cùng một chủ đề; chê phải nhắc từ hai lần", () => {
    const ds = [
      bg({ chuDe: [{ k: "canh-quan", tot: true }] }),
      bg({ chuDe: [{ k: "canh-quan", tot: true }, { k: "canh-quan", tot: false }] }),
      bg({ chuDe: [{ k: "gia", tot: false }] }),
    ];
    expect(cauTong(ds)?.vi).toBe("Khách khen cảnh nhiều nhất.");
  });
  it("bằng chứng cho lời chê không lấy lời khen 5 sao", () => {
    const ds = [bg({ sao: 5, camXuc: "tich-cuc", chuDe: [{ k: "di-lai", tot: false }] })];
    expect(loiChoChuDe(ds, "di-lai", false)).toBeNull();
  });
});
