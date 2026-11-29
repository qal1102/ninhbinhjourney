import type { Nguon, Vung } from "../kieu";
import { bao, NGHI_QUYET_202, unesco, vietnamTravel } from "../nguon";

const VNT = vietnamTravel("Huế", "https://vietnam.travel/places-to-go/central-vietnam/hue");
const DI_SAN = unesco("Complex of Hué Monuments", 678);
const FESTIVAL: Nguon = bao(
  "VnEconomy: Festival Huế 2026 mở rộng không gian du lịch bốn mùa",
  "https://vneconomy.vn/festival-hue-2026-mo-rong-khong-gian-du-lich-bon-mua.htm",
);

export const HUE: Vung = {
  slug: "hue",
  ten: { vi: "Huế", en: "Hue" },
  tinh: { vi: "Huế", en: "Hue" },
  toaDo: [16.4637, 107.5909],
  trangThai: "noi-dung",
  lienKet: "/vung/hue",
  banSac: {
    mau: { nen: "#3b2149", chu: "#f3ebf5", nhan: "#d8b25a", phu: "#b59ac7" },
    hoaTiet: "song-cua",
    chuDan: { vi: "Kinh thành cũ bên dòng sông Hương", en: "The old imperial city on the Perfume River" },
  },
  cauChuyen: {
    vi: "Từ năm 1802 tới 1945, Huế là kinh đô triều Nguyễn. Kinh thành, lăng tẩm, chùa chiền nằm rải dọc hai bờ sông Hương, UNESCO công nhận là di sản thế giới. Ban ngày vào Đại Nội, chiều ghé lăng Tự Đức, lăng Khải Định; tối xuống thuyền nghe ca Huế giữa sông.",
    en: "From 1802 to 1945 Hue was the capital of the Nguyen dynasty. Its citadel, royal tombs and pagodas line both banks of the Perfume River and are inscribed by UNESCO as World Heritage. Spend the day in the Imperial City, the afternoon at the tombs of Tu Duc and Khai Dinh, and the evening on a boat listening to Ca Hue.",
  },
  anhChinh: {
    src: "/images/viet-nam/hue/chinh.webp",
    alt: { vi: "Ngọ Môn, cổng chính vào Hoàng thành Huế", en: "The Meridian Gate, main entrance to Hue's Imperial City" },
  },
  diemHot: [
    {
      slug: "dai-noi",
      ten: { vi: "Đại Nội", en: "Imperial City" },
      mot: {
        vi: "Hoàng thành triều Nguyễn, phần lõi của Quần thể di tích Cố đô Huế.",
        en: "The Nguyen dynasty's Imperial City, the core of the Hue Monuments.",
      },
      toaDo: [16.4698, 107.5786],
      anh: "/images/viet-nam/hue/dai-noi.webp",
      nguon: [VNT, DI_SAN],
    },
    {
      slug: "thien-mu",
      ten: { vi: "Chùa Thiên Mụ", en: "Thien Mu Pagoda" },
      mot: {
        vi: "Tháp bảy tầng hình bát giác đứng bên bờ sông Hương.",
        en: "A seven-storey octagonal tower above the Perfume River.",
      },
      toaDo: [16.4532, 107.5447],
      anh: "/images/viet-nam/hue/thien-mu.webp",
      nguon: [VNT],
    },
    {
      slug: "lang-tu-duc",
      ten: { vi: "Lăng Tự Đức", en: "Tomb of Tu Duc" },
      mot: {
        vi: "Một trong ba lăng vua Nguyễn khách hay ghé, cùng lăng Minh Mạng và Khải Định.",
        en: "One of the three Nguyen royal tombs most visited, with Minh Mang and Khai Dinh.",
      },
      toaDo: [16.4335, 107.5642],
      anh: "/images/viet-nam/hue/tu-duc.webp",
      nguon: [VNT],
    },
    {
      slug: "lang-khai-dinh",
      ten: { vi: "Lăng Khải Định", en: "Tomb of Khai Dinh" },
      mot: {
        vi: "Lăng vua Khải Định, nằm trong quần thể di tích UNESCO công nhận.",
        en: "Emperor Khai Dinh's tomb, part of the UNESCO-listed complex.",
      },
      toaDo: [16.399, 107.59],
      anh: "/images/viet-nam/hue/khai-dinh.webp",
      nguon: [VNT, DI_SAN],
    },
  ],
  mua: [
    {
      tuThang: 1,
      denThang: 4,
      ten: { vi: "mùa khô đầu năm", en: "early dry season" },
      mot: { vi: "Tháng Một tới tháng Tư dễ đi nhất, rồi tháng Tám, tháng Chín.", en: "January to April is easiest, then August and September." },
      nguon: [VNT],
    },
    {
      tuThang: 4,
      denThang: 6,
      ten: { vi: "Festival Huế mùa Hạ", en: "Hue Festival summer season" },
      mot: { vi: "Festival Huế chia bốn mùa; mùa Hạ là cao điểm, có tuần lễ nghệ thuật quốc tế.", en: "Hue Festival runs across four seasons; summer is the peak, with the international arts week." },
      nguon: [FESTIVAL],
    },
  ],
  nguon: [VNT, DI_SAN, NGHI_QUYET_202],
};
