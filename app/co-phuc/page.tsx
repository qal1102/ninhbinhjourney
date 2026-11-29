import type { Metadata } from "next";
import Link from "next/link";
import { ThanhDauTrang } from "@/components/shared/thanh-dau-trang";
import { CoPhucTuongTac } from "@/components/commerce/co-phuc-tuong-tac";
import { PHAN_TRAM_CO_PHUC } from "@/domain/co-phuc";
import { docNgonNgu } from "@/lib/ngon-ngu-server";

export const metadata: Metadata = {
  title: "Mặc cổ phục, vé Tràng An và Bái Đính rẻ hơn · Ninh Bình Journey",
  description:
    "Thuê cổ phục ở tiệm tham gia chương trình, nhận mã từ tiệm, mua vé Tràng An hoặc Bái Đính được giảm. Tiệm thuê cổ phục đăng ký ngay trên trang.",
  alternates: { canonical: "/co-phuc" },
};

/**
 * Giảm vé cổ phục (VN-08). Khách: ba bước và ô tra mã. Tiệm: đơn đăng ký,
 * giám đốc duyệt ở ERP rồi cấp mã. Hoa Lư không bán vé nên chỉ có dấu.
 */
export default async function CoPhucPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lang = await docNgonNgu(await searchParams);
  const en = lang === "en";
  const buoc = en
    ? [
        ["Rent an outfit", "Áo dài, áo tấc, nhật bình… from a shop that is part of the programme. Each shop shows its code card at the counter."],
        ["Get the shop’s code", "The shop gives you a code such as CP-7K2Q9M. One code works for your whole group."],
        ["Buy your ticket", "At the Tràng An or Bái Đính counter, or online: type the code in the code box at checkout. Wear the outfit when you pass the gate."],
      ]
    : [
        ["Thuê cổ phục", "Áo dài, áo tấc, nhật bình… ở một tiệm có tham gia chương trình. Tiệm nào cũng có thẻ mã đặt ở quầy."],
        ["Nhận mã của tiệm", "Tiệm đưa bạn một mã dạng CP-7K2Q9M. Cả nhóm đi cùng dùng chung một mã."],
        ["Mua vé", "Ở quầy Tràng An, Bái Đính, hay mua trên web thì gõ mã vào ô mã lúc đặt. Nhớ mặc cổ phục khi qua cổng."],
      ];
  return (
    <>
      <ThanhDauTrang lang={lang} />
      <main lang={lang} className="min-h-screen bg-[#f4f0e7] text-[#151a17]" data-trang-co-phuc>
        <section className="mx-auto max-w-5xl px-5 pb-12 pt-10 sm:px-8 lg:pt-16">
          <nav aria-label={en ? "Page navigation" : "Điều hướng trang"} className="mb-6 text-sm font-bold">
            <Link href={`/ninh-binh?lang=${lang}`} className="text-[#183f34]">
              ← {en ? "Ninh Bình" : "Về Ninh Bình"}
            </Link>
          </nav>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#356957]">{en ? "Tràng An · Bái Đính" : "Tràng An · Bái Đính"}</p>
          <h1 className="font-display mt-3 max-w-[18ch] text-5xl leading-[1.02] text-[#183f34] sm:text-6xl">
            {en ? "Wear a traditional outfit, pay less for the ticket" : "Mặc cổ phục, vé vào cổng rẻ hơn"}
          </h1>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-[#3d4a43]">
            {en
              ? `Rent from a shop in the programme and your Tràng An or Bái Đính ticket costs ${PHAN_TRAM_CO_PHUC.thapNhat}–${PHAN_TRAM_CO_PHUC.caoNhat}% less, depending on the shop. It is a discount, not a free ticket.`
              : `Thuê ở tiệm có tham gia chương trình thì vé Tràng An, Bái Đính giảm từ ${PHAN_TRAM_CO_PHUC.thapNhat} tới ${PHAN_TRAM_CO_PHUC.caoNhat}%, tuỳ tiệm. Đây là giảm giá, không phải vé miễn phí.`}
          </p>

          <ol className="mt-10 grid gap-4 sm:grid-cols-3">
            {buoc.map(([ten, mo], i) => (
              <li key={ten} className="rounded-3xl bg-white p-6 shadow-[0_1px_0_rgba(24,63,52,0.08)]">
                <p className="font-display text-4xl text-[#d58c35]">{i + 1}</p>
                <p className="mt-3 text-lg font-extrabold text-[#183f34]">{ten}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#4c5a52]">{mo}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-[#5d6b63]">
            {en
              ? "Hoa Lư ancient capital does not sell tickets, so there is no discount there; you can still collect its passport stamp."
              : "Cố đô Hoa Lư không bán vé nên không có giảm; bạn vẫn đóng dấu hộ chiếu ở đó như thường."}
          </p>
        </section>

        <CoPhucTuongTac lang={lang} />
      </main>
    </>
  );
}
