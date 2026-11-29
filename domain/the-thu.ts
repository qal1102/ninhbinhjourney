/**
 * VN-06: thẻ quốc tế **giả lập**. Chỉ kiểm hình thức ngay trên trình duyệt:
 * số thẻ qua thuật toán Luhn, hạn chưa qua, mã CVC đủ số. Không lưu, không gửi
 * số thẻ đi đâu; máy chủ chỉ nhận lệnh "đã trả" giống lúc quét mã QR.
 * Đây là bản trình diễn: không có cổng thanh toán thật và sẽ không thêm.
 */

export type LoaiThe = "visa" | "mastercard" | "amex" | "jcb" | "khac";

export const TEN_LOAI_THE: Record<LoaiThe, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  jcb: "JCB",
  khac: "Thẻ",
};

/** Thẻ thử công khai của các hãng (dùng trong môi trường thử của cổng thanh toán). */
export const THE_THU = "4242 4242 4242 4242";

export function chiSo(chu: string) {
  return chu.replace(/\D/g, "");
}

export function hopLeLuhn(so: string): boolean {
  const d = chiSo(so);
  if (d.length < 12 || d.length > 19) return false;
  let tong = 0;
  for (let i = 0; i < d.length; i += 1) {
    let n = d.charCodeAt(d.length - 1 - i) - 48;
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    tong += n;
  }
  return tong % 10 === 0;
}

export function loaiThe(so: string): LoaiThe {
  const d = chiSo(so);
  if (/^4/.test(d)) return "visa";
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d)) return "mastercard";
  if (/^3[47]/.test(d)) return "amex";
  if (/^35(2[89]|[3-8]\d)/.test(d)) return "jcb";
  return "khac";
}

/** "4242424242424242" → "4242 4242 4242 4242"; Amex nhóm 4-6-5. */
export function dinhDangSoThe(chu: string): string {
  const d = chiSo(chu).slice(0, 19);
  if (loaiThe(d) === "amex") {
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(" ");
  }
  return d.replace(/(.{4})(?=.)/g, "$1 ");
}

/** "1228" hay "12/28" → "12/28". */
export function dinhDangHan(chu: string): string {
  const d = chiSo(chu).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** Hạn dùng tới hết tháng ghi trên thẻ. */
export function hanConDung(chu: string, bayGio: Date): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(chu.trim());
  if (!m) return false;
  const thang = Number(m[1]);
  const nam = 2000 + Number(m[2]);
  if (thang < 1 || thang > 12) return false;
  const cuoiThang = Date.UTC(nam, thang, 1);
  return cuoiThang > bayGio.getTime();
}

export type LoiThe = "so" | "han" | "cvc" | "ten";

export function kiemThe(
  the: { so: string; han: string; cvc: string; ten: string },
  bayGio: Date,
): LoiThe[] {
  const loi: LoiThe[] = [];
  if (!hopLeLuhn(the.so)) loi.push("so");
  if (!hanConDung(the.han, bayGio)) loi.push("han");
  const canCvc = loaiThe(the.so) === "amex" ? 4 : 3;
  if (chiSo(the.cvc).length !== canCvc) loi.push("cvc");
  if (the.ten.trim().length < 2) loi.push("ten");
  return loi;
}

/** Bốn số cuối để hiện lại sau khi trả; không giữ gì hơn. */
export function bonSoCuoi(so: string) {
  return chiSo(so).slice(-4);
}
