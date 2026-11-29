import Link from "next/link";
import { redirect } from "next/navigation";
import { layVung } from "@/content/viet-nam";
import { NGUON, type MaNguon } from "@/domain/danh-gia-ngoai";
import {
  chiTietVung,
  type DiemTuan,
  type DongDiem,
} from "@/domain/theo-doi-vung";
import { ErpBackLink } from "@/components/erp/erp-back-link";
import { ErpShell } from "@/components/erp/erp-shell";
import { ReportExportBar } from "@/components/erp/report-export-bar";
import {
  BaoDuLieu,
  ChenhDiem,
  gioDayDu,
  hoaDau,
  soDiem,
  thangViet,
} from "@/components/erp/theo-doi-vung";
import { getCurrentErpUser } from "@/lib/erp/demo-session";
import { docDanhGiaNgoai } from "@/lib/danh-gia-ngoai/kho";
import { baoCaoMotVung, chuLuongKhach } from "@/lib/export/vung-report";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const vung = layVung((await params).slug);
  return { title: vung ? `${vung.ten.vi} · Chín vùng` : "Chín vùng" };
}

function ngayNgan(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

/** Tuần ít lời hơn mức này thì tô nhạt. */
const IT_LOI = 5;

/** Cột điểm theo tuần: thang 1–5 sao, tuần không có lời thì để khoảng trống. */
function DiemTheoTuan({ tuan }: { tuan: DiemTuan[] }) {
  const coSo = tuan.some((t) => t.diem != null);
  if (!coSo)
    return (
      <p className="text-sm text-[#6b7a73]">
        Tám tuần qua chưa có lời mới nào.
      </p>
    );
  return (
    <>
      <ol
        className="grid grid-cols-8 items-end gap-1.5 sm:gap-3"
        aria-label="Điểm trung bình từng tuần, cũ trước mới sau"
      >
        {tuan.map((t) => {
          const cao =
            t.diem != null ? Math.max(6, ((t.diem - 1) / 4) * 100) : 0;
          return (
            <li
              key={t.tu}
              className="flex flex-col items-center gap-1"
              aria-label={`Tuần từ ${ngayNgan(t.tu)}: ${t.diem != null ? `${soDiem(t.diem)} sao, ${t.so} lời` : "chưa có lời"}`}
            >
              <span
                className="text-xs font-black tabular-nums text-[#203a30]"
                aria-hidden
              >
                {t.diem != null ? soDiem(t.diem) : "·"}
              </span>
              <div
                className="flex h-28 w-full items-end rounded-md bg-[#f0f4f1]"
                aria-hidden
              >
                {t.diem != null ? (
                  <div
                    className={`w-full rounded-md ${t.so < IT_LOI ? "bg-[#a9cbbb]" : "bg-[#2f7a5f]"}`}
                    style={{ height: `${cao}%` }}
                  />
                ) : null}
              </div>
              <span
                className="text-[11px] tabular-nums text-[#6b7a73]"
                aria-hidden
              >
                {ngayNgan(t.tu)}
              </span>
              <span
                className="text-[11px] tabular-nums text-[#8a978f]"
                aria-hidden
              >
                {t.so} lời
              </span>
            </li>
          );
        })}
      </ol>
      {tuan.some((t) => t.diem != null && t.so < IT_LOI) ? (
        <p className="mt-3 text-xs text-[#6b7a73]">
          Cột tô nhạt là tuần dưới {IT_LOI} lời: ít lời nên điểm dễ lệch, đừng
          đọc như xu hướng.
        </p>
      ) : null}
    </>
  );
}

function TheDiem({ d }: { d: DongDiem }) {
  const nguon = (Object.keys(NGUON) as MaNguon[]).filter(
    (ma) => d.tongQuan[ma],
  );
  if (nguon.length === 0 && d.soLuu === 0) {
    return (
      <li
        className="rounded-2xl border border-[#d8e0db] bg-white p-4 shadow-sm"
        data-diem-hot={d.slug}
      >
        <h3 className="text-base font-black text-[#203a30]">{d.ten}</h3>
        <p className="mt-2 text-sm text-[#6b7a73]">
          Điểm này chưa nằm trong danh sách lấy đánh giá.
        </p>
      </li>
    );
  }
  return (
    <li
      className="rounded-2xl border border-[#d8e0db] bg-white p-4 shadow-sm"
      data-diem-hot={d.slug}
    >
      <h3 className="text-base font-black text-[#203a30]">{d.ten}</h3>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
        {nguon.map((ma) => {
          const n = d.tongQuan[ma]!;
          return (
            <div key={ma} className="rounded-xl bg-[#f3f6f4] px-3 py-2">
              <dt className="text-[11px] text-[#6b7a73]">{NGUON[ma]}</dt>
              <dd className="font-black tabular-nums">
                {n.lienKet ? (
                  <a
                    href={n.lienKet}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[#b9c8c0] underline-offset-2"
                  >
                    {soDiem(n.diem)}
                  </a>
                ) : (
                  soDiem(n.diem)
                )}{" "}
                <span className="text-xs font-normal text-[#6b7a73]">
                  / {n.soDanhGia.toLocaleString("vi-VN")}
                </span>
              </dd>
            </div>
          );
        })}
        <div className="rounded-xl bg-[#f3f6f4] px-3 py-2">
          <dt className="text-[11px] text-[#6b7a73]">30 ngày qua</dt>
          <dd className="font-black tabular-nums">
            {d.diem30 != null ? soDiem(d.diem30) : "—"}{" "}
            <span className="text-xs font-normal text-[#6b7a73]">
              {d.so30} lời
            </span>
          </dd>
        </div>
      </dl>
      {
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <p>
            <span className="font-bold text-[#1f6a46]">Khen: </span>
            {d.khen.length ? (
              d.khen.map((c) => `${c.ten} (${c.khen})`).join(", ")
            ) : (
              <span className="text-[#8a978f]">chưa đủ lời</span>
            )}
          </p>
          <p>
            <span className="font-bold text-[#9b2c1f]">Chê: </span>
            {d.che.length ? (
              d.che.map((c) => `${c.ten} (${c.che})`).join(", ")
            ) : (
              <span className="text-[#8a978f]">chưa có</span>
            )}
          </p>
        </div>
      }
    </li>
  );
}

/** VN-05: một vùng, theo từng điểm đến. Không có dòng bình luận (bình luận ở trang khách). */
export default async function ErpMotVungPage({ params }: Props) {
  const user = await getCurrentErpUser();
  if (!user) redirect("/erp/login");
  if (user.mustChangePassword) redirect("/erp/doi-mat-khau");
  if (user.role !== "director") redirect("/erp?denied=vung");

  const vung = layVung((await params).slug);
  if (!vung) redirect("/erp/vung");

  const kq = await docDanhGiaNgoai();
  const duLieu = kq.trangThai === "co" ? kq.duLieu : null;
  const bayGio = new Date();
  const thang = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Ho_Chi_Minh",
      month: "numeric",
    }).format(bayGio),
  );
  const ct = chiTietVung(duLieu, vung, thang, bayGio);
  const capNhat = gioDayDu(duLieu?.capNhat ?? null);

  return (
    <ErpShell user={user}>
      <ErpBackLink href="/erp/vung" label="Quay lại chín vùng" />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#668078]">
            Chín vùng · {vung.tinh?.vi ?? "Việt Nam"}
          </p>
          <h1 className="font-display mt-1 text-4xl leading-tight text-[#183f34] sm:text-5xl">
            {vung.ten.vi}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={vung.lienKet}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-10 items-center rounded-xl border border-[#c9d6cf] bg-white px-4 text-sm font-black text-[#183f34]"
            >
              Xem trang khách ↗
            </a>
            {ct.vanHanh ? (
              <Link
                href="/erp"
                className="inline-flex min-h-10 items-center rounded-xl bg-[#183f34] px-4 text-sm font-black text-white"
              >
                Mở điều hành Ninh Bình
              </Link>
            ) : null}
          </div>
        </div>
        {duLieu ? (
          <ReportExportBar report={baoCaoMotVung(ct, capNhat ?? "chưa rõ")} />
        ) : null}
      </div>

      <BaoDuLieu trangThai={kq.trangThai} capNhat={capNhat} />

      <dl className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4" data-tong-vung>
        <div className="rounded-2xl border border-[#d8e0db] bg-white px-4 py-3">
          <dt className="text-xs text-[#6b7a73]">Điểm 30 ngày</dt>
          <dd className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-black tabular-nums text-[#203a30]">
              {ct.diem30 != null ? soDiem(ct.diem30) : "—"}
            </span>
            <ChenhDiem chenh={ct.chenh} />
          </dd>
          <dd className="text-xs text-[#6b7a73]">
            {ct.so30} lời
            {ct.diemTruoc != null
              ? ` · 30 ngày trước ${soDiem(ct.diemTruoc)}`
              : ""}
          </dd>
        </div>
        <div className="rounded-2xl border border-[#d8e0db] bg-white px-4 py-3">
          <dt className="text-xs text-[#6b7a73]">Lời mới 7 ngày</dt>
          <dd className="mt-1 text-3xl font-black tabular-nums text-[#203a30]">
            {ct.moi7}
          </dd>
        </div>
        <div className="rounded-2xl border border-[#d8e0db] bg-white px-4 py-3">
          <dt className="text-xs text-[#6b7a73]">Bị chê nhiều nhất</dt>
          <dd className="mt-1 text-base font-black text-[#203a30]">
            {ct.cheNhieu ? ct.cheNhieu.ten : "Chưa đủ lời"}
          </dd>
          {ct.cheNhieu ? (
            <dd className="text-xs text-[#9b2c1f]">
              {ct.cheNhieu.che} lời trong 30 ngày
            </dd>
          ) : null}
        </div>
        <div className="rounded-2xl border border-[#d8e0db] bg-white px-4 py-3">
          <dt className="text-xs text-[#6b7a73]">Mùa đang vào</dt>
          <dd className="mt-1 text-base font-black text-[#203a30]">
            {ct.mua ? hoaDau(ct.mua.ten.vi) : "Ngoài mùa đẹp"}
          </dd>
          {ct.mua ? (
            <dd className="text-xs text-[#6b7a73]">
              {thangViet(ct.mua.tuThang, ct.mua.denThang)}
            </dd>
          ) : null}
        </div>
      </dl>

      <section
        className="mb-6 rounded-2xl border border-[#d8e0db] bg-white p-4 shadow-sm sm:p-5"
        aria-labelledby="tieu-de-tuan"
      >
        <h2 id="tieu-de-tuan" className="text-lg font-black text-[#203a30]">
          Điểm theo tuần
        </h2>
        <p className="mb-4 mt-1 text-sm text-[#6b7a73]">
          Trung bình sao của lời mới mỗi tuần, tám tuần gần nhất.
        </p>
        <DiemTheoTuan tuan={ct.tuan} />
      </section>

      <section className="mb-6" aria-labelledby="tieu-de-diem">
        <h2
          id="tieu-de-diem"
          className="mb-3 text-lg font-black text-[#203a30]"
        >
          Từng điểm đến
        </h2>
        <ul className="grid gap-3 lg:grid-cols-2">
          {ct.diemHot.map((d) => (
            <TheDiem key={d.slug} d={d} />
          ))}
        </ul>
      </section>

      <section
        className="rounded-2xl border border-[#d8e0db] bg-white p-4 shadow-sm sm:p-5"
        aria-labelledby="tieu-de-khach"
      >
        <h2 id="tieu-de-khach" className="text-lg font-black text-[#203a30]">
          Lượng khách có nguồn
        </h2>
        {ct.luongKhachDs.length ? (
          <ul className="mt-3 grid gap-2 text-sm">
            {ct.luongKhachDs.map((l) => (
              <li key={`${l.ky}-${l.donVi}`}>
                <span className="font-black text-[#203a30]">
                  {chuLuongKhach(l)}
                </span>
                {" · "}
                <a
                  href={l.nguon.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2f6f57] underline underline-offset-2"
                >
                  {l.nguon.ten}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-[#6b7a73]">
            Chưa tìm được số lượng khách có nguồn công bố cho vùng này, nên ô
            này để trống chứ không ước.
          </p>
        )}
      </section>
    </ErpShell>
  );
}
