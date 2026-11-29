import type { Nguon, Vung } from "../kieu";
import { bao, NGHI_QUYET_202, unesco, vietnamTravel } from "../nguon";

const VNT = vietnamTravel("Hạ Long", "https://vietnam.travel/place-to-go/red-river-delta/ha-long/");
const DI_SAN = unesco("Ha Long Bay – Cat Ba Archipelago", 672);
const MO_RONG: Nguon = bao(
  "Cục Du lịch Quốc gia: Ha Long Bay – Cat Ba Archipelago recognised as UNESCO's World Natural Heritage",
  "https://vietnam.travel/node/1563",
);
const SUNG_SOT: Nguon = bao(
  "Vietnam Airlines: Hang Sửng Sốt",
  "https://www.vietnamairlines.com/ca/vi/plan-book/travel/travel-guide/sung-sot-cave",
);
const TI_TOP: Nguon = bao(
  "Vietnamtourism.com: Đảo Ti Tốp, leo lên điểm ngắm cảnh vịnh Hạ Long",
  "https://www.vietnamtourism.com/vi/dao-ti-top-leo-len-diem-ngam-canh-vinh-ha-long-va-bai-bien",
);

export const HA_LONG: Vung = {
  slug: "ha-long",
  ten: { vi: "Hạ Long", en: "Ha Long" },
  tinh: { vi: "Quảng Ninh", en: "Quang Ninh" },
  toaDo: [20.91, 107.0839],
  trangThai: "noi-dung",
  lienKet: "/vung/ha-long",
  banSac: {
    mau: { nen: "#0f3b3e", chu: "#e8f3f0", nhan: "#7cc6b8", phu: "#a7a9a4" },
    hoaTiet: "nui-nuoc",
    chuDan: { vi: "Hơn nghìn hòn đảo đá vôi giữa biển", en: "Over a thousand limestone islands at sea" },
  },
  cauChuyen: {
    vi: "Năm 2023, UNESCO mở rộng di sản vịnh Hạ Long sang quần đảo Cát Bà, gộp thành một vùng 1.133 đảo lớn nhỏ. Từ Hà Nội đi đường bộ chừng hai tiếng rưỡi, rồi xuống tàu ở Tuần Châu hay Bãi Cháy. Ngủ đêm trên vịnh, sáng chèo kayak vào hang, chiều ghé làng chài. Mùa thu và mùa xuân trời trong, biển lặng nhất.",
    en: "In 2023 UNESCO extended the Ha Long Bay heritage site to the Cat Ba Archipelago, together 1,133 islands and islets. It is about two and a half hours by road from Hanoi, then onto a boat at Tuan Chau or Bai Chay. Sleep on the bay, kayak into caves in the morning, call at a fishing village in the afternoon. Autumn and spring bring the clearest skies and calmest water.",
  },
  anhChinh: {
    src: "/images/viet-nam/ha-long/chinh.webp",
    alt: { vi: "Núi đá vôi nhô lên giữa vịnh Hạ Long", en: "Limestone karsts rising from Ha Long Bay" },
  },
  diemHot: [
    {
      slug: "sung-sot",
      ten: { vi: "Hang Sửng Sốt", en: "Sung Sot Cave" },
      mot: {
        vi: "Hang rộng trên đảo Bồ Hòn, chỉ đến được bằng thuyền.",
        en: "A vast cave on Bo Hon Island, reachable only by boat.",
      },
      toaDo: [20.8575, 107.0919],
      anh: "/images/viet-nam/ha-long/sung-sot.webp",
      nguon: [SUNG_SOT],
    },
    {
      slug: "ti-top",
      ten: { vi: "Đảo Ti Tốp", en: "Ti Top Island" },
      mot: {
        vi: "Leo chừng 400 bậc lên đỉnh là thấy trọn vịnh; dưới chân có bãi tắm.",
        en: "About 400 steps to the top for the whole bay; a swimming beach below.",
      },
      toaDo: [20.8616, 107.0806],
      anh: "/images/viet-nam/ha-long/ti-top.webp",
      nguon: [TI_TOP],
    },
    {
      slug: "cat-ba",
      ten: { vi: "Quần đảo Cát Bà", en: "Cat Ba Archipelago" },
      mot: {
        vi: "Phần di sản mở rộng năm 2023, gồm phần lớn vườn quốc gia Cát Bà.",
        en: "The 2023 extension of the heritage site, taking in most of Cat Ba National Park.",
      },
      toaDo: [20.76, 107.07],
      anh: "/images/viet-nam/ha-long/cat-ba.webp",
      nguon: [DI_SAN, MO_RONG],
    },
  ],
  mua: [
    {
      tuThang: 9,
      denThang: 11,
      ten: { vi: "biển lặng mùa thu", en: "calm autumn seas" },
      mot: { vi: "Tháng Chín tới tháng Mười Một trời trong, đi tàu êm.", en: "September to November brings clear days for cruising." },
      nguon: [VNT],
    },
  ],
  luongKhach: [
    {
      so: 21_000_000,
      donVi: "luot",
      ky: "2025 (ước)",
      phamVi: { vi: "cả tỉnh Quảng Ninh", en: "all of Quang Ninh province" },
      nguon: bao(
        "VCCI: Quảng Ninh khẳng định vị thế điểm đến du lịch bốn mùa",
        "https://vcci.com.vn/en/news/quang-ninh-khang-dinh-vi-the-diem-den-du-lich-bon-mua",
      ),
    },
  ],
  nguon: [VNT, DI_SAN, MO_RONG, NGHI_QUYET_202],
};
