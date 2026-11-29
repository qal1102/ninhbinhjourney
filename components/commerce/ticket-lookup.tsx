"use client";

import { KetQuaSo } from "@/components/commerce/mo-ho-so";
import type { KetQuaTraBangSo } from "@/domain/khach-than-thiet";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CONTACT } from "@/content/contact";
import { DESTINATIONS } from "@/content/destinations";
import { PACKAGES } from "@/content/packages";
import { goiHienThi } from "@/content/packages-en";
import { LuuAnhVe } from "@/components/commerce/luu-anh-ve";
import { VeLapLanh } from "@/components/commerce/ve-lap-lanh";
import { ChuyenCuaBan } from "@/components/commerce/chuyen-cua-ban";
import { MaCaNgay } from "@/components/commerce/ma-ca-ngay";
import { batNgoaiTuyen, docVeTrenMay, luuVeTrenMay } from "@/lib/ve-luu-may";
import type { CustomerTicketLookupTicket } from "@/domain/customer-booking";

type LookupResponse =
  | {
      accepted: true;
      found: true;
      order: {
        code: string;
        product_id: string;
        visit_date: string;
        party_size: number;
        adults: number | null;
        children: number | null;
        total_vnd: number;
        currency: string;
      };
      payment: {
        mode: "simulation" | "pay-on-site" | null;
        status: "succeeded" | "pending" | null;
        amount_due_vnd: number;
      };
      tickets: CustomerTicketLookupTicket[];
    }
  | { accepted: true; found: false; throttled: boolean; message: string }
  | { accepted: false; error?: { code?: string; message?: string } };

/*
 * Câu khách đọc do TRANG NÀY viết, không lấy nguyên văn của máy chủ.
 *
 * Đo ngày 10/09/2026 trên máy cục bộ, gõ một mã đúng khuôn rồi bấm "Mở vé của
 * tôi", khách nhận đúng hai câu này:
 *   "Kho liên hệ chưa có khóa mã hóa và khóa băm hợp lệ."
 *   "Chỉ nhận yêu cầu tra cứu first-party từ cùng origin."
 * Cả hai là chữ viết cho người trực máy chủ đọc. Khách mất vé đang đứng ở
 * cổng thì đọc xong chẳng biết làm gì tiếp, mà trang cũng không chỉ cho họ
 * một đường nào.
 *
 * Chặn từng câu một là chạy theo đuôi: mỗi lần kho dữ liệu thêm một thông báo
 * mới là một câu nữa lọt ra. Nên đổi hẳn luật: máy chủ chọn MÃ LỖI, trang chọn
 * CÂU CHỮ. Thêm mã mới ở máy chủ mà quên khai vào đây thì khách rơi về câu
 * chung bên dưới — vẫn tử tế, vẫn có số điện thoại để gọi.
 */
const LOOKUP_ERROR_MESSAGE: Record<string, { vi: string; en: string }> = {
  CUSTOMER_LOOKUP_CODE_MALFORMED: {
    vi: "Mã đặt chỗ có dạng NBJ- và mười hai ký tự. Mời bạn xem lại.",
    en: "A booking code looks like NBJ- followed by twelve characters. Please check it.",
  },
  CUSTOMER_LOOKUP_INPUT_INVALID: {
    vi: "Chưa đọc được mã hay số bạn vừa gõ. Mời bạn gõ lại mã vé (NBJ-… hoặc WEB-…) hoặc số điện thoại đã dùng lúc đặt.",
    en: "We could not read that. Please type your ticket code (NBJ-… or WEB-…) or the phone number you booked with.",
  },
};

const LOOKUP_FALLBACK_MESSAGE = {
  vi: `Lúc này chưa mở được vé. Mời bạn thử lại sau ít phút, hoặc gọi ${CONTACT.phoneLabel} để chúng tôi mở vé giúp.`,
  en: `We cannot open your ticket right now. Please try again in a few minutes, or call us on ${CONTACT.phoneLabel} and we will open it for you.`,
};

const LOOKUP_NETWORK_MESSAGE = {
  vi: `Đường truyền đang trục trặc. Mời bạn thử lại sau ít phút, hoặc gọi ${CONTACT.phoneLabel} để chúng tôi mở vé giúp.`,
  en: `The connection is having trouble. Please try again in a few minutes, or call ${CONTACT.phoneLabel} and we will open your ticket.`,
};

