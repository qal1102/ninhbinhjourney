"use client";

import { useState } from "react";
import { bonSoCuoi, chiSo, dinhDangHan, dinhDangSoThe, kiemThe, loaiThe, TEN_LOAI_THE, THE_THU, type LoiThe } from "@/domain/the-thu";
import type { NgonNgu } from "@/lib/ngon-ngu";

/**
 * VN-06: trả bằng thẻ quốc tế, **giả lập**. Số thẻ chỉ nằm trong ô nhập của
 * trình duyệt này: kiểm Luhn tại chỗ, không lưu, không gửi đi. Đúng thì gọi
 * cùng lệnh xác nhận mà trang quét QR gọi (chỉ gửi phiếu), nên vé, đơn trong
 * ERP và hồ sơ khách đi đúng luồng QR giả lập.
 */

export type KetQuaTraThe = { bonSo: string; loai: string; payload: unknown };

const CHU: Record<LoiThe, { vi: string; en: string }> = {
  so: { vi: "Số thẻ chưa đúng. Mời bạn soát lại, hoặc bấm dùng thẻ thử.", en: "That card number is not valid. Check it, or use the test card." },
  han: { vi: "Hạn thẻ ghi dạng tháng/năm, ví dụ 12/28, và chưa qua.", en: "Enter the expiry as MM/YY, for example 12/28, not in the past." },
  cvc: { vi: "Mã CVC là 3 số ở mặt sau (Amex 4 số ở mặt trước).", en: "CVC is the 3 digits on the back (4 on the front for Amex)." },
  ten: { vi: "Mời bạn ghi tên in trên thẻ.", en: "Please enter the name on the card." },
};

