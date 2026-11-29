import Link from "next/link";
import { redirect } from "next/navigation";
import { TEN_TRANG_THAI_TIEM, type TiemCoPhuc, type TrangThaiTiem } from "@/domain/co-phuc";
import { ErpBackLink } from "@/components/erp/erp-back-link";
import { ErpShell } from "@/components/erp/erp-shell";
import { TheTiemCoPhuc } from "@/components/erp/co-phuc-quan-ly";
import { ERP_OVERVIEW_BACK_TARGET } from "@/lib/erp/erp-back-link";
import { CoPhucError, danhSachTiem } from "@/lib/erp/co-phuc-repository";
import { getCurrentErpUser } from "@/lib/erp/demo-session";

export const metadata = { title: "Tiệm cổ phục" };

const NHOM: TrangThaiTiem[] = ["cho-duyet", "da-duyet", "tam-dung", "tu-choi"];

/**
 * VN-08: tiệm thuê cổ phục gửi đơn ở `/co-phuc`; giám đốc duyệt, đặt phần trăm
 * (5–30%), tiệm nhận mã CP-XXXXXX. Quầy Tràng An, Bái Đính và trang đặt vé nhận mã.
 */
export default async function ErpCoPhucPage() {
  const user = await getCurrentErpUser();
  if (!user) redirect("/erp/login");
  if (user.mustChangePassword) redirect("/erp/doi-mat-khau");
  if (user.role !== "director") redirect("/erp?denied=co-phuc");

  let ds: TiemCoPhuc[] = [];
  let loi = "";
  try {
    ds = await danhSachTiem();
  } catch (error) {
    loi = error instanceof CoPhucError ? error.message : "Chưa đọc được danh sách tiệm.";
  }
  const dangNhan = ds.filter((t) => t.trangThai === "da-duyet");
  const tongKhach = dangNhan.reduce((a, t) => a + t.khachQuay, 0);
  const tongGiam = ds.reduce((a, t) => a + t.giamQuayVnd + t.giamWebVnd, 0);

  return (
    <ErpShell user={user}>
      <ErpBackLink href={ERP_OVERVIEW_BACK_TARGET.href} label={ERP_OVERVIEW_BACK_TARGET.label} />
      <div className="mb-5">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[#668078]">Tràng An · Bái Đính</p>
        <h1 className="font-display mt-1 text-4xl leading-tight text-[#183f34] sm:text-5xl" data-chi="co-phuc" data-chi-loi="Tiệm gửi đơn ở trang /co-phuc. Chọn phần trăm rồi bấm Duyệt và cấp mã.">
          Tiệm cổ phục
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-[#68776f]">
          Khách mặc cổ phục thuê ở tiệm đã duyệt được giảm vé Tràng An, Bái Đính theo phần trăm của tiệm. Tiệm gửi đơn ở{" "}
          <Link href="/co-phuc" target="_blank" className="font-bold text-[#183f34] underline underline-offset-2">
            trang cổ phục
          </Link>
          ; duyệt xong tiệm có một mã để đưa khách, quầy và trang đặt vé đều nhận mã ấy.
        </p>
      </div>

      {loi ? (
        <p role="alert" className="mb-4 rounded-xl border border-[#ecd0c4] bg-[#fdf3ef] px-4 py-3 text-sm text-[#8a3a12]">
          {loi}
        </p>
      ) : null}

      <dl className="mb-6 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl border border-[#d8e0db] bg-white px-3 py-3">
          <dt className="text-xs text-[#6b7a73]">Tiệm đang nhận mã</dt>
          <dd className="mt-1 text-2xl font-black tabular-nums">{dangNhan.length}</dd>
        </div>
        <div className="rounded-2xl border border-[#d8e0db] bg-white px-3 py-3">
          <dt className="text-xs text-[#6b7a73]">Khách cổ phục ở quầy</dt>
          <dd className="mt-1 text-2xl font-black tabular-nums">{tongKhach}</dd>
        </div>
        <div className="rounded-2xl border border-[#d8e0db] bg-white px-3 py-3">
          <dt className="text-xs text-[#6b7a73]">Đã giảm cho khách</dt>
          <dd className="mt-1 text-lg font-black tabular-nums sm:text-2xl">{tongGiam.toLocaleString("vi-VN")} đ</dd>
        </div>
      </dl>

      {ds.length === 0 && !loi ? (
        <p className="rounded-2xl border border-dashed border-[#ccd8d1] bg-white px-5 py-8 text-center text-sm text-[#5f6f67]">
          Chưa có tiệm nào gửi đơn. Gửi đường dẫn <span className="font-mono">/co-phuc</span> cho các tiệm thuê cổ phục quanh Tràng An, Bái Đính.
        </p>
      ) : null}

      {NHOM.map((nhom) => {
        const cua = ds.filter((t) => t.trangThai === nhom);
        if (!cua.length) return null;
        return (
          <section key={nhom} className="mb-6" aria-labelledby={`nhom-${nhom}`}>
            <h2 id={`nhom-${nhom}`} className="mb-3 text-lg font-black text-[#203a30]">
              {TEN_TRANG_THAI_TIEM[nhom]} <span className="text-sm font-bold text-[#6b7a73]">· {cua.length}</span>
            </h2>
            <ul className="grid gap-3 lg:grid-cols-2">
              {cua.map((t) => (
                <TheTiemCoPhuc key={t.id} tiem={t} />
              ))}
            </ul>
          </section>
        );
      })}
    </ErpShell>
  );
}
