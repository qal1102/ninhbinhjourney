import type { Nguon, Vung } from "../kieu";
import { bao, NGHI_QUYET_202, unesco } from "../nguon";

/**
 * Ninh Bình là vùng duy nhất vận hành thật. Chữ lấy từ `content/destinations.ts`
 * (đã kiểm nguồn), ảnh dùng lại `public/images/destinations`.
 */
const TRANG_AN = unesco("Trang An Landscape Complex", 1438);
const HUONG_DAN_QUOC_GIA: Nguon = bao(
  "Cục Du lịch Quốc gia Việt Nam: Ninh Binh",
  "https://vietnamtourism.gov.vn/en/post/20581",
);
const DU_LICH_NINH_BINH: Nguon = bao(
  "Cục Du lịch Quốc gia Việt Nam: Bai Dinh Pagoda",
  "https://vietnamtourism.gov.vn/en/post/15633",
);
const TAM_CHUC: Nguon = bao(
  "VietnamPlus: Tam Chuc Pagoda, ancient beauty amidst majestic scenery",
  "https://en.vietnamplus.vn/tam-chuc-pagoda-ancient-beauty-amidst-majestic-scenery-post166820.vnp",
);
const LUA_CHIN: Nguon = bao("VnExpress: Mùa vàng ở Tam Cốc", "https://vnexpress.net/mua-vang-o-tam-coc-4612493.html");
const HOA_SUNG: Nguon = bao("Đại Đoàn Kết: Tam Cốc mộng mị mùa hoa súng", "https://daidoanket.vn/tam-coc-mong-mi-mua-hoa-sung.html");

export const NINH_BINH: Vung = {
  slug: "ninh-binh",
  ten: { vi: "Ninh Bình", en: "Ninh Binh" },
  tinh: { vi: "Ninh Bình", en: "Ninh Binh" },
  toaDo: [20.25, 105.92],
  trangThai: "van-hanh",
  lienKet: "/ninh-binh",
  banSac: {
    mau: { nen: "#183f34", chu: "#f4efe3", nhan: "#d6a84a", phu: "#8fae9a" },
    hoaTiet: "thuyen-hang",
    chuDan: { vi: "Ngồi thuyền luồn hang giữa núi đá vôi", en: "By rowing boat, through caves in the karst" },
  },
  cauChuyen: {
    vi: "Núi đá vôi hàng triệu năm tuổi, trong hang còn dấu vết người tiền sử, ven sông có đền cổ: vì thế UNESCO công nhận Tràng An là di sản kép. Hơn nghìn năm trước, Hoa Lư là kinh đô nước Đại Cồ Việt. Thuyền chèo tay đưa khách qua hang ở Tràng An, qua đồng lúa ở Tam Cốc; cuối tháng Năm lúa chín, cuối tháng Mười hoa súng phủ hồng sông Ngô Đồng.",
    en: "Limestone millions of years old, caves with traces of prehistoric people, old temples on the riverbanks: that is why UNESCO lists Trang An for both nature and culture. More than a thousand years ago Hoa Lu was the capital of Dai Co Viet. Rowing boats carry visitors through the caves of Trang An and the rice fields of Tam Coc; the rice ripens in late May, and from late October water lilies turn the Ngo Dong River pink.",
  },
  anhChinh: {
    src: "/images/destinations/trang-an.jpg",
    alt: { vi: "Thuyền trên mặt nước giữa núi đá vôi Tràng An", en: "Boats on calm water among the Trang An karsts" },
  },
  diemHot: [
    {
      slug: "trang-an",
      ten: { vi: "Tràng An", en: "Trang An" },
      mot: {
        vi: "Thuyền chèo tay qua thung nước, hang xuyên núi và những đền phủ cổ.",
        en: "Rowing boats through flooded valleys, water caves and old shrines.",
      },
      toaDo: [20.2503, 105.897],
      anh: "/images/destinations/trang-an.jpg",
      nguon: [TRANG_AN],
    },
    {
      slug: "tam-coc-bich-dong",
      ten: { vi: "Tam Cốc – Bích Động", en: "Tam Coc – Bich Dong" },
      mot: {
        vi: "Dòng Ngô Đồng đi qua đồng lúa và ba hang núi, xong ghé chùa trên sườn đá.",
        en: "The Ngo Dong River slips through rice fields and three caves, then a pagoda on the hillside.",
      },
      toaDo: [20.2169, 105.9368],
      anh: "/images/destinations/tam-coc.jpg",
      nguon: [HUONG_DAN_QUOC_GIA, TRANG_AN],
    },
    {
      slug: "bai-dinh",
      ten: { vi: "Chùa Bái Đính", en: "Bai Dinh Pagoda" },
      mot: {
        vi: "Chùa cổ trên núi, chùa mới dưới chân; khuôn viên rộng, nên đi xe điện.",
        en: "An old temple on the hill, new halls below; the grounds are vast, so take the electric cart.",
      },
      toaDo: [20.2768, 105.8656],
      anh: "/images/destinations/bai-dinh.jpg",
      nguon: [DU_LICH_NINH_BINH],
    },
    {
      slug: "hoa-lu",
      ten: { vi: "Cố đô Hoa Lư", en: "Hoa Lu Ancient Capital" },
      mot: {
        vi: "Đền vua Đinh, đền vua Lê nằm giữa vòng núi đá của kinh đô thế kỷ X.",
        en: "The temples of King Dinh and King Le inside the limestone ring of a tenth-century capital.",
      },
      toaDo: [20.2845, 105.9082],
      anh: "/images/destinations/hoa-lu-ancient-capital.png",
      nguon: [HUONG_DAN_QUOC_GIA, TRANG_AN],
    },
    {
      slug: "tam-chuc",
      ten: { vi: "Tam Chúc", en: "Tam Chuc" },
      mot: {
        vi: "Quần thể chùa rất lớn bên hồ; từ năm 2025 thuộc tỉnh Ninh Bình mới.",
        en: "A vast lakeside pagoda complex, part of the enlarged Ninh Binh province since 2025.",
      },
      toaDo: [20.5579, 105.7817],
      anh: "/images/destinations/tam-chuc.jpg",
      nguon: [TAM_CHUC, NGHI_QUYET_202],
    },
  ],
  mua: [
    {
      tuThang: 5,
      denThang: 6,
      ten: { vi: "lúa chín Tam Cốc", en: "ripe rice at Tam Coc" },
      mot: { vi: "Lúa Tam Cốc chín từ giữa tháng Năm, có năm sang tháng Sáu.", en: "Tam Coc's rice ripens from mid-May, some years into June." },
      nguon: [LUA_CHIN],
    },
    {
      tuThang: 10,
      denThang: 12,
      ten: { vi: "hoa súng", en: "water lilies" },
      mot: { vi: "Hoa súng nở rộ trên sông Ngô Đồng từ cuối tháng Mười tới đầu tháng Mười Hai.", en: "Water lilies crowd the Ngo Dong River from late October to early December." },
      nguon: [HOA_SUNG],
    },
  ],
  nguon: [TRANG_AN, HUONG_DAN_QUOC_GIA, NGHI_QUYET_202],
};
