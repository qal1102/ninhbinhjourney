import { describe, expect, it } from "vitest";
import { bonSoCuoi, dinhDangHan, dinhDangSoThe, hanConDung, hopLeLuhn, kiemThe, loaiThe, THE_THU } from "@/domain/the-thu";

const BAY_GIO = new Date("2026-11-29T05:00:00Z");

describe("thẻ thử (VN-06)", () => {
  it("Luhn nhận thẻ thử của các hãng, chặn số sai một chữ", () => {
    for (const so of [THE_THU, "5555 5555 5555 4444", "3782 822463 10005", "3530 1113 3330 0000"]) {
      expect(hopLeLuhn(so), so).toBe(true);
    }
    expect(hopLeLuhn("4242 4242 4242 4241")).toBe(false);
    expect(hopLeLuhn("4242")).toBe(false);
    expect(hopLeLuhn("")).toBe(false);
  });

  it("nhận ra hãng thẻ", () => {
    expect(loaiThe(THE_THU)).toBe("visa");
    expect(loaiThe("5555555555554444")).toBe("mastercard");
    expect(loaiThe("2221000000000009")).toBe("mastercard");
    expect(loaiThe("378282246310005")).toBe("amex");
    expect(loaiThe("3530111333300000")).toBe("jcb");
    expect(loaiThe("6011000000000004")).toBe("khac");
  });

  it("định dạng số thẻ và hạn khi gõ", () => {
    expect(dinhDangSoThe("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(dinhDangSoThe("378282246310005")).toBe("3782 822463 10005");
    expect(dinhDangSoThe("42a4-2")).toBe("4242");
    expect(dinhDangHan("1228")).toBe("12/28");
    expect(dinhDangHan("1")).toBe("1");
  });

  it("hạn dùng được tới hết tháng ghi trên thẻ", () => {
    expect(hanConDung("11/26", BAY_GIO)).toBe(true);
    expect(hanConDung("10/26", BAY_GIO)).toBe(false);
    expect(hanConDung("13/30", BAY_GIO)).toBe(false);
    expect(hanConDung("1230", BAY_GIO)).toBe(false);
  });

  it("kiểm cả bốn ô, Amex cần CVC 4 số", () => {
    expect(kiemThe({ so: THE_THU, han: "12/30", cvc: "123", ten: "TEST CARD" }, BAY_GIO)).toEqual([]);
    expect(kiemThe({ so: "1234", han: "01/20", cvc: "1", ten: "" }, BAY_GIO)).toEqual(["so", "han", "cvc", "ten"]);
    expect(kiemThe({ so: "378282246310005", han: "12/30", cvc: "123", ten: "A B" }, BAY_GIO)).toEqual(["cvc"]);
    expect(bonSoCuoi(THE_THU)).toBe("4242");
  });
});