export function TheQuocTe({
  payUrl,
  soTien,
  lang,
  conGiay,
  onDaTra,
  onDoiCach,
}: {
  payUrl: string;
  soTien: number;
  lang: NgonNgu;
  conGiay: number;
  onDaTra: (kq: KetQuaTraThe) => void;
  onDoiCach: () => void;
}) {
  const t = (vi: string, en: string) => (lang === "en" ? en : vi);
  const [so, setSo] = useState("");
  const [han, setHan] = useState("");
  const [cvc, setCvc] = useState("");
  const [ten, setTen] = useState("");
  const [loi, setLoi] = useState<LoiThe[]>([]);
  const [dangTra, setDangTra] = useState(false);
  const [baoLoi, setBaoLoi] = useState("");
  const loai = loaiThe(so);

  function dungTheThu() {
    setSo(THE_THU);
    setHan("12/30");
    setCvc("123");
    setTen(lang === "en" ? "TEST CARD" : "NGUYEN VAN A");
    setLoi([]);
  }

  async function tra(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dangTra) return;
    const sai = kiemThe({ so, han, cvc, ten }, new Date());
    setLoi(sai);
    setBaoLoi("");
    if (sai.length) return;
    setDangTra(true);
    try {
      // Chỉ gửi phiếu trong đường dẫn thanh toán; số thẻ ở lại trong trình duyệt.
      const phieu = new URL(payUrl, window.location.origin).pathname.split("/").pop() ?? "";
      const res = await fetch("/api/customer-booking-qr-payments/xac-nhan", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phieu: decodeURIComponent(phieu) }),
      });
      const payload = (await res.json().catch(() => null)) as { accepted?: boolean; error?: { message?: string } } | null;
      if (!res.ok || !payload?.accepted) throw new Error(payload?.error?.message || t("Chưa trả được lúc này, mời bạn thử lại.", "Payment did not go through. Please try again."));
      onDaTra({ bonSo: bonSoCuoi(so), loai: TEN_LOAI_THE[loai], payload });
      setSo("");
      setCvc("");
    } catch (error) {
      setBaoLoi(error instanceof Error ? error.message : t("Chưa trả được lúc này, mời bạn thử lại.", "Payment did not go through. Please try again."));
    } finally {
      setDangTra(false);
    }
  }

  const o = "min-h-11 w-full rounded-xl border bg-white px-3 text-base font-medium tabular-nums text-[#1d2b25] outline-none focus-visible:ring-2 focus-visible:ring-[#356957]";
  const vien = (k: LoiThe) => (loi.includes(k) ? "border-[#b4432a]" : "border-[#cbd7d1]");
  const moTaLoi = (k: LoiThe) => (loi.includes(k) ? `loi-the-${k}` : undefined);

  return (
    <form onSubmit={tra} noValidate data-testid="the-quoc-te" className="mt-7 rounded-2xl bg-[#f4f0e7] p-5 text-[#27362f]">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#356957]">{t("Thẻ quốc tế · thanh toán thử", "International card · test payment")}</p>
        <p className="text-xs font-bold text-[#59654b]">{TEN_LOAI_THE[loai]}</p>
      </div>
      <p className="font-display mt-2 text-3xl text-[#183f34]">{soTien.toLocaleString("vi-VN")} đ</p>
      <p className="mt-2 rounded-xl bg-[#fff7e3] px-3 py-2 text-xs leading-5 text-[#6d4c12]">
        {t(
          "Bản trình diễn: không có tiền nào bị trừ, số thẻ không lưu và không gửi đi đâu. Mời bạn dùng thẻ thử, đừng nhập thẻ thật.",
          "Demo only: nothing is charged, and the card number is never stored or sent anywhere. Please use the test card, not a real one.",
        )}{" "}
        <button type="button" onClick={dungTheThu} className="font-extrabold text-[#183f34] underline underline-offset-2">
          {t("Dùng thẻ thử", "Use the test card")}
        </button>
      </p>

      <label className="mt-4 grid gap-1 text-xs font-bold text-[#5f6f66]">
        {t("Số thẻ", "Card number")}
        <input
          value={so}
          onChange={(e) => setSo(dinhDangSoThe(e.target.value))}
          inputMode="numeric"
          autoComplete="off"
          placeholder="4242 4242 4242 4242"
          aria-invalid={loi.includes("so") || undefined}
          aria-describedby={moTaLoi("so")}
          className={`${o} ${vien("so")}`}
        />
      </label>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="grid gap-1 text-xs font-bold text-[#5f6f66]">
          {t("Hạn (tháng/năm)", "Expiry (MM/YY)")}
          <input
            value={han}
            onChange={(e) => setHan(dinhDangHan(e.target.value))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="12/28"
            aria-invalid={loi.includes("han") || undefined}
            aria-describedby={moTaLoi("han")}
            className={`${o} ${vien("han")}`}
          />
        </label>
        <label className="grid gap-1 text-xs font-bold text-[#5f6f66]">
          CVC
          <input
            value={cvc}
            onChange={(e) => setCvc(chiSo(e.target.value).slice(0, 4))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="123"
            aria-invalid={loi.includes("cvc") || undefined}
            aria-describedby={moTaLoi("cvc")}
            className={`${o} ${vien("cvc")}`}
          />
        </label>
      </div>
      <label className="mt-3 grid gap-1 text-xs font-bold text-[#5f6f66]">
        {t("Tên in trên thẻ", "Name on card")}
        <input
          value={ten}
          onChange={(e) => setTen(e.target.value.toUpperCase())}
          autoComplete="off"
          aria-invalid={loi.includes("ten") || undefined}
          aria-describedby={moTaLoi("ten")}
          className={`${o} ${vien("ten")}`}
        />
      </label>

      {loi.length ? (
        <ul className="mt-3 grid gap-1 text-sm text-[#9b2c1f]" role="alert">
          {loi.map((k) => (
            <li key={k} id={`loi-the-${k}`}>{CHU[k][lang === "en" ? "en" : "vi"]}</li>
          ))}
        </ul>
      ) : null}
      {baoLoi ? <p role="alert" className="mt-3 text-sm text-[#9b2c1f]">{baoLoi}</p> : null}

      <button
        type="submit"
        disabled={dangTra || conGiay <= 0}
        className="mt-4 min-h-12 w-full rounded-full bg-[#183f34] px-6 font-extrabold text-white disabled:opacity-50"
      >
        {dangTra
          ? t("Đang trả…", "Paying…")
          : conGiay <= 0
            ? t("Giữ chỗ đã hết hạn", "Hold has expired")
            : t(`Trả ${soTien.toLocaleString("vi-VN")} đ`, `Pay ${soTien.toLocaleString("vi-VN")} VND`)}
      </button>
      <button type="button" onClick={onDoiCach} className="mx-auto mt-3 block min-h-11 text-sm font-bold text-[#59654b] underline underline-offset-4">
        {t("Đổi cách trả tiền", "Change how to pay")}
      </button>
    </form>
  );
}
