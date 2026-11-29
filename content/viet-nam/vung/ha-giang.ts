import type { Nguon, Vung } from "../kieu";
import { bao, NGHI_QUYET_202, vietnamTravel } from "../nguon";

const VNT = vietnamTravel("Hà Giang", "https://vietnam.travel/places-to-go/northern-vietnam/ha-giang");
const GEOPARK: Nguon = bao(
  "UNESCO Global Geoparks: Dong Van Karst Plateau",
  "https://en.unesco.org/global-geoparks/dong-van-karst",
);
const GEOPARK_VN: Nguon = bao(
  "VietNamNet: Dong Van Karst Plateau, a UNESCO-recognised global geopark",
  "https://vietnamnet.vn/en/dong-van-karst-plateau-a-unesco-recognized-global-geopark-E203001.html",
);
const LOOP: Nguon = bao(
  "VnExpress International: The Ha Giang loop, top experiences on a 350-km road trip",
  "https://e.vnexpress.net/news/travel/places/the-ha-giang-loop-top-experiences-on-a-350-km-road-trip-4864005.html",
);
const HOANG_SU_PHI: Nguon = bao(
  "VnExpress: Cung đường lúa tháng 10 ở Hoàng Su Phì",
  "https://vnexpress.net/cung-duong-lua-thang-10-o-hoang-su-phi-3287795.html",
);

export const HA_GIANG: Vung = {
  slug: "ha-giang",
  ten: { vi: "Hà Giang", en: "Ha Giang" },
  tinh: { vi: "Tuyên Quang", en: "Tuyen Quang" },
  toaDo: [23.05, 105.2],
  trangThai: "noi-dung",
  lienKet: "/vung/ha-giang",
  banSac: {
    mau: { nen: "#2b2f33", chu: "#f3ede4", nhan: "#e0564c", phu: "#e7a6c0" },
    hoaTiet: "deo",
    chuDan: { vi: "Đá xám, đèo cao, sông Nho Quế dưới vực", en: "Grey stone, high passes, the Nho Que far below" },
  },
  cauChuyen: {
    vi: "Từ Hà Nội đi đường bộ chừng sáu, bảy tiếng là lên tới Hà Giang. Phần đông khách chạy xe máy trọn một vòng, qua đèo Mã Pì Lèng, nơi con đường men vách núi ngay trên sông Nho Quế. Cao nguyên đá Đồng Văn là công viên địa chất toàn cầu đầu tiên của Việt Nam, UNESCO công nhận từ năm 2010. Tháng Chín ruộng bậc thang chín vàng, tháng Mười, tháng Mười Một tam giác mạch nở hồng sườn đồi.",
    en: "Ha Giang is six or seven hours by road from Hanoi. Most visitors ride the full loop by motorbike, over the Ma Pi Leng Pass where the road clings to the cliff above the Nho Que River. The Dong Van Karst Plateau became Vietnam's first UNESCO Global Geopark in 2010. Terraced rice turns gold in September; in October and November buckwheat flowers colour the slopes pink.",
  },
  anhChinh: {
    src: "/images/viet-nam/ha-giang/chinh.webp",
    alt: { vi: "Đèo Mã Pì Lèng uốn quanh vách núi đá", en: "The Ma Pi Leng Pass winding along the limestone cliffs" },
  },
  diemHot: [
    {
      slug: "ma-pi-leng",
      ten: { vi: "Đèo Mã Pì Lèng", en: "Ma Pi Leng Pass" },
      mot: {
        vi: "Con đường men vách đá, nhìn thẳng xuống dòng Nho Quế xanh ngắt.",
        en: "A road cut into the cliff, looking straight down on the jade-green Nho Que.",
      },
      toaDo: [23.242, 105.414],
      anh: "/images/viet-nam/ha-giang/ma-pi-leng.webp",
      nguon: [VNT, LOOP],
    },
    {
      slug: "lung-cu",
      ten: { vi: "Cột cờ Lũng Cú", en: "Lung Cu Flag Tower" },
      mot: {
        vi: "Leo chừng 200 bậc lên cột cờ gần điểm cực Bắc.",
        en: "Around 200 steps up to the flag tower near the country's northern tip.",
      },
      toaDo: [23.3636, 105.3164],
      anh: "/images/viet-nam/ha-giang/lung-cu.webp",
      nguon: [VNT, LOOP],
    },
    {
      slug: "dong-van",
      ten: { vi: "Cao nguyên đá Đồng Văn", en: "Dong Van Karst Plateau" },
      mot: {
        vi: "Công viên địa chất toàn cầu UNESCO từ năm 2010, đá vôi phủ phần lớn mặt đất.",
        en: "A UNESCO Global Geopark since 2010, with limestone covering most of the land.",
      },
      toaDo: [23.278, 105.362],
      anh: "/images/viet-nam/ha-giang/dong-van.webp",
      nguon: [GEOPARK, GEOPARK_VN],
    },
    {
      slug: "hoang-su-phi",
      ten: { vi: "Ruộng bậc thang Hoàng Su Phì", en: "Hoang Su Phi rice terraces" },
      mot: {
        vi: "Ruộng bậc thang trùm kín sườn núi, lúa chín vàng quanh tháng Mười.",
        en: "Terraces wrapping whole mountainsides, the rice ripening gold around October.",
      },
      toaDo: [22.747, 104.68],
      anh: "/images/viet-nam/ha-giang/hoang-su-phi.webp",
      nguon: [HOANG_SU_PHI],
    },
  ],
  mua: [
    {
      tuThang: 9,
      denThang: 10,
      ten: { vi: "lúa chín", en: "golden rice" },
      mot: { vi: "Ruộng bậc thang chín vàng từ tháng Chín.", en: "The terraces turn gold from September." },
      nguon: [VNT, HOANG_SU_PHI],
    },
    {
      tuThang: 10,
      denThang: 11,
      ten: { vi: "tam giác mạch", en: "buckwheat flowers" },
      mot: { vi: "Tam giác mạch nở từ tháng Mười tới tháng Mười Một.", en: "Buckwheat blooms from October to November." },
      nguon: [VNT],
    },
  ],
  nguon: [VNT, GEOPARK, GEOPARK_VN, NGHI_QUYET_202],
};
