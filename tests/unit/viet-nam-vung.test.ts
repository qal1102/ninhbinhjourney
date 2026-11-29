import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CAC_VUNG, layVung, trongMua } from "@/content/viet-nam";
import type { Nguon } from "@/content/viet-nam";

const THU_TU = ["ha-giang", "ha-noi", "ha-long", "ninh-binh", "hue", "hoi-an-da-nang", "da-lat", "tp-hcm", "phu-quoc"];

// Khung bao Việt Nam đất liền và đảo gần bờ (chưa tính Hoàng Sa, Trường Sa).
function trongVietNam([vi, kinh]: readonly [number, number]) {
  return vi >= 8.3 && vi <= 23.5 && kinh >= 102.1 && kinh <= 109.6;
}

function coNguon(ds: readonly Nguon[]) {
  return ds.length > 0 && ds.every((n) => n.url.startsWith("https://") && n.ten.length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(n.ngayTra));
}

function doSang(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function tuongPhan(a: string, b: string) {
  const [x, y] = [doSang(a), doSang(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

function anhCo(src: string) {
  return fs.existsSync(path.join(process.cwd(), "public", src));
}

describe("chín vùng Việt Nam", () => {
  it("đúng chín slug, không trùng, theo thứ tự Bắc → Nam", () => {
    expect(CAC_VUNG.map((v) => v.slug)).toEqual(THU_TU);
    for (let i = 1; i < CAC_VUNG.length; i++) {
      // Hà Nội, Hạ Long, Ninh Bình gần cùng vĩ độ: cho lệch tới 1 độ.
      expect(CAC_VUNG[i].toaDo[0]).toBeLessThan(CAC_VUNG[i - 1].toaDo[0] + 1);
    }
  });

  it("mọi toạ độ nằm trong Việt Nam", () => {
    for (const v of CAC_VUNG) {
      expect(trongVietNam(v.toaDo), v.slug).toBe(true);
      for (const d of v.diemHot) expect(trongVietNam(d.toaDo), `${v.slug}/${d.slug}`).toBe(true);
    }
  });

  it("câu chuyện, điểm hot, mùa và lượng khách đều có nguồn https", () => {
    for (const v of CAC_VUNG) {
      expect(coNguon(v.nguon), v.slug).toBe(true);
      expect(v.diemHot.length, v.slug).toBeGreaterThanOrEqual(3);
      expect(v.diemHot.length, v.slug).toBeLessThanOrEqual(5);
      for (const d of v.diemHot) expect(coNguon(d.nguon), `${v.slug}/${d.slug}`).toBe(true);
      expect(v.mua.length, v.slug).toBeGreaterThan(0);
      for (const m of v.mua) {
        expect(coNguon(m.nguon), `${v.slug}/${m.ten.vi}`).toBe(true);
        expect(m.tuThang).toBeGreaterThanOrEqual(1);
        expect(m.denThang).toBeLessThanOrEqual(12);
      }
      for (const l of v.luongKhach ?? []) {
        expect(coNguon([l.nguon]), `${v.slug}/luongKhach`).toBe(true);
        expect(l.so).toBeGreaterThan(0);
      }
    }
  });

  it("slug điểm hot không trùng trong một vùng", () => {
    for (const v of CAC_VUNG) {
      const slugs = v.diemHot.map((d) => d.slug);
      expect(new Set(slugs).size, v.slug).toBe(slugs.length);
    }
  });

  it("mọi ảnh có trong public/", () => {
    for (const v of CAC_VUNG) {
      expect(anhCo(v.anhChinh.src), v.anhChinh.src).toBe(true);
      for (const d of v.diemHot) if (d.anh) expect(anhCo(d.anh), d.anh).toBe(true);
    }
  });

  it("chỉ Ninh Bình vận hành và trỏ về /ninh-binh; vùng khác trỏ /vung/<slug>", () => {
    for (const v of CAC_VUNG) {
      if (v.slug === "ninh-binh") {
        expect(v.trangThai).toBe("van-hanh");
        expect(v.lienKet).toBe("/ninh-binh");
      } else {
        expect(v.trangThai).toBe("noi-dung");
        expect(v.lienKet).toBe(`/vung/${v.slug}`);
      }
    }
  });

  it("màu chữ trên nền đạt tương phản AA", () => {
    for (const v of CAC_VUNG) {
      expect(tuongPhan(v.banSac.mau.chu, v.banSac.mau.nen), v.slug).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("câu dẫn chương không quá 12 chữ", () => {
    for (const v of CAC_VUNG) {
      expect(v.banSac.chuDan.vi.split(/\s+/).length, v.slug).toBeLessThanOrEqual(12);
    }
  });

  it("layVung và trongMua", () => {
    expect(layVung("hue")?.ten.vi).toBe("Huế");
    expect(layVung("khong-co")).toBeUndefined();
    expect(trongMua(10, 9, 11)).toBe(true);
    expect(trongMua(1, 12, 3)).toBe(true);
    expect(trongMua(6, 12, 3)).toBe(false);
  });
});

describe("ghi công ảnh", () => {
  it("ảnh nào trong public/images/viet-nam cũng có tác giả và giấy phép", async () => {
    const { GHI_CONG_ANH } = await import("@/content/viet-nam/ghi-cong-anh");
    for (const v of CAC_VUNG) {
      for (const src of [v.anhChinh.src, ...v.diemHot.map((d) => d.anh ?? "")]) {
        if (!src.startsWith("/images/viet-nam/")) continue;
        expect(GHI_CONG_ANH[src], src).toBeDefined();
        expect(GHI_CONG_ANH[src].giayPhep.length, src).toBeGreaterThan(0);
      }
    }
  });
});
