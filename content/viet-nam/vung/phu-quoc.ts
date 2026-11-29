import type { Nguon, Vung } from "../kieu";
import { bao, NGHI_QUYET_202, vietnamTravel } from "../nguon";

const VNT = vietnamTravel("Phú Quốc", "https://vietnam.travel/places-to-go/southern-vietnam/phu-quoc");
const CAP_TREO: Nguon = bao(
  "Doppelmayr: The 3S gondola lift Hòn Thơm in Vietnam links two islands",
  "https://newsroom.doppelmayr.com/en/doppelmayr/news/the-3s-gondola-lift-h%C3%B2n-th%C6%A1m-in-vietnam-links-two-islands",
);
const CAP_TREO_KY_LUC: Nguon = bao(
  "Báo Pháp luật Việt Nam: Tuyến cáp treo dài nhất thế giới chính thức khai trương tại Phú Quốc",
  "https://baophapluat.vn/tuyen-cap-treo-dai-nhat-the-gioi-chinh-thuc-khai-truong-tai-phu-quoc-post269339.html",
);
const DINH_CAU: Nguon = bao(
  "Sun Paradise Land: Đi Dinh Cậu kết hợp chợ đêm Phú Quốc",
  "https://sunparadiseland.com/SunParadiseLandPhuQuoc/tin-tuc/di-dinh-cau-ket-hop-cho-dem-phu-quoc-lich-trinh-va-trai-nghiem-moi-nhat-25736",
);

export const PHU_QUOC: Vung = {
  slug: "phu-quoc",
  ten: { vi: "Phú Quốc", en: "Phu Quoc" },
  tinh: { vi: "An Giang (đặc khu Phú Quốc)", en: "An Giang (Phu Quoc special zone)" },
  toaDo: [10.2899, 103.984],
  trangThai: "noi-dung",
  lienKet: "/vung/phu-quoc",
  banSac: {
    mau: { nen: "#0b2d4a", chu: "#eef6fb", nhan: "#f29b52", phu: "#5fb3d9" },
    hoaTiet: "hoang-hon",
    chuDan: { vi: "Cát trắng, nước mắm, mặt trời lặn xuống biển", en: "White sand, fish sauce, the sun sinking into the sea" },
  },
  cauChuyen: {
    vi: "Phú Quốc là khu dự trữ sinh quyển thế giới từ năm 2006. Phía nam đảo có Bãi Sao cát trắng mịn, từ An Thới có cáp treo vượt biển ra Hòn Thơm. Chiều về Dương Đông ngắm mặt trời lặn ở Dinh Cậu, tối ra chợ đêm, mua nước mắm, hạt tiêu làm quà. Tháng Mười Một tới tháng Tư biển lặng, trời trong.",
    en: "Phu Quoc has been a UNESCO Biosphere Reserve since 2006. In the south lies Sao Beach with its powder-white sand, and from An Thoi a cable car crosses the sea to Hon Thom. In the late afternoon head to Duong Dong for sunset at Dinh Cau, then the night market for fish sauce and pepper to take home. November to April brings calm seas and clear skies.",
  },
  anhChinh: {
    src: "/images/viet-nam/phu-quoc/chinh.webp",
    alt: { vi: "Hoàng hôn trên biển Phú Quốc", en: "Sunset over the sea at Phu Quoc" },
  },
  diemHot: [
    {
      slug: "bai-sao",
      ten: { vi: "Bãi Sao", en: "Sao Beach" },
      mot: {
        vi: "Bãi cát trắng mịn ở phía nam đảo, nước trong và lặng vào mùa khô.",
        en: "Powder-white sand in the south of the island, clear calm water in the dry season.",
      },
      toaDo: [10.057, 104.037],
      anh: "/images/viet-nam/phu-quoc/bai-sao.webp",
      nguon: [VNT],
    },
    {
      slug: "cap-treo-hon-thom",
      ten: { vi: "Cáp treo Hòn Thơm", en: "Hon Thom cable car" },
      mot: {
        vi: "Tuyến cáp treo ba dây dài 7.899,9 m vượt biển từ An Thới ra Hòn Thơm.",
        en: "A 7,899.9 m tri-cable line crossing the sea from An Thoi to Hon Thom.",
      },
      toaDo: [10.025, 104.01],
      anh: "/images/viet-nam/phu-quoc/hon-thom.webp",
      nguon: [CAP_TREO, CAP_TREO_KY_LUC, VNT],
    },
    {
      slug: "dinh-cau",
      ten: { vi: "Dinh Cậu", en: "Dinh Cau" },
      mot: {
        vi: "Miếu trên ghềnh đá giữa Dương Đông, chiều ngắm hoàng hôn rồi sang chợ đêm.",
        en: "A shrine on the rocks in Duong Dong; sunset here, then the night market.",
      },
      toaDo: [10.217, 103.956],
      anh: "/images/viet-nam/phu-quoc/dinh-cau.webp",
      nguon: [DINH_CAU, VNT],
    },
  ],
  mua: [
    {
      tuThang: 11,
      denThang: 4,
      ten: { vi: "mùa khô", en: "dry season" },
      mot: { vi: "Tháng Mười Một tới tháng Tư biển lặng, trời trong.", en: "November to April brings calm seas and clear skies." },
      nguon: [VNT],
    },
  ],
  nguon: [VNT, NGHI_QUYET_202],
};
