import type { Nguon, Vung } from "../kieu";
import { bao, NGHI_QUYET_202, unesco, vietnamTravel } from "../nguon";

const VNT = vietnamTravel("Đà Nẵng", "https://vietnam.travel/places-to-go/central-vietnam/da-nang");
const HOI_AN = unesco("Hoi An Ancient Town", 948);
const MY_SON = unesco("My Son Sanctuary", 949);
const MY_SON_DN: Nguon = bao(
  "Danang Fantasticity (Sở Du lịch Đà Nẵng): Khu đền tháp Mỹ Sơn",
  "https://danangfantasticity.com/en/khu-den-thap-my-son",
);
const DI_TICH_DN: Nguon = bao(
  "Danang Fantasticity (Sở Du lịch Đà Nẵng): Trải nghiệm nền văn hoá và di sản phong phú",
  "https://danangfantasticity.com/en/tan-huong-diem-tham-quan/trai-nghiem-nen-van-hoa-va-di-san-phong-phu",
);
const DEM_RAM: Nguon = bao(
  "Danang Fantasticity (Sở Du lịch Đà Nẵng): Đêm rằm phố cổ",
  "https://danangfantasticity.com/en/dem-nguoc/dem-ram-pho-co",
);
const DIFF: Nguon = bao(
  "Cục Du lịch Quốc gia: Lễ hội pháo hoa quốc tế Đà Nẵng DIFF 2026",
  "https://vietnam.travel/vi/things-to-do/festival-event/da-nang-international-fireworks-festival-diff-2026",
);

export const HOI_AN_DA_NANG: Vung = {
  slug: "hoi-an-da-nang",
  ten: { vi: "Hội An – Đà Nẵng", en: "Hoi An – Da Nang" },
  tinh: { vi: "Đà Nẵng", en: "Da Nang" },
  toaDo: [15.95, 108.2],
  trangThai: "noi-dung",
  lienKet: "/vung/hoi-an-da-nang",
  banSac: {
    mau: { nen: "#4a2a10", chu: "#fbefd6", nhan: "#e8b84a", phu: "#e0574a" },
    hoaTiet: "den-long",
    chuDan: { vi: "Phố đèn lồng, biển dài, tháp Chăm", en: "Lantern streets, long beaches, Cham towers" },
  },
  cauChuyen: {
    vi: "Từ năm 2025, Hội An và Mỹ Sơn cùng thuộc thành phố Đà Nẵng mới, gộp hai di sản thế giới vào một vùng. Phố cổ Hội An giữ nguyên nếp thương cảng xưa; đêm 14 âm lịch hằng tháng, phố tắt đèn điện, chỉ còn đèn lồng và hoa đăng trên sông Hoài. Lên phía bắc là Đà Nẵng: Cầu Vàng trên núi Bà Nà, Ngũ Hành Sơn, mùa hè có lễ hội pháo hoa bên sông Hàn.",
    en: "Since 2025 Hoi An and My Son both belong to the new city of Da Nang, putting two World Heritage sites in one region. Hoi An's old town keeps the shape of a historic trading port; on the 14th night of every lunar month the electric lights go off, leaving only lanterns and floating candles on the Hoai River. North is Da Nang: the Golden Bridge on Ba Na Hills, the Marble Mountains, and a summer fireworks festival on the Han River.",
  },
  anhChinh: {
    src: "/images/viet-nam/hoi-an-da-nang/chinh.webp",
    alt: { vi: "Đèn lồng trên phố cổ Hội An", en: "Lanterns over a street in Hoi An's old town" },
  },
  diemHot: [
    {
      slug: "pho-co-hoi-an",
      ten: { vi: "Phố cổ Hội An", en: "Hoi An Ancient Town" },
      mot: {
        vi: "Thương cảng xưa, di sản thế giới từ năm 1999; đêm rằm phố chỉ thắp đèn lồng.",
        en: "A historic trading port, World Heritage since 1999; on full-moon nights only lanterns light the streets.",
      },
      toaDo: [15.877, 108.326],
      anh: "/images/viet-nam/hoi-an-da-nang/hoi-an.webp",
      nguon: [HOI_AN, DEM_RAM],
    },
    {
      slug: "my-son",
      ten: { vi: "Thánh địa Mỹ Sơn", en: "My Son Sanctuary" },
      mot: {
        vi: "Đền tháp Chăm Pa dựng dần suốt chín thế kỷ trong một thung lũng kín.",
        en: "Cham temple towers built over nine centuries in an enclosed valley.",
      },
      toaDo: [15.764, 108.124],
      anh: "/images/viet-nam/hoi-an-da-nang/my-son.webp",
      nguon: [MY_SON, MY_SON_DN],
    },
    {
      slug: "cau-vang",
      ten: { vi: "Cầu Vàng, Bà Nà", en: "Golden Bridge, Ba Na Hills" },
      mot: {
        vi: "Cây cầu vàng đỡ bởi hai bàn tay đá khổng lồ trên núi Bà Nà.",
        en: "A golden walkway held up by two giant stone hands on Ba Na Hills.",
      },
      toaDo: [15.995, 107.9965],
      anh: "/images/viet-nam/hoi-an-da-nang/cau-vang.webp",
      nguon: [VNT],
    },
    {
      slug: "ngu-hanh-son",
      ten: { vi: "Ngũ Hành Sơn", en: "Marble Mountains" },
      mot: {
        vi: "Cụm núi đá giữa thành phố, di tích quốc gia đặc biệt của Đà Nẵng.",
        en: "A cluster of marble hills in the city, one of Da Nang's special national monuments.",
      },
      toaDo: [16.004, 108.263],
      anh: "/images/viet-nam/hoi-an-da-nang/ngu-hanh-son.webp",
      nguon: [VNT, DI_TICH_DN],
    },
  ],
  mua: [
    {
      tuThang: 2,
      denThang: 8,
      ten: { vi: "mùa nắng", en: "dry season" },
      mot: { vi: "Tháng Hai tới tháng Tám nắng ráo, biển đẹp.", en: "February to August is dry, with the best beach days." },
      nguon: [VNT],
    },
    {
      tuThang: 6,
      denThang: 7,
      ten: { vi: "lễ hội pháo hoa", en: "fireworks festival" },
      mot: { vi: "Lễ hội pháo hoa quốc tế bắn trên sông Hàn vào mùa hè.", en: "The international fireworks festival lights up the Han River in summer." },
      nguon: [DIFF],
    },
  ],
  nguon: [VNT, HOI_AN, MY_SON, DEM_RAM, NGHI_QUYET_202],
};
