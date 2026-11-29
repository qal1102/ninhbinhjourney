import Link from "next/link";
import { redirect } from "next/navigation";
import { CAC_VUNG } from "@/content/viet-nam";
import { dongVung, type DongVung } from "@/domain/theo-doi-vung";
import { ErpBackLink } from "@/components/erp/erp-back-link";
import { ErpShell } from "@/components/erp/erp-shell";
import { ReportExportBar } from "@/components/erp/report-export-bar";
import { ERP_OVERVIEW_BACK_TARGET } from "@/lib/erp/erp-back-link";
import { getCurrentErpUser } from "@/lib/erp/demo-session";
import { docDanhGiaNgoai } from "@/lib/danh-gia-ngoai/kho";
import { baoCaoChinVung, chuLuongKhach } from "@/lib/export/vung-report";
import { BaoDuLieu, ChenhDiem, gioDayDu, hoaDau, soDiem, thangViet } from "@/components/erp/theo-doi-vung";

export const metadata = { title: "Chín vùng" };

function DongMotVung({ d }: { d: DongVung }) {
  const khach = chuLuongKhach(d.luongKhach);
  return (
    <li className="grid gap-3 border-b border-[#e3e9e5] px-4 py-4 last:border-b-0 lg:grid-cols-[11rem_7.5rem_5.5rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center lg:gap-4" data-dong-vung={d.slug}>
      <div className="min-w-0">
        <Link href={`/erp/vung/${d.slug}`} className="text-base font-black text-[#183f34] underline-offset-4 hover:underline">
          {d.ten}
        </Link>
        {d.vanHanh ? (
          <Link href="/erp" className="mt-1 block text-xs font-bold text-[#2f6f57] underline underline-offset-2">
            Mở điều hành Ninh Bình
          </Link>
        ) : null}
      </div>

      {/* Điện thoại: bốn ô xếp hai cột; máy tính: mỗi ô là một cột của bảng. */}
      <dl className="contents">
        <div className="flex items-baseline justify-between gap-3 lg:block">
          <dt className="text-xs text-[#6b7a73] lg:sr-only">Điểm 30 ngày</dt>
          <dd className="flex items-baseline gap-2 lg:flex-wrap lg:gap-x-2 lg:gap-y-0">
            <span className="text-2xl font-black tabular-nums text-[#203a30]">{d.diem30 != null ? soDiem(d.diem30) : "—"}</span>
            <ChenhDiem chenh={d.chenh} />
            {d.so30 > 0 ? <span className="text-xs text-[#6b7a73] lg:basis-full">{d.so30} lời</span> : null}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3 lg:block">
          <dt className="text-xs text-[#6b7a73] lg:sr-only">Lời mới 7 ngày</dt>
          <dd className="text-base font-black tabular-nums text-[#203a30]">{d.moi7}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3 lg:block">
          <dt className="text-xs text-[#6b7a73] lg:sr-only">Bị chê nhiều nhất</dt>
          <dd className="text-right text-sm text-[#203a30] lg:text-left">
            {d.cheNhieu ? (
              <>
                {d.cheNhieu.ten} <span className="tabular-nums text-[#9b2c1f]">· {d.cheNhieu.che} lời</span>
              </>
            ) : (
              <span className="text-[#8a978f]">Chưa đủ lời</span>
            )}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3 lg:block">
          <dt className="text-xs text-[#6b7a73] lg:sr-only">Mùa đang vào</dt>
          <dd className="text-right text-sm text-[#203a30] lg:text-left">
            {d.mua ? (
              <>
                {hoaDau(d.mua.ten.vi)} <span className="text-xs text-[#6b7a73]">({thangViet(d.mua.tuThang, d.mua.denThang)})</span>
              </>
            ) : (
              <span className="text-[#8a978f]">Ngoài mùa đẹp</span>
            )}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3 lg:block">
          <dt className="text-xs text-[#6b7a73] lg:sr-only">Lượng khách có nguồn</dt>
          <dd className="text-right text-sm text-[#203a30] lg:text-left">
            {khach && d.luongKhach ? (
              <a href={d.luongKhach.nguon.url} target="_blank" rel="noopener noreferrer" className="underline decoration-[#b9c8c0] underline-offset-2 hover:decoration-[#183f34]">
                {khach}
              </a>
            ) : (
              <span className="text-[#8a978f]">Chưa có số công bố</span>
            )}
          </dd>
        </div>
      </dl>
    </li>
  );
}

/**
 * VN-05: giám đốc xem chín vùng trên một màn. Số đọc từ cùng tệp đánh giá
 * ngoài mà trang khách đang đọc; lượng khách chỉ là số đã công bố, có nguồn.
 */
export default async function ErpChinVungPage() {
  const user = await getCurrentErpUser();
  if (!user) redirect("/erp/login");
  if (user.mustChangePassword) redirect("/erp/doi-mat-khau");
  if (user.role !== "director") redirect("/erp?denied=vung");

  const kq = await docDanhGiaNgoai();
  const duLieu = kq.trangThai === "co" ? kq.duLieu : null;
  const bayGio = new Date();
  const thang = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Ho_Chi_Minh", month: "numeric" }).format(bayGio));
  const dong = CAC_VUNG.map((v) => dongVung(duLieu, v, thang, bayGio));
  const capNhat = gioDayDu(duLieu?.capNhat ?? null);

  return (
    <ErpShell user={user}>
      <ErpBackLink href={ERP_OVERVIEW_BACK_TARGET.href} label={ERP_OVERVIEW_BACK_TARGET.label} />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#668078]">Cổng Hành trình Việt Nam</p>
          <h1 className="font-display mt-1 text-4xl leading-tight text-[#183f34] sm:text-5xl" data-chi="chin-vung" data-chi-loi="Chín vùng từ Bắc vào Nam. Bấm tên một vùng để xem từng điểm đến.">Chín vùng</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-[#68776f]">
            Khách chấm các điểm hot của chín vùng thế nào trên Google Maps và Tripadvisor, đang chê điều gì, vùng nào vào mùa. Bấm tên vùng để xem từng điểm đến.
          </p>
        </div>
        {duLieu ? <ReportExportBar report={baoCaoChinVung(dong, capNhat ?? "chưa rõ")} /> : null}
      </div>

      <BaoDuLieu trangThai={kq.trangThai} capNhat={capNhat} />

      <section aria-label="Chín vùng từ Bắc vào Nam" className="overflow-hidden rounded-2xl border border-[#d8e0db] bg-white shadow-sm" data-chin-vung>
        <div className="hidden border-b border-[#d8e0db] bg-[#f3f6f4] px-4 py-2.5 text-xs font-black uppercase tracking-[0.08em] text-[#5f6f67] lg:grid lg:grid-cols-[11rem_7.5rem_5.5rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-4" aria-hidden>
          <span>Vùng</span>
          <span>Điểm 30 ngày</span>
          <span>Mới 7 ngày</span>
          <span>Bị chê nhiều nhất</span>
          <span>Mùa đang vào</span>
          <span>Lượng khách có nguồn</span>
        </div>
        <ol>
          {dong.map((d) => (
            <DongMotVung key={d.slug} d={d} />
          ))}
        </ol>
      </section>
      <p className="mt-3 text-xs leading-5 text-[#6b7a73]">
        Điểm 30 ngày là trung bình sao của lời mới trong 30 ngày qua; mũi tên so với 30 ngày trước đó. &ldquo;Bị chê nhiều nhất&rdquo; cần ít nhất 2 lời cùng chủ đề.
      </p>
    </ErpShell>
  );
}
