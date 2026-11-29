/** Mảnh dùng chung của hai màn `/erp/vung` (VN-05). */

export function soDiem(n: number) {
  return n.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** "29/11/2026 07:17" theo giờ Việt Nam. */
export function gioDayDu(iso: string | null): string | null {
  if (!iso) return null;
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

/** Tên mùa trong dữ liệu viết thường để ghép câu; đứng riêng ở ERP thì viết hoa chữ đầu. */
export function hoaDau(chu: string) {
  return chu.charAt(0).toLocaleUpperCase("vi-VN") + chu.slice(1);
}

export function thangViet(tu: number, den: number) {
  return tu === den ? `tháng ${tu}` : `tháng ${tu}–${den}`;
}

export function ChenhDiem({ chenh }: { chenh: number | null }) {
  if (chenh == null) return null;
  if (chenh === 0) return <span className="text-xs font-bold text-[#6b7a73]">giữ nguyên</span>;
  const len = chenh > 0;
  return (
    <span className={`text-xs font-black tabular-nums ${len ? "text-[#1f6a46]" : "text-[#9b2c1f]"}`}>
      <span aria-hidden>{len ? "▲" : "▼"}</span>
      <span className="sr-only">{len ? "tăng" : "giảm"}</span> {soDiem(Math.abs(chenh))}
    </span>
  );
}

export function BaoDuLieu({ trangThai, capNhat }: { trangThai: "co" | "chua-co" | "loi"; capNhat: string | null }) {
  if (trangThai === "co") {
    return capNhat ? <p className="mb-3 text-sm text-[#5f6f67]">Dữ liệu đánh giá cập nhật lúc {capNhat}, lấy tự động mỗi ngày lúc 07:17.</p> : null;
  }
  return (
    <p role="status" className="mb-4 rounded-xl border border-[#ecd9b0] bg-[#fff7e3] px-4 py-3 text-sm leading-6 text-[#6d4c12]">
      {trangThai === "chua-co"
        ? "Lịch lấy đánh giá chưa chạy lần nào nên chưa có điểm. Mùa và lượng khách vẫn hiện bình thường."
        : "Chưa đọc được tệp đánh giá lúc này, có thể do mạng. Tải lại trang sau ít phút; mùa và lượng khách vẫn hiện bình thường."}
    </p>
  );
}