const GUEST_GROUP_LABEL: Record<CustomerTicketLookupTicket["guestGroup"], { vi: string; en: string }> = {
  adult: { vi: "Từ 1m3 trở lên", en: "1.3 m and taller" },
  child: { vi: "Trẻ 1m–1m3", en: "Child 1–1.3 m" },
  group: { vi: "Cả đoàn", en: "Whole group" },
};

function siteName(siteId: string, lang: "vi" | "en") {
  return DESTINATIONS.find((item) => item.id === siteId)?.name[lang] ?? (lang === "en" ? "Site" : "Điểm tham quan");
}

function productName(productId: string, lang: "vi" | "en") {
  const goi = PACKAGES.find((item) => item.id === productId);
  return goi ? goiHienThi(goi, lang).name : lang === "en" ? "Package" : "Gói dịch vụ";
}

export function TicketLookup({ lang = "vi", children }: { lang?: "vi" | "en"; children?: React.ReactNode }) {
  const t = (vi: string, en: string) => (lang === "en" ? en : vi);
  // 13/10 (chủ dự án): một ô, gõ mã vé HOẶC số điện thoại, không bắt cả hai.
  const [timKiem, setTimKiem] = useState("");
  const [theoSo, setTheoSo] = useState<{ ketQua: Extract<KetQuaTraBangSo, { found: true }>; so: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Extract<LookupResponse, { found: true }> | null>(null);
  // H3: vé lưu trên máy, mở được khi mất sóng.
  const [banLuu, setBanLuu] = useState<ReturnType<typeof docVeTrenMay>>(null);
  const [dangXemBanLuu, setDangXemBanLuu] = useState(false);
  useEffect(() => {
    batNgoaiTuyen();
    const khung = window.requestAnimationFrame(() => {
      const da = docVeTrenMay();
      setBanLuu(da);
      if (da && !navigator.onLine) {
        setResult(da.ve);
        setDangXemBanLuu(true);
      }
    });
    return () => window.cancelAnimationFrame(khung);
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    await tra(timKiem);
  }

  async function tra(nhap: string) {
    setPending(true);
    setMessage("");
    setResult(null);
    setTheoSo(null);
    const go = nhap.trim();
    const gon = go.toUpperCase().replace(/\s+/g, "");
    try {
      // Số điện thoại: mọi vé của số ấy, mã che (không có tin nhắn xác nhận chủ số).
      const chiSo = go.replace(/[\s.+-]/g, "").replace(/^84/, "0");
      if (/^0\d{9,10}$/.test(chiSo)) {
        const res = await fetch("/api/khach-than-thiet", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hanh_dong: "tra-so", so_dien_thoai: chiSo }),
        });
        const data = (await res.json().catch(() => null)) as { accepted?: boolean; ketQua?: KetQuaTraBangSo; error?: { message?: string } } | null;
        if (!res.ok || !data?.accepted || !data.ketQua) {
          setMessage(data?.error?.message || t("Chưa tra được, mời bạn thử lại.", "Could not look it up. Please try again."));
          return;
        }
        if (!data.ketQua.found) {
          setMessage(t("Số này chưa có vé nào. Nếu đặt bằng số khác hay bằng email, mời bạn gõ mã vé (NBJ-… hoặc WEB-…).", "No tickets on this number. If you booked with another number or an email, type your ticket code (NBJ-… or WEB-…)."));
          return;
        }
        setTheoSo({ ketQua: data.ketQua, so: chiSo });
        return;
      }
      // Vé quầy, người trong đoàn, phiếu thu: mở ở thẻ Lượt đi & quà.
      if (/^(QUAY|TV|PT)-/.test(gon)) {
        window.location.href = `/ho-so?ma=${encodeURIComponent(gon)}${lang === "en" ? "&lang=en" : ""}`;
        return;
      }
      const response = await fetch("/api/customer-ticket-lookup", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_code: go }),
      });
      const payload = (await response.json().catch(() => null)) as LookupResponse | null;
      if (payload && payload.accepted && payload.found) {
        setResult(payload);
        setDangXemBanLuu(false);
        luuVeTrenMay(payload);
        setBanLuu(docVeTrenMay());
        return;
      }
      // Nhánh "chưa tìm ra chuyến nào" và nhánh "bạn thử hơi nhiều lần" là hai
      // câu duy nhất lấy nguyên của máy chủ. Chúng phải nằm ở đó chứ không nằm
      // đây: sai mã và sai liên hệ bắt buộc đọc GIỐNG HỆT nhau, và chỉ máy chủ
      // mới biết đủ để giữ cho hai đường ấy không lệch một chữ nào.
      if (payload && payload.accepted === true && payload.found === false) {
        setMessage(lang === "en" ? "No ticket found with that code. Check the code (NBJ-… or WEB-…), or look up by phone number." : payload.message || LOOKUP_FALLBACK_MESSAGE.vi);
        return;
      }
      const code = payload && payload.accepted === false ? payload.error?.code : undefined;
      setMessage((code && LOOKUP_ERROR_MESSAGE[code]?.[lang]) || LOOKUP_FALLBACK_MESSAGE[lang]);
    } catch {
      setMessage(LOOKUP_NETWORK_MESSAGE[lang]);
    } finally {
      setPending(false);
    }
  }

  // Mở từ đường dẫn `/tra-cuu-ve?ma=NBJ-…` (thẻ Lượt đi & quà chuyển sang): tra luôn.
  const daTuMo = useRef(false);
  useEffect(() => {
    if (daTuMo.current) return;
    daTuMo.current = true;
    const ma = new URLSearchParams(window.location.search).get("ma")?.trim();
    if (!ma || !/^(NBJ|WEB)-[A-Za-z0-9]{6,32}$/.test(ma)) return;
    const hen = window.setTimeout(() => {
      setTimKiem(ma.toUpperCase());
      void tra(ma);
    }, 0);
    return () => window.clearTimeout(hen);
  });

  const ticketsBySite = new Map<string, CustomerTicketLookupTicket[]>();
  for (const ticket of result?.tickets ?? []) {
    const bucket = ticketsBySite.get(ticket.siteId);
    if (bucket) bucket.push(ticket);
    else ticketsBySite.set(ticket.siteId, [ticket]);
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Trang này trước đây không có lấy một liên kết nào — không logo, không
          nav, không đường về. Khách vào đây mà không nhớ ra mã đặt chỗ thì hết
          đường, chỉ còn nút back của trình duyệt. Nhánh "chưa mở đặt chỗ" ngay
          bên cạnh (app/tra-cuu-ve/page.tsx) vẫn luôn có lối ra; nhánh chính
          thì không. Hai đường ra ở đây là hai việc khách thật sự làm tiếp: về
          trang chủ, hoặc đi xem gói để đặt chuyến mới. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={t("Điều hướng trang", "Page navigation")} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold">
          <Link href="/ninh-binh" className="text-[#183f34]">
            ← {t("Về trang chủ", "Home")}
          </Link>
          <Link href="/packages" className="text-[#356957]">
            {t("Xem các gói hành trình", "See the packages")}
          </Link>
        </nav>
        {children}
      </div>
      <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.22em] text-[#9a6328]">
        {t("Ninh Bình Journey · Vé của bạn", "Ninh Binh Journey · Your tickets")}
      </p>
      <h1 className="font-display mt-3 text-4xl leading-tight text-[#183f34] sm:text-5xl">
        {t("Mở lại vé đã đặt", "Open a ticket you booked")}
      </h1>
      <p className="mt-4 max-w-xl leading-7 text-[#59654b]">
        {t("Gõ mã vé hoặc số điện thoại, một trong hai là đủ. Có mã thì vé và mã QR hiện lại ngay; tới cổng, nhân viên quét thẳng trên màn hình của bạn.", "Type your ticket code or your phone number; either one is enough. With the code, your tickets and QR codes appear right away for the gate staff to scan.")}
      </p>

      {banLuu && !result ? (
        <section data-testid="ve-luu-may" className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl bg-[#183f34] p-4 text-white">
          <span className="min-w-0 flex-[999_1_14rem]">
            <span className="block text-xs font-extrabold uppercase tracking-[0.16em] text-[#e7c78d]">{t("Vé đã lưu trên máy này", "Ticket saved on this phone")}</span>
            <span className="mt-1 block font-mono font-bold tracking-[0.06em]">{banLuu.ve.order.code}</span>
            <span className="block text-xs text-white/70">{t("Mở được cả khi mất sóng, trong hang hay giữa sông.", "Opens even with no signal, in the caves or on the river.")}</span>
          </span>
          <button type="button" onClick={() => { setResult(banLuu.ve); setDangXemBanLuu(true); }} className="inline-flex min-h-11 items-center rounded-full bg-[#e7c78d] px-5 font-extrabold text-[#183f34]">
            {t("Mở vé đã lưu", "Open saved ticket")}
          </button>
        </section>
      ) : null}

      <div className="mt-6 rounded-2xl border border-[#ddb77d] bg-[#fff8eb] p-5 text-[#6c4b1f]">
        <p className="font-extrabold">{t("Quên cả mã lẫn máy đã đặt?", "Lost both the code and the phone you booked on?")}</p>
        <p className="mt-2 text-sm leading-6">
          {t("Gõ số điện thoại: bạn thấy mọi vé của số ấy, mã che bớt cho an toàn. Ra quầy hay cổng đọc số điện thoại, nhân viên tra trong hệ thống và mở vé cho bạn.", "Type your phone number to see every ticket on it, with codes partly hidden for safety. At the desk or gate, tell staff your number and they open your ticket from the system.")}
        </p>
      </div>

      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-[2rem] bg-[#183f34] p-6 text-white sm:p-8">
        <label className="grid gap-1 text-xs font-bold text-white/70">
          {t("Mã vé hoặc số điện thoại", "Ticket code or phone number")}
          <input
            required
            value={timKiem}
            onChange={(event) => setTimKiem(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            data-testid="o-tra-ve"
            placeholder={t("NBJ-A1B2C3D4E5F6 hoặc 0912 345 678", "NBJ-A1B2C3D4E5F6 or 0912 345 678")}
            className="min-h-12 rounded-xl border border-white/25 bg-white/10 px-4 text-base font-medium text-white placeholder:text-white/35"
          />
          <span className="mt-1 font-normal leading-5 text-white/55">
            {t("Mã NBJ-… hiện ngay sau khi đặt; mã WEB-… in trên từng vé. Vé mua ở quầy (QUAY-…) cũng gõ được.", "NBJ-… appears right after booking; WEB-… is printed on each ticket. Desk tickets (QUAY-…) work too.")}
          </span>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 rounded-full bg-[#e7c78d] px-6 font-extrabold text-[#183f34] transition-colors hover:bg-[#f0d6a5] disabled:opacity-50"
        >
          {pending ? t("Đang tìm chuyến của bạn…", "Finding your booking…") : t("Mở vé của tôi", "Open my tickets")}
        </button>
        {message ? (
          <p role="status" className="rounded-xl bg-white/10 p-4 text-sm leading-6 text-white/85">
            {message}
          </p>
        ) : null}
      </form>

      {theoSo ? (
        <div className="mt-8">
          <KetQuaSo ketQua={theoSo.ketQua} so={theoSo.so} lang={lang} traLai={() => setTheoSo(null)} />
        </div>
      ) : null}

      {result ? (
        <section data-testid="ticket-lookup-result" className="mt-8 rounded-[2rem] border border-[#dde1db] bg-white p-6 sm:p-8">
          {dangXemBanLuu && banLuu ? (
            <p data-testid="dang-xem-ban-luu" className="mb-5 rounded-xl bg-[#edf3ee] px-4 py-3 text-sm leading-6 text-[#274c40]">
              {t(
                `Đang xem vé lưu trên máy lúc ${new Date(banLuu.luuLuc).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })} ${new Date(banLuu.luuLuc).toLocaleDateString("vi-VN")}. Mã QR vẫn quét được; số lượt đã vào có thể đã khác.`,
                `Showing the ticket saved on this phone at ${new Date(banLuu.luuLuc).toLocaleString("en-GB")}. The QR still scans; entries used may have changed.`,
              )}
            </p>
          ) : null}
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#557568]">
            {t("Chuyến của bạn", "Your booking")}
          </p>
          <h2 className="font-display mt-2 text-3xl text-[#183f34]">
            {productName(result.order.product_id, lang)}
          </h2>
          <dl className="mt-5 grid gap-3 border-y border-[#e4e7e1] py-5 text-sm sm:grid-cols-2">
            <div className="flex justify-between gap-4 sm:block">
              <dt className="text-[#6b786f]">{t("Mã đặt chỗ", "Booking code")}</dt>
              <dd className="font-mono font-bold tracking-[0.08em] text-[#183f34] sm:mt-1">{result.order.code}</dd>
            </div>
            <div className="flex justify-between gap-4 sm:block">
              <dt className="text-[#6b786f]">{t("Ngày đi", "Date")}</dt>
              <dd className="font-bold text-[#183f34] sm:mt-1">
                {new Date(`${result.order.visit_date}T00:00:00`).toLocaleDateString(lang === "en" ? "en-GB" : "vi-VN", { dateStyle: "long" })}
              </dd>
            </div>
            <div className="flex justify-between gap-4 sm:block">
              <dt className="text-[#6b786f]">{t("Số khách", "Guests")}</dt>
              <dd className="font-bold text-[#183f34] sm:mt-1">
                {result.order.party_size} {t("khách", "guests")}
                {result.order.children ? t(` · ${result.order.children} trẻ 1m–1m3`, ` · ${result.order.children} child 1–1.3 m`) : ""}
              </dd>
            </div>
            <div className="flex justify-between gap-4 sm:block">
              <dt className="text-[#6b786f]">{t("Tổng tiền", "Total")}</dt>
              <dd className="font-bold text-[#183f34] sm:mt-1">
                {result.order.total_vnd.toLocaleString("vi-VN")} VND
              </dd>
            </div>
          </dl>

          {result.payment.status === "pending" ? (
            <div className="mt-6 rounded-2xl border border-[#ddb77d] bg-[#fff8eb] p-5 text-[#6c4b1f]">
              <p className="font-extrabold">{t("Còn trả tại điểm:", "To pay on site:")} {result.payment.amount_due_vnd.toLocaleString("vi-VN")} VND</p>
              <p className="mt-2 text-sm leading-6">
                {t("Tới nơi, đưa mã bên dưới cho nhân viên quét rồi trả tiền tại quầy. Thu đủ là cổng mở.", "At the site, show the code below, pay at the counter, and the gate opens.")}
              </p>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-[#cfe0d4] bg-[#edf3ee] p-5 text-[#274c40]">
              <p className="font-extrabold">{t("Chuyến này không còn khoản nào phải trả", "Nothing left to pay")}</p>
              <p className="mt-2 text-sm leading-6">
                {t("Đưa mã bên dưới cho nhân viên ở cổng là vào được ngay.", "Just show the code below at the gate and walk in.")}
              </p>
            </div>
          )}

          <ChuyenCuaBan
            batDau={null}
            ngayDi={result.order.visit_date}
            diemDen={siteName(result.tickets[0]?.siteId ?? "", lang)}
            toaDo={DESTINATIONS.find((d) => d.id === result.tickets[0]?.siteId)?.coordinates ?? null}
            tenGoi={productName(result.order.product_id, lang)}
            maDon={result.order.code}
            lang={lang}
          />

          <MaCaNgay
            maDon={result.order.code}
            noi={[...ticketsBySite.keys()].map((id) => siteName(id, lang))}
            ngayDi={result.order.visit_date}
            soLuot={result.order.adults ?? result.order.party_size}
            lang={lang}
          />

          <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.18em] text-[#557568]">{t("Vé của bạn", "Your tickets")}</p>
          <ul className="mt-3 space-y-4">
            {[...ticketsBySite.values()].flat().map((ticket) => (
              <li key={ticket.ticketId}>
                <VeLapLanh
                  ticketCode={ticket.ticketCode}
                  siteName={siteName(ticket.siteId, lang)}
                  detail={GUEST_GROUP_LABEL[ticket.guestGroup][lang]}
                  validOn={ticket.validOn}
                  entriesAllowed={ticket.entriesAllowed}
                  entriesUsed={ticket.entriesUsed}
                  lang={lang}
                />
              </li>
            ))}
          </ul>

          <LuuAnhVe
            orderCode={result.order.code}
            productName={productName(result.order.product_id, lang)}
            tickets={result.tickets}
            tone="light"
            lang={lang}
          />
          <p className="mt-4 text-sm leading-6 text-[#6b786f]">
            {t("Mời bạn lưu ảnh vé về máy, để lúc ở cổng sóng yếu vẫn mở được mã.", "Save the ticket image so you can open the code even with a weak signal at the gate.")}
          </p>
          <Link href="/ho-so" className="mt-3 inline-block text-sm font-bold text-[#356957] underline underline-offset-4">
            {t("Xem hộ chiếu Ninh Bình: đi đủ các vùng để mở quà", "See your Ninh Binh passport: visit every area to unlock gifts")}
          </Link>
        </section>
      ) : null}
    </div>
  );
}
