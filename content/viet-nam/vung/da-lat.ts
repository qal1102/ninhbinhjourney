import type { Nguon, Vung } from "../kieu";
import { bao, NGHI_QUYET_202, vietnamTravel } from "../nguon";

const VNT = vietnamTravel("Đà Lạt", "https://vietnam.travel/place-to-go/south-central-coast-central-highlands/dalat/");
const GA: Nguon = bao("Nhân Dân: Độc đáo kiến trúc Ga Đà Lạt", "https://nhandan.vn/doc-dao-kien-truc-ga-da-lat-post968689.html");

export const DA_LAT: Vung = {
  slug: "da-lat",
  ten: { vi: "Đà Lạt", en: "Da Lat" },
  tinh: { vi: "Lâm Đồng", en: "Lam Dong" },
  toaDo: [11.9404, 108.4583],
  trangThai: "noi-dung",
  lienKet: "/vung/da-lat",
  banSac: {
    mau: { nen: "#1d3a2c", chu: "#eef3ee", nhan: "#f0a7b8", phu: "#9cc4a8" },
    hoaTiet: "suong-hoa",
    chuDan: { vi: "Thông, sương sớm và hồ giữa phố", en: "Pines, morning mist, a lake in town" },
  },
  cauChuyen: {
    vi: "Đà Lạt nằm trên cao nguyên, sân bay Liên Khương cách phố chừng 30 km. Giữa phố là hồ Xuân Hương, đi bộ một vòng là gặp nhà ga cũ hoàn thành năm 1932. Ra ngoài phố có núi Lang Biang, vườn quốc gia Bidoup – Núi Bà và những trang trại cà phê. Cuối thu dã quỳ vàng rực ven đồi.",
    en: "Da Lat sits on a highland plateau, with Lien Khuong Airport about 30 km from town. Xuan Huong Lake lies at its centre, a short walk from the old railway station completed in 1932. Beyond town are Lang Biang mountain, Bidoup – Nui Ba National Park and coffee farms. In late autumn wild sunflowers turn the hillsides yellow.",
  },
  anhChinh: {
    src: "/images/viet-nam/da-lat/chinh.webp",
    alt: { vi: "Hồ Xuân Hương giữa phố Đà Lạt", en: "Xuan Huong Lake in the centre of Da Lat" },
  },
  diemHot: [
    {
      slug: "ho-xuan-huong",
      ten: { vi: "Hồ Xuân Hương", en: "Xuan Huong Lake" },
      mot: {
        vi: "Hồ nằm giữa trung tâm thành phố, quanh hồ có đường đi bộ.",
        en: "The lake at the heart of town, ringed by a walking path.",
      },
      toaDo: [11.942, 108.445],
      anh: "/images/viet-nam/da-lat/xuan-huong.webp",
      nguon: [VNT],
    },
    {
      slug: "ga-da-lat",
      ten: { vi: "Ga Đà Lạt", en: "Da Lat Railway Station" },
      mot: {
        vi: "Nhà ga hoàn thành năm 1932, nay là di tích quốc gia; có tàu ngắn chạy ra Trại Mát.",
        en: "Completed in 1932 and now a national monument; a short train still runs to Trai Mat.",
      },
      toaDo: [11.9415, 108.4545],
      anh: "/images/viet-nam/da-lat/ga.webp",
      nguon: [GA, VNT],
    },
    {
      slug: "lang-biang",
      ten: { vi: "Núi Lang Biang", en: "Lang Biang Mountain" },
      mot: {
        vi: "Ngọn núi phía bắc thành phố, lên đỉnh nhìn xuống cả cao nguyên.",
        en: "The mountain north of town, with the whole plateau below its summit.",
      },
      toaDo: [12.047, 108.44],
      anh: "/images/viet-nam/da-lat/lang-biang.webp",
      nguon: [VNT],
    },
  ],
  mua: [
    {
      tuThang: 11,
      denThang: 11,
      ten: { vi: "dã quỳ", en: "wild sunflowers" },
      mot: { vi: "Cuối thu dã quỳ nở vàng dọc các triền đồi.", en: "In late autumn wild sunflowers bloom along the hills." },
      nguon: [VNT],
    },
    {
      tuThang: 12,
      denThang: 3,
      ten: { vi: "mùa khô", en: "dry season" },
      mot: { vi: "Tháng Mười Hai tới tháng Ba khô ráo, dễ đi nhất.", en: "December to March is dry and the easiest time to visit." },
      nguon: [VNT],
    },
  ],
  nguon: [VNT, GA, NGHI_QUYET_202],
};
