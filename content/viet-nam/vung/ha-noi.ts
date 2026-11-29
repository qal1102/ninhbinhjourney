import type { Nguon, Vung } from "../kieu";
import { bao, unesco, vietnamTravel } from "../nguon";

const VNT = vietnamTravel("Hà Nội", "https://vietnam.travel/places-to-go/northern-vietnam/ha-noi");
const HOANG_THANH = unesco("Central Sector of the Imperial Citadel of Thang Long – Ha Noi", 1328);
const THANG_LONG: Nguon = bao(
  "Cổng thông tin Chính phủ: The Cultural Heritage Complex of Thăng Long – Hà Nội",
  "https://thanglong.chinhphu.vn/english/the-cultural-heritage-complex-of-thang-long-ha-noi-110143.htm",
);
const VAN_MIEU: Nguon = bao(
  "Tuổi Trẻ: Văn Miếu – Quốc Tử Giám, trường đại học cổ nhất Việt Nam",
  "https://tuoitre.vn/van-mieu---quoc-tu-giam-truong-dai-hoc-co-nhat-viet-nam-327456.htm",
);
const TUONG_LY_THAI_TO: Nguon = bao(
  "Lao Động: Tổng Bí thư dâng hương tại tượng đài Vua Lý Thái Tổ",
  "https://news.laodong.vn/thoi-su/tong-bi-thu-to-lam-dang-huong-tai-tuong-dai-vua-ly-thai-to-1657072.ldo",
);
const DUONG_TAU_DE_NGHI: Nguon = bao(
  "Thương hiệu và Công luận: Hà Nội kiến nghị dừng tàu khách qua khu phố cà phê đường tàu",
  "https://thuonghieucongluan.com.vn/ha-noi-kien-nghi-dung-tau-khach-qua-khu-pho-ca-phe-duong-tau-a299221.html",
);
const DUONG_TAU_XU_LY: Nguon = bao(
  "Znews: Những chiếc bàn cà phê vẫn kê sát đường tàu Hà Nội",
  "https://znews.vn/nhung-chiec-ban-ca-phe-van-ke-sat-duong-tau-ha-noi-post1595162.html",
);

export const HA_NOI: Vung = {
  slug: "ha-noi",
  ten: { vi: "Hà Nội", en: "Hanoi" },
  tinh: { vi: "Hà Nội", en: "Hanoi" },
  toaDo: [21.0285, 105.8542],
  trangThai: "noi-dung",
  lienKet: "/vung/ha-noi",
  banSac: {
    mau: { nen: "#5a1414", chu: "#f6ead2", nhan: "#e2b04f", phu: "#8fae86" },
    hoaTiet: "duong-tau",
    chuDan: { vi: "Nghìn năm kinh kỳ, sáng nào cũng đông", en: "A thousand-year capital, busy every morning" },
  },
  cauChuyen: {
    vi: "Năm 1010, vua Lý Thái Tổ dời đô về Thăng Long; khu trung tâm Hoàng thành nay là di sản thế giới. Văn Miếu dựng năm 1070, sáu năm sau thêm Quốc Tử Giám, trường đại học đầu tiên của nước ta. Quanh Hồ Gươm, phố cổ vẫn giữ nếp ba mươi sáu phố phường: sáng bát phở, trưa bún chả, chiều ly cà phê trứng.",
    en: "In 1010 King Ly Thai To moved the capital to Thang Long; the heart of its Imperial Citadel is now a World Heritage site. The Temple of Literature went up in 1070, and six years later the Imperial Academy, the country's first university, opened beside it. Around Hoan Kiem Lake the Old Quarter keeps its 36 streets: pho for breakfast, bun cha at noon, egg coffee in the afternoon.",
  },
  anhChinh: {
    src: "/images/viet-nam/ha-noi/chinh.webp",
    alt: { vi: "Cầu Thê Húc đỏ trên Hồ Gươm", en: "The red Huc Bridge on Hoan Kiem Lake" },
  },
  diemHot: [
    {
      slug: "ho-guom",
      ten: { vi: "Hồ Gươm và tượng vua Lý Thái Tổ", en: "Hoan Kiem Lake and the King Ly Thai To statue" },
      mot: {
        vi: "Cầu Thê Húc đỏ dẫn vào đền Ngọc Sơn; bên vườn hoa cạnh hồ có tượng đài vua Lý Thái Tổ.",
        en: "The red Huc Bridge leads to Ngoc Son Temple; the King Ly Thai To monument stands in the garden by the lake.",
      },
      toaDo: [21.0288, 105.8525],
      anh: "/images/viet-nam/ha-noi/ho-guom.webp",
      nguon: [VNT, TUONG_LY_THAI_TO],
    },
    {
      slug: "van-mieu",
      ten: { vi: "Văn Miếu – Quốc Tử Giám", en: "Temple of Literature" },
      mot: {
        vi: "Dựng năm 1070 thờ Khổng Tử; Quốc Tử Giám mở năm 1076 ngay bên cạnh.",
        en: "Built in 1070 to honour Confucius; the Imperial Academy opened beside it in 1076.",
      },
      toaDo: [21.0293, 105.8355],
      anh: "/images/viet-nam/ha-noi/van-mieu.webp",
      nguon: [VNT, VAN_MIEU],
    },
    {
      slug: "hoang-thanh",
      ten: { vi: "Hoàng thành Thăng Long", en: "Imperial Citadel of Thang Long" },
      mot: {
        vi: "Khu trung tâm Hoàng thành là di sản văn hoá thế giới từ năm 2010.",
        en: "The central sector of the citadel has been a World Heritage site since 2010.",
      },
      toaDo: [21.035, 105.84],
      anh: "/images/viet-nam/ha-noi/hoang-thanh.webp",
      nguon: [HOANG_THANH, THANG_LONG],
    },
    {
      slug: "pho-duong-tau",
      ten: { vi: "Phố cà phê đường tàu", en: "Train Street" },
      mot: {
        vi: "Quán kê sát đường ray giữa phố; Hà Nội đang siết hành lang an toàn và đề nghị dừng tàu khách qua đoạn này.",
        en: "Cafés set right against the tracks; the city is tightening rail-safety rules and has asked to stop passenger trains on this stretch.",
      },
      toaDo: [21.0287, 105.8433],
      anh: "/images/viet-nam/ha-noi/duong-tau.webp",
      nguon: [DUONG_TAU_DE_NGHI, DUONG_TAU_XU_LY],
    },
  ],
  mua: [
    {
      tuThang: 1,
      denThang: 2,
      ten: { vi: "Tết", en: "Tet" },
      mot: { vi: "Tết Nguyên đán rơi vào tháng Một hoặc tháng Hai.", en: "Lunar New Year falls in January or February." },
      nguon: [VNT],
    },
    {
      tuThang: 9,
      denThang: 11,
      ten: { vi: "thu Hà Nội", en: "Hanoi autumn" },
      mot: { vi: "Tháng Chín tới tháng Mười Một trời mát, dễ đi bộ nhất năm.", en: "September to November is cool and the easiest time to walk the city." },
      nguon: [VNT],
    },
  ],
  luongKhach: [
    {
      so: 33_700_000,
      donVi: "luot",
      ky: "2025",
      nguon: bao(
        "Báo Văn hoá: Du lịch Thủ đô năm 2025 với hơn 33,7 triệu lượt khách",
        "https://baovanhoa.vn/du-lich/du-lich-thu-do-nam-2025-but-pha-ngoan-muc-voi-hon-337-trieu-luot-khach-192523.html",
      ),
    },
  ],
  nguon: [VNT, HOANG_THANH, THANG_LONG, VAN_MIEU],
};
