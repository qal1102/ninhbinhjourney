import type { Nguon, Vung } from "../kieu";
import { bao, NGHI_QUYET_202, vietnamTravel } from "../nguon";

const VNT = vietnamTravel(
  "Thành phố Hồ Chí Minh",
  "https://vietnam.travel/places-to-go/southern-vietnam/ho-chi-minh-city",
);
const BUU_DIEN: Nguon = bao(
  "Vietnam Airlines: Bưu điện Trung tâm Sài Gòn",
  "https://www.vietnamairlines.com/at/vi/plan-book/travel/travel-guide/saigon-central-post",
);
const NHA_THO: Nguon = bao(
  "DTiNews: Notre Dame Cathedral regains its historic look after nearly a decade of restoration",
  "https://dtinews.dantri.com.vn/print/20260321191515982.htm",
);

export const TP_HCM: Vung = {
  slug: "tp-hcm",
  ten: { vi: "TP. Hồ Chí Minh", en: "Ho Chi Minh City" },
  tinh: { vi: "TP. Hồ Chí Minh", en: "Ho Chi Minh City" },
  toaDo: [10.7769, 106.7009],
  trangThai: "noi-dung",
  lienKet: "/vung/tp-hcm",
  banSac: {
    mau: { nen: "#1f1f24", chu: "#f2f0ec", nhan: "#f08a3c", phu: "#9aa0a8" },
    hoaTiet: "dong-den",
    chuDan: { vi: "Phố đông, xe đông, đêm vẫn sáng đèn", en: "Busy streets, endless traffic, lights all night" },
  },
  cauChuyen: {
    vi: "Bưu điện Trung tâm xây từ năm 1886 tới 1891, đứng cạnh Nhà thờ Đức Bà đang trùng tu. Đi bộ vài phút là tới phố đi bộ Nguyễn Huệ, thêm chút nữa là chợ Bến Thành. Sáng sớm ăn cơm tấm, ngày ra địa đạo Củ Chi, tối quay về phố. Tháng Mười Hai tới tháng Tư khô ráo, dễ chịu nhất.",
    en: "The Central Post Office went up between 1886 and 1891, next to Notre-Dame Cathedral, now under restoration. A few minutes' walk brings you to Nguyen Hue walking street, a little further to Ben Thanh Market. Broken rice for breakfast, the Cu Chi Tunnels by day, back to the streets at night. December to April is drier and most comfortable.",
  },
  anhChinh: {
    src: "/images/viet-nam/tp-hcm/chinh.webp",
    alt: { vi: "Mặt tiền Bưu điện Trung tâm Sài Gòn", en: "The facade of Saigon Central Post Office" },
  },
  diemHot: [
    {
      slug: "buu-dien",
      ten: { vi: "Bưu điện Trung tâm", en: "Central Post Office" },
      mot: {
        vi: "Xây từ 1886 tới 1891; ngay bên cạnh, Nhà thờ Đức Bà đang trùng tu.",
        en: "Built 1886–1891; next door, Notre-Dame Cathedral is under restoration.",
      },
      toaDo: [10.7799, 106.6999],
      anh: "/images/viet-nam/tp-hcm/buu-dien.webp",
      nguon: [BUU_DIEN, NHA_THO],
    },
    {
      slug: "ben-thanh",
      ten: { vi: "Chợ Bến Thành", en: "Ben Thanh Market" },
      mot: {
        vi: "Khu chợ lâu đời giữa trung tâm, gần phố đi bộ Nguyễn Huệ.",
        en: "The long-standing market in the centre, near Nguyen Hue walking street.",
      },
      toaDo: [10.7725, 106.698],
      anh: "/images/viet-nam/tp-hcm/ben-thanh.webp",
      nguon: [VNT],
    },
    {
      slug: "nguyen-hue",
      ten: { vi: "Phố đi bộ Nguyễn Huệ", en: "Nguyen Hue walking street" },
      mot: {
        vi: "Phố đi bộ từ trụ sở Uỷ ban thành phố ra tới bến Bạch Đằng.",
        en: "A walking street from City Hall down to the Bach Dang waterfront.",
      },
      toaDo: [10.774, 106.7038],
      anh: "/images/viet-nam/tp-hcm/nguyen-hue.webp",
      nguon: [VNT, BUU_DIEN],
    },
    {
      slug: "cu-chi",
      ten: { vi: "Địa đạo Củ Chi", en: "Cu Chi Tunnels" },
      mot: {
        vi: "Hệ thống địa đạo thời chiến ở ngoại thành, đi trong ngày.",
        en: "Wartime tunnels on the city's edge, an easy day trip.",
      },
      toaDo: [11.143, 106.464],
      anh: "/images/viet-nam/tp-hcm/cu-chi.webp",
      nguon: [VNT],
    },
  ],
  mua: [
    {
      tuThang: 12,
      denThang: 4,
      ten: { vi: "mùa khô", en: "dry season" },
      mot: { vi: "Tháng Mười Hai tới tháng Tư khô ráo; mưa từ tháng Năm.", en: "December to April is drier; rain arrives from May." },
      nguon: [VNT],
    },
  ],
  nguon: [VNT, BUU_DIEN, NHA_THO, NGHI_QUYET_202],
};
