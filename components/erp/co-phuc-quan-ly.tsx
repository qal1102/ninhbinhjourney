"use client";

import { useState, useTransition } from "react";
import { quyetTiemAction } from "@/app/erp/co-phuc/actions";
import { PHAN_TRAM_CO_PHUC, TEN_TRANG_THAI_TIEM, type TiemCoPhuc } from "@/domain/co-phuc";

/** VN-08: một tiệm cổ phục trong màn giám đốc, kèm nút duyệt / tạm dừng / từ chối. */

const MAU: Record<TiemCoPhuc["trangThai"], string> = {
  "cho-duyet": "bg-[#fff1d6] text-[#7a5310]",
  "da-duyet": "bg-[#e3f1ea] text-[#1f5a3f]",
  "tam-dung": "bg-[#eef1ef] text-[#4f5f57]",
  "tu-choi": "bg-[#fbe6df] text-[#8a3a12]",
};

function tien(n: number) {
  return `${n.toLocaleString("vi-VN")} đ`;
}

function ngay(iso: string | null) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
}

export function TheTiemCoPhuc({ tiem }: { tiem: TiemCoPhuc }) {
  const [phanTram, setPhanTram] = useState(tiem.phanTram ?? PHAN_TRAM_CO_PHUC.macDinh);
  const [lyDo, setLyDo] = useState("");
  const [moTuChoi, setMoTuChoi] = useState(false);
  const [bao, setBao] = useState<{ ok: boolean; chu: string } | null>(null);
  const [dang, batDau] = useTransition();

  const lam = (quyet: "duyet" | "tu-choi" | "tam-dung") =>
    batDau(async () => {
      const kq = await quyetTiemAction({ tiemId: tiem.id, quyet, phanTram, lyDo });
      setBao(
        kq.ok
          ? { ok: true, chu: quyet === "duyet" ? `Đã duyệt. Mã của tiệm: ${kq.ma}` : quyet === "tam-dung" ? "Đã tạm dừng: mã ngừng giảm từ bây giờ." : "Đã từ chối." }
          : { ok: false, chu: kq.message },
      );
      if (kq.ok) setMoTuChoi(false);
    });

  const chonPhanTram = (
    <label className="flex items-center gap-2 text-sm font-bold text-[#43554e]">
      Giảm
      <select value={phanTram} onChange={(e) => setPhanTram(Number(e.target.value))} className="min-h-10 rounded-xl border border-[#ccd8d1] bg-white px-3 font-black">
        {[5, 10, 15, 20, 25, 30].map((p) => (
          <option key={p} value={p}>
            {p}%
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <li className="rounded-2xl border border-[#d8e0db] bg-white p-4 shadow-sm sm:p-5" data-tiem-co-phuc={tiem.id} data-trang-thai={tiem.trangThai}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-black leading-6 text-[#203a30]">{tiem.ten}</h3>
          <p className="mt-0.5 text-sm text-[#5f6f67]">{tiem.diaChi}</p>
          <p className="mt-0.5 text-sm text-[#5f6f67]">
            {tiem.nguoiLienHe} ·{" "}
            <a href={`tel:${tiem.soDienThoai}`} className="font-bold text-[#183f34] underline underline-offset-2">
              {tiem.soDienThoai}
            </a>{" "}
            · gửi đơn {ngay(tiem.dangKyLuc)}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-black ${MAU[tiem.trangThai]}`}>
          {TEN_TRANG_THAI_TIEM[tiem.trangThai]}
          {tiem.trangThai === "da-duyet" && tiem.phanTram ? ` · ${tiem.phanTram}%` : ""}
        </span>
      </div>

      {tiem.ma ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-[#f3f6f4] px-4 py-3">
          <p className="font-mono text-2xl font-black tracking-wider text-[#183f34]" data-ma-co-phuc>
            {tiem.ma}
          </p>
          <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <div>
              <dt className="inline text-[#6b7a73]">Quầy: </dt>
              <dd className="inline font-black tabular-nums">
                {tiem.luotQuay} phiếu, {tiem.khachQuay} khách, giảm {tien(tiem.giamQuayVnd)}
              </dd>
            </div>
            <div>
              <dt className="inline text-[#6b7a73]">Web: </dt>
              <dd className="inline font-black tabular-nums">
                {tiem.donWeb} đơn, giảm {tien(tiem.giamWebVnd)}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
      {tiem.lyDo && tiem.trangThai !== "da-duyet" ? <p className="mt-2 text-sm text-[#6b7a73]">Lý do: {tiem.lyDo}</p> : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {tiem.trangThai === "cho-duyet" || tiem.trangThai === "tam-dung" || tiem.trangThai === "tu-choi" ? (
          <>
            {chonPhanTram}
            <button type="button" disabled={dang} onClick={() => lam("duyet")} className="inline-flex min-h-10 items-center rounded-xl bg-[#183f34] px-4 text-sm font-black text-white disabled:opacity-60">
              {tiem.trangThai === "cho-duyet" ? "Duyệt và cấp mã" : "Mở lại"}
            </button>
          </>
        ) : null}
        {tiem.trangThai === "da-duyet" ? (
          <>
            {chonPhanTram}
            <button type="button" disabled={dang || phanTram === tiem.phanTram} onClick={() => lam("duyet")} className="inline-flex min-h-10 items-center rounded-xl border border-[#c9d6cf] px-4 text-sm font-black text-[#183f34] disabled:opacity-50">
              Đổi phần trăm
            </button>
            <button type="button" disabled={dang} onClick={() => lam("tam-dung")} className="inline-flex min-h-10 items-center rounded-xl border border-[#c9d6cf] px-4 text-sm font-black text-[#7a5310] disabled:opacity-60">
              Tạm dừng
            </button>
          </>
        ) : null}
        {tiem.trangThai === "cho-duyet" ? (
          <button type="button" onClick={() => setMoTuChoi((x) => !x)} className="inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-black text-[#8a3a12] underline underline-offset-2">
            Từ chối
          </button>
        ) : null}
      </div>
      {moTuChoi ? (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="grid min-w-0 flex-1 gap-1 text-xs font-bold text-[#5f6f67]">
            Lý do (tiệm không thấy, chỉ ghi để nhớ)
            <input value={lyDo} onChange={(e) => setLyDo(e.target.value)} maxLength={300} className="min-h-10 rounded-xl border border-[#ccd8d1] px-3 text-sm" />
          </label>
          <button type="button" disabled={dang} onClick={() => lam("tu-choi")} className="inline-flex min-h-10 items-center rounded-xl bg-[#8a3a12] px-4 text-sm font-black text-white disabled:opacity-60">
            Xác nhận từ chối
          </button>
        </div>
      ) : null}
      {bao ? (
        <p role={bao.ok ? "status" : "alert"} className={`mt-3 text-sm font-bold ${bao.ok ? "text-[#1f5a3f]" : "text-[#9b2c1f]"}`}>
          {bao.chu}
        </p>
      ) : null}
    </li>
  );
}
