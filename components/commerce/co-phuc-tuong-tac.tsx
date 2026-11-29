"use client";

import { useRef, useState } from "react";
import { chuanHoaMaCoPhuc, soatDonDangKy } from "@/domain/co-phuc";
import type { NgonNgu } from "@/lib/ngon-ngu";

/**
 * Hai việc trên trang `/co-phuc`: khách kiểm mã tiệm đưa, tiệm gửi đơn tham
 * gia. Đơn gửi qua `/api/co-phuc`; giám đốc duyệt ở `/erp/co-phuc`.
 */
export function CoPhucTuongTac({ lang }: { lang: NgonNgu }) {
  const en = lang === "en";
  const t = (vi: string, e: string) => (en ? e : vi);

  const [ma, setMa] = useState("");
  const [traMa, setTraMa] = useState<{ ten: string; phanTram: number } | "khong" | "dang" | null>(null);

  const [don, setDon] = useState({ ten: "", diaChi: "", soDienThoai: "", nguoiLienHe: "" });
  const [baoDon, setBaoDon] = useState<{ ok: boolean; chu: string } | null>(null);
  const [dangGui, setDangGui] = useState(false);
  const khoa = useRef<string>("");

  async function kiemMa(e: React.FormEvent) {
    e.preventDefault();
    const chuan = chuanHoaMaCoPhuc(ma);
    if (!chuan) {
      setTraMa("khong");
      return;
    }
    setTraMa("dang");
    const r = await fetch(`/api/co-phuc?ma=${encodeURIComponent(chuan)}`, { cache: "no-store" }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { found?: boolean; ten?: string; phan_tram?: number } | null;
    setTraMa(j?.found && j.ten ? { ten: j.ten, phanTram: Number(j.phan_tram ?? 0) } : "khong");
  }

  async function gui(e: React.FormEvent) {
    e.preventDefault();
    if (dangGui) return;
    const loi = soatDonDangKy(don);
    if (loi) {
      setBaoDon({ ok: false, chu: loi });
      return;
    }
    if (!khoa.current) khoa.current = crypto.randomUUID();
    setDangGui(true);
    setBaoDon(null);
    try {
      const r = await fetch("/api/co-phuc", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ten: don.ten, dia_chi: don.diaChi, so_dien_thoai: don.soDienThoai, nguoi_lien_he: don.nguoiLienHe, request_key: khoa.current }),
      });
      const j = (await r.json().catch(() => null)) as { accepted?: boolean; error?: string; trang_thai?: string } | null;
      if (!r.ok || !j?.accepted) throw new Error(j?.error || t("Chưa gửi được lúc này, mời thử lại.", "Could not send right now. Please try again."));
      setBaoDon({
        ok: true,
        chu:
          j.trang_thai === "da-duyet"
            ? t("Tiệm của bạn đã có trong chương trình rồi ạ. Mã nằm trong thẻ ban quản lý đã gửi.", "Your shop is already in the programme. The code is on the card the management sent you.")
            : t("Đã nhận đơn. Ban quản lý gọi lại số điện thoại bạn để trong vài ngày làm việc, duyệt xong sẽ cấp mã cho tiệm.", "Application received. The management will call you back within a few working days and give your shop a code once approved."),
      });
    } catch (error) {
      setBaoDon({ ok: false, chu: error instanceof Error ? error.message : t("Chưa gửi được lúc này, mời thử lại.", "Could not send right now. Please try again.") });
    } finally {
      setDangGui(false);
    }
  }

  const o = "mt-1 min-h-12 w-full rounded-xl border border-[#c8d2cb] bg-white px-4 text-base text-[#1d2b25] outline-none focus-visible:ring-2 focus-visible:ring-[#356957]";

  return (
    <section className="bg-[#183f34] px-5 py-14 text-[#f4f0e7] sm:px-8">
      <div className="mx-auto grid max-w-5xl items-start gap-10 lg:grid-cols-2">
        <form onSubmit={kiemMa} className="rounded-3xl bg-[#f4f0e7] p-6 text-[#27362f] sm:p-8" data-kiem-ma-co-phuc>
          <h2 className="font-display text-3xl text-[#183f34]">{t("Kiểm mã tiệm đưa", "Check a shop’s code")}</h2>
          <p className="mt-2 text-sm text-[#4c5a52]">{t("Gõ mã để xem tiệm nào, giảm bao nhiêu trước khi mua vé.", "See which shop it belongs to and how much it takes off before you buy.")}</p>
          <label className="mt-5 block text-sm font-bold">
            {t("Mã cổ phục", "Outfit code")}
            <input
              value={ma}
              onChange={(e) => {
                setMa(e.target.value.toUpperCase());
                setTraMa(null);
              }}
              placeholder="CP-7K2Q9M"
              autoComplete="off"
              spellCheck={false}
              maxLength={10}
              className={`${o} uppercase tracking-wider`}
            />
          </label>
          <button type="submit" className="mt-4 min-h-12 w-full rounded-full bg-[#183f34] px-6 font-extrabold text-white" disabled={traMa === "dang"}>
            {traMa === "dang" ? t("Đang kiểm…", "Checking…") : t("Kiểm mã", "Check code")}
          </button>
          <p role="status" className="mt-4 min-h-6 text-sm">
            {traMa && traMa !== "dang"
              ? traMa === "khong"
                ? t("Mã này chưa có trong chương trình, hoặc tiệm đang tạm dừng. Bạn hỏi lại tiệm giúp nhé.", "This code is not in the programme, or the shop is paused. Please check with the shop.")
                : t(`${traMa.ten}: giảm ${traMa.phanTram}% vé Tràng An, Bái Đính.`, `${traMa.ten}: ${traMa.phanTram}% off Tràng An and Bái Đính tickets.`)
              : null}
          </p>
        </form>

        <form onSubmit={gui} className="rounded-3xl border border-white/15 p-6 sm:p-8" data-dang-ky-co-phuc noValidate>
          <h2 className="font-display text-3xl">{t("Tiệm của bạn muốn tham gia?", "Want your shop in the programme?")}</h2>
          <p className="mt-2 text-sm text-white/75">
            {t(
              "Tiệm thuê cổ phục ở Ninh Bình gửi đơn ở đây. Ban quản lý xem đơn, gọi lại, duyệt xong thì cấp mã riêng cho tiệm và in thẻ mã đặt ở quầy.",
              "Outfit rental shops in Ninh Bình apply here. The management reviews, calls you back, and once approved gives your shop its own code and a card for your counter.",
            )}
          </p>
          {(
            [
              ["ten", t("Tên tiệm", "Shop name"), "text", "organization"],
              ["diaChi", t("Địa chỉ", "Address"), "text", "street-address"],
              ["soDienThoai", t("Số điện thoại", "Phone"), "tel", "tel"],
              ["nguoiLienHe", t("Người liên hệ", "Contact person"), "text", "name"],
            ] as const
          ).map(([k, nhan, kieu, tuDien]) => (
            <label key={k} className="mt-4 block text-sm font-bold text-white/85">
              {nhan}
              <input
                type={kieu}
                value={don[k]}
                autoComplete={tuDien}
                inputMode={kieu === "tel" ? "tel" : undefined}
                onChange={(e) => setDon((d) => ({ ...d, [k]: e.target.value }))}
                className={o}
              />
            </label>
          ))}
          <button type="submit" disabled={dangGui} className="mt-6 min-h-12 w-full rounded-full bg-[#d58c35] px-6 font-extrabold text-[#151a17] disabled:opacity-60">
            {dangGui ? t("Đang gửi…", "Sending…") : t("Gửi đơn tham gia", "Send application")}
          </button>
          {baoDon ? (
            <p role={baoDon.ok ? "status" : "alert"} className={`mt-4 rounded-xl px-4 py-3 text-sm ${baoDon.ok ? "bg-[#dceadd] text-[#183f34]" : "bg-[#fbe6df] text-[#8a3a12]"}`} data-bao-dang-ky>
              {baoDon.chu}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
