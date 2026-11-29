# Kế hoạch: du lịch Việt Nam nhiều vùng (VN)

Chủ dự án duyệt 28/11/2026, đổi scope cùng ngày: từ ERP một vùng Ninh Bình lên trang du lịch Việt Nam nhiều vùng, mỗi vùng có màn theo dõi trong ERP. Tệp này là **bản thiết kế đủ để làm**: phiên sau đọc mục 0, rồi làm theo thứ tự ở mục 3. Trạng thái từng đợt ghi ở `docs/HANDOFF.md` (mục A, C, F), không ghi ở đây. Sửa thiết kế thì sửa thẳng tệp này.

## 0. Phiên mới vào: làm gì trước

1. Đọc `docs/HANDOFF.md` mục B (luật) và mục C (đợt VN nào đang dở).
2. Đọc tệp này mục 1, 2 rồi đúng mục của đợt sắp làm.
3. Trước khi đụng route, metadata, `redirect`: đọc `node_modules/next/dist/docs/01-app/` phần tương ứng (Next 16.4, khác dữ liệu huấn luyện).
4. Viết chữ tiếng Việt: dùng skill `viet-tieng-viet`. Làm giao diện: đọc `docs/reference/UI_UX_RULES.md`, `docs/reference/REFERENCE_SITE_ANALYSIS.md`, dùng skill `frontend-design`.
5. Kiểm giao diện ở máy: `npm run build` rồi `npx next start -p 3200`, chụp bằng Edge ở 390px và 1440px, cả giảm chuyển động; tự mở ảnh ra xem, xong thì xoá ảnh. `next dev` hay 404 trang ERP con.

## 1. Chủ dự án muốn gì (lời 28/11)

- Trang chính là **câu chuyện du lịch Việt Nam**: kéo xuống hay bấm là sang vùng khác, bản sắc vùng ấy hiện lên. Ví dụ chủ dự án nêu: Ninh Bình danh thắng, văn hoá; Hà Giang ruộng bậc thang, cung đường Hà Giang Loop; Hà Nội nghìn năm văn hiến, cà phê đường tàu, tượng vua Lý Thái Tổ.
- Mỗi vùng: tình trạng du lịch, điểm đang hot, **khách đánh giá trên các nền tảng ra sao**. Đánh giá đặt **ở trang chính, không đưa vào ERP**.
- Bấm Ninh Bình: ra các điểm đã có. Bấm vùng khác: ra trang vùng; trong ERP có màn theo dõi vùng ấy.
- Giao diện **không được trông như AI làm**: phải đẹp, hợp lý, có chuyển động, cảm giác được thiết kế thật.

## 2. Đã chốt

| Điểm | Quyết định |
|---|---|
| Trang chủ | `/` thành câu chuyện Việt Nam. Trang Ninh Bình hiện tại dời sang `/ninh-binh`. Các đường dẫn khác (`/dau`, `/q`, `/packages`, `/destination`, `/checkout`, `/so-dau`, `/erp`…) giữ nguyên để QR và sổ dấu đã dán vẫn chạy |
| Vùng (chủ dự án để em chọn) | Chín vùng, Bắc vào Nam: `ha-giang`, `ha-noi`, `ha-long`, `ninh-binh`, `hue`, `hoi-an-da-nang`, `da-lat`, `tp-hcm`, `phu-quoc` |
| ERP vùng khác | **Theo dõi**, không vận hành: điểm hot, điểm đánh giá, khen chê theo chủ đề, mùa, lượng khách có nguồn. Không bán vé, không nhân viên. Ninh Bình giữ ERP đầy đủ như cũ. Lõi vẫn một tenant |
| Lượng khách | Chỉ hiện số đã công bố (Sở Du lịch, Cục Du lịch, báo lớn dẫn số chính thức) kèm nguồn và kỳ. Không có thì không hiện ô ấy. Không sinh số mẫu (HANDOFF B.9) |
| Đánh giá | Google Maps + Tripadvisor qua Apify, gói miễn phí. **Sửa 29/11: mỗi ngày một lần** (đo lượt thật: Google ~0,0006 USD/lời, Tripadvisor ~0,004 USD/lời; hai lần/ngày dễ vượt 5 USD miễn phí, mà dự án không được tốn một xu). Trang ghi "cập nhật lúc …", không gọi là thời gian thực |
| Tên làm việc | Hành trình Việt Nam / Vietnam Journey. Tên nằm một chỗ: `content/viet-nam/thuong-hieu.ts` |
| Tỉnh sau sáp nhập 2025 | Gọi vùng bằng tên điểm đến. Tên tỉnh chỉ ghi kèm khi đã tra theo địa giới mới (xem mục 4) |
| Bản đồ Việt Nam | **Bắt buộc** hiện Quần đảo Hoàng Sa và Quần đảo Trường Sa, ghi tên tiếng Việt; che nhãn tên nước ngoài của bản đồ nền nếu có ("Paracel", "Spratly", "Xisha", "Nansha"…) |
| Song ngữ | Việt và Anh, theo `lib/ngon-ngu.ts` (`?lang=` thắng, rồi cookie). **Không đổi tên khoá cookie `ninh-binh-lang`**: đổi là khách mất lựa chọn ngôn ngữ đã lưu |
| PR #1 `danh-gia-ngoai` | Giữ phần máy, bỏ phần giao diện. Chi tiết mục 7 |

### Ba điểm chủ dự án quyết 28/11 (làm sau phần cổng)

1. **Thẻ quốc tế: giả lập**, giống luồng QR (HANDOFF B.12). Không gọi cổng thật, không lưu số thẻ.
2. **Zalo mini app: làm.** Mã trong repo; tài khoản Zalo, app ID, gửi duyệt là việc chủ dự án.
3. **Giảm vé khi mặc cổ phục** ở Tràng An, Bái Đính. Hoa Lư chỉ có dấu, "không bán vé tại đây" (HANDOFF B.6).

## 3. Thứ tự làm

| Mã | Việc | Phụ thuộc | Mục |
|---|---|---|---|
| VN-01 | Dữ liệu chín vùng (tra nguồn) + ảnh | | 4, 5 |
| VN-02 | Trang chủ câu chuyện Việt Nam, dời Ninh Bình sang `/ninh-binh` | VN-01 | 6 |
| VN-03 | Trang vùng `/vung/[slug]` | VN-01 | 6.6 |
| VN-04 | Đánh giá thật trên trang chính (lấy máy của PR #1) | VN-02, VN-03 | 7 |
| VN-05 | ERP theo dõi vùng | VN-04 | 8 |
| VN-06 | Thẻ quốc tế giả lập | | 9 |
| VN-07 | Zalo mini app | tài khoản Zalo | 9 |
| VN-08 | Giảm vé cổ phục Tràng An, Bái Đính | | 9 |
| VN-09 | Hộ chiếu dấu nhiều vùng, lịch âm và mùa, AI ghép lịch | VN-01 | 9 |

Mỗi đợt một commit (hoặc vài commit nhỏ), thông điệp ngắn, **không** thêm dòng `Co-Authored-By`. Sau mỗi đợt: `npx tsc --noEmit`, `npm run lint`, Vitest liên quan, `npm run build`, chụp màn (mục 0.5); sửa HANDOFF mục A, C, thêm một dòng mục F.

## 4. VN-01: dữ liệu vùng

### 4.1 Tệp

```
content/viet-nam/thuong-hieu.ts      tên, mô tả ngắn, ảnh chia sẻ của cổng
content/viet-nam/kieu.ts             kiểu dữ liệu (mục 4.2)
content/viet-nam/vung/<slug>.ts      mỗi vùng một tệp, chín tệp
content/viet-nam/index.ts            CAC_VUNG: mảng theo thứ tự Bắc → Nam
public/images/viet-nam/<slug>/       ảnh đã tải về, .webp, kèm GIAY_PHEP.md ghi tác giả, giấy phép, đường dẫn gốc
tests/unit/viet-nam-vung.test.ts
```

Ảnh **tải về repo**, không nhúng từ Wikimedia (CSP `img-src` chỉ cho `'self'` và nguồn bản đồ). Mỗi ảnh ≤ 400 KB sau nén, cạnh dài 2400px; vẫn chỉ dùng qua `next/image`.

### 4.2 Kiểu dữ liệu

```ts
type Chu = { vi: string; en: string };
type Nguon = { ten: string; url: string; ngayTra: string }; // ngayTra: "2026-11-28"

type DiemHot = {
  slug: string;              // "ma-pi-leng"
  ten: Chu;
  mot: Chu;                  // một câu, chỉ dữ kiện đã tra
  toaDo: [number, number];   // [vĩ độ, kinh độ]
  anh?: string;              // đường dẫn trong public
  nguon: Nguon[];
  timDanhGia?: { google?: string; tripadvisor?: string }; // cho VN-04
};

type MuaDep = { tuThang: number; denThang: number; ten: Chu; mot: Chu; nguon: Nguon[] };

type LuongKhach = { so: number; donVi: "luot" | "luot-quoc-te"; ky: string; nguon: Nguon }; // ky: "2025", "9 tháng 2026"

type BanSac = {
  mau: { nen: string; chu: string; nhan: string; phu: string }; // hex, phải đạt tương phản AA
  hoaTiet: "deo" | "duong-tau" | "nui-nuoc" | "thuyen-hang" | "song-cua" | "den-long" | "suong-hoa" | "dong-den" | "hoang-hon";
  chuDan: Chu;               // câu dẫn chương, ≤ 12 chữ
};

type Vung = {
  slug: string;
  ten: Chu;
  tinh?: Chu;                // chỉ ghi khi đã tra địa giới 2025
  toaDo: [number, number];   // tâm vùng trên bản đồ Việt Nam
  trangThai: "van-hanh" | "noi-dung"; // chỉ ninh-binh là van-hanh
  lienKet: string;           // ninh-binh: "/ninh-binh"; còn lại: "/vung/<slug>"
  banSac: BanSac;
  cauChuyen: Chu;            // 2–4 câu, kể chứ không liệt kê
  anhChinh: { src: string; alt: Chu; viTri?: string };
  video?: { youtubeId: string; batDau?: number }; // demo, UI_UX_RULES cho phép
  diemHot: DiemHot[];        // 3–5 điểm
  mua: MuaDep[];
  luongKhach?: LuongKhach[];
  nguon: Nguon[];            // nguồn cho cauChuyen
};
```

### 4.3 Bài kiểm (`tests/unit/viet-nam-vung.test.ts`)

Đúng chín slug, không trùng, đúng thứ tự Bắc → Nam (vĩ độ giảm dần, cho phép lệch Hạ Long/Hà Nội/Ninh Bình); mọi toạ độ trong khung Việt Nam; mọi `DiemHot`, `MuaDep`, `cauChuyen` có ít nhất một nguồn `https://`; mọi ảnh tồn tại trong `public/`; chỉ `ninh-binh` có `trangThai: "van-hanh"` và `lienKet: "/ninh-binh"`; màu `chu` trên `nen` đạt tương phản ≥ 4,5.

### 4.4 Nội dung từng vùng

Mọi dòng trong bảng là **gợi ý cần tra**, chưa phải dữ kiện. Dữ kiện nào không tra được nguồn thì bỏ, đừng viết vòng. Ninh Bình lấy chữ có sẵn trong `content/destinations.ts` và mảng `destinations` của `app/ninh-binh-landing.tsx` (đã kiểm nguồn).

| Vùng | Bản sắc (hướng kể) | Điểm hot để tra | Mùa để tra | Tỉnh 2025 để xác nhận |
|---|---|---|---|---|
| Hà Giang | Cao nguyên đá, cung đèo, chợ phiên | Mã Pì Lèng, cột cờ Lũng Cú, cao nguyên đá Đồng Văn (danh hiệu công viên địa chất toàn cầu), ruộng bậc thang Hoàng Su Phì, cung Hà Giang Loop | Tam giác mạch, lúa chín | Tuyên Quang |
| Hà Nội | Nghìn năm văn hiến | Hoàng thành Thăng Long (UNESCO), Văn Miếu, Hồ Gươm và tượng vua Lý Thái Tổ, phố cổ, phố cà phê đường tàu (**tra tình trạng mở cho khách hiện nay**, từng bị hạn chế) | Thu Hà Nội, Tết | Hà Nội |
| Hạ Long | Vịnh đá vôi trên biển | Vịnh Hạ Long (UNESCO; tra năm công nhận và lần mở rộng gồm quần đảo Cát Bà), hang Sửng Sốt, đảo Ti Tốp | Mùa biển lặng | Quảng Ninh |
| Ninh Bình | Đang có, giữ giọng hiện tại | Tràng An, Tam Cốc, Bái Đính, Tam Chúc, Hoa Lư | Đã có trong `domain/lich-mua-vu.ts` | Ninh Bình (Tam Chúc nay thuộc Ninh Bình: **tra**, rồi sửa chú thích `outsideTourismCore` trong `content/destinations.ts` và `config/danh-gia-ngoai.json`) |
| Huế | Kinh thành, sông Hương, nhã nhạc | Đại Nội, lăng Tự Đức, lăng Khải Định, chùa Thiên Mụ, sông Hương | Festival Huế, mùa khô | Huế |
| Hội An – Đà Nẵng | Phố đèn lồng và biển | Phố cổ Hội An (UNESCO), đêm phố đèn lồng ngày rằm, Mỹ Sơn, Bà Nà và cầu Vàng, Ngũ Hành Sơn, biển Mỹ Khê | Mùa khô; lễ hội pháo hoa Đà Nẵng | Đà Nẵng |
| Đà Lạt | Cao nguyên sương và thông | Hồ Xuân Hương, đồi chè Cầu Đất, thung lũng Tình Yêu, ga Đà Lạt | Mai anh đào, dã quỳ | Lâm Đồng |
| TP.HCM | Phố thị không ngủ | Bưu điện Thành phố, Nhà thờ Đức Bà (**tra tình trạng trùng tu**), chợ Bến Thành, phố đi bộ Nguyễn Huệ, địa đạo Củ Chi | Mùa khô | TP. Hồ Chí Minh |
| Phú Quốc | Đảo, hoàng hôn, nước mắm | Bãi Sao, cáp treo Hòn Thơm, làng chài Hàm Ninh, hoàng hôn Dinh Cậu | Mùa khô | An Giang (đặc khu Phú Quốc) |

Nguồn nên dùng: trang chính thức của tỉnh, sở du lịch; `vietnam.travel` (Cục Du lịch); UNESCO `whc.unesco.org`; báo lớn (VnExpress, Tuổi Trẻ, Thanh Niên, VietnamPlus). Ghi `ngayTra`.

## 5. Thiết kế chung: không trông như AI làm

Luật chung cho VN-02, VN-03, VN-04:

- **Dẫn bằng ảnh và chữ, không dẫn bằng thẻ.** Không lưới thẻ trắng bo góc, không hàng nút viên thuốc, không biểu tượng trong ô tròn, không chữ chuyển màu tím xanh, không ba cột "tính năng".
- **Chữ:** tiêu đề chương dùng font hiển thị đang có (`font-display`), rất lớn (điện thoại 56–72px, máy tính 120–180px), xuống dòng có chủ ý. Nhãn nhỏ viết hoa, giãn chữ. Thân bài ≤ 60 ký tự một dòng.
- **Mỗi vùng một bảng màu và một hoạ tiết chuyển động** (mục 6.3). Chuyển chương thì nền đổi màu mượt theo cuộn, không cắt cứng.
- **Chuyển động có nghĩa:** chuyển động kể bản sắc (đường đèo vẽ dần, đèn lồng sáng dần), không phải hiệu ứng trôi lên mờ dần cho mọi khối. Dùng GSAP + ScrollTrigger như `components/discovery/trang-an-scroll-story.tsx`. Giảm chuyển động: bỏ ghim, bỏ hoạ tiết chạy, giữ bố cục đọc được theo thứ tự nguồn.
- **Điện thoại trước (390px)**, rồi mới máy tính. Vùng bấm ≥ 44px.
- **Chữ đời thường:** theo HANDOFF B.0 và skill `viet-tieng-viet`; không châm ngôn, không "Khám phá vẻ đẹp tiềm ẩn…".
- Tự soi: chụp màn xong, hỏi "trang này có lẫn với một template AI không?". Lẫn thì làm lại.

## 6. VN-02 và VN-03: trang chủ câu chuyện, trang vùng

### 6.1 Dời trang Ninh Bình

1. Tạo `app/ninh-binh/page.tsx`: chép nguyên nội dung `app/page.tsx` hiện tại; `alternates.canonical: "/ninh-binh"`; metadata riêng "Ninh Bình Journey" (lấy từ `app/layout.tsx` hiện tại).
2. `app/layout.tsx`: metadata mặc định đổi sang tên cổng (`content/viet-nam/thuong-hieu.ts`).
3. Soát mọi liên kết đang dùng `/` với nghĩa "trang Ninh Bình", đổi sang `/ninh-binh` (giữ `?lang=` và `source`):
   - `app/dai-ly/[ma]/page.tsx:38`, `app/ho-so/page.tsx:50`, `app/nghe/page.tsx:32`, `app/xep-hang/[ben]/page.tsx:30`
   - `app/explore/page.tsx:42` (`veTrangChu`), `components/discovery/world-switcher.tsx:55` (thế giới "travel")
   - `components/commerce/ticket-lookup.tsx:220`, `components/shared/setup-state.tsx:71`, `components/customer-data/khach-thay-gi.tsx:14`
   - `app/packages/[slug]/page.tsx:84` (JSON-LD `nhaToChuc.url`)
   - `components/shared/thanh-dau-trang.tsx`: logo về `/ninh-binh` trên các trang Ninh Bình
   - Chạy lại `grep -rn 'href="/"\|"/?lang\|withContinuityContext("/"' app components lib` để chắc không sót.
4. `app/sitemap.ts`: thêm `/ninh-binh`, `/vung/<slug>`.
5. `components/shared/hoi-dap-noi.tsx` (trợ lý AI nổi, gắn ở `app/layout.tsx:54`) chỉ biết Ninh Bình: ẩn ở `/` và `/vung/*` cho tới VN-09.
6. Playwright: bảy spec đang mở `/` để thử trang Ninh Bình, đổi sang `/ninh-binh`: `ban-do-thuong-hieu`, `customer-behavior-tracking`, `hero-continuity`, `mid-autumn-season`, `page-continuity`, `public-surfaces`, `trang-an-scroll-story`.
7. Màn hướng dẫn `/erp/huong-dan` (thẻ Web khách, `CHUC_NANG_WEB`): mục trang chủ trỏ `/ninh-binh`, thêm mục "Câu chuyện Việt Nam" `/` kèm `moi`.

### 6.2 Bố cục trang chủ `/`

```
app/page.tsx                                   máy chủ: đọc ngôn ngữ, CAC_VUNG, dữ liệu đánh giá (VN-04)
components/viet-nam/cau-chuyen-viet-nam.tsx    client: khung cuộn, GSAP
components/viet-nam/ban-do-viet-nam.tsx        bản đồ dẫn đường (MapLibre qua lib/map/maplibre.ts, kiểu lib/map/brand-style.ts)
components/viet-nam/chuong-vung.tsx            một chương
components/viet-nam/hoa-tiet/<hoaTiet>.tsx     chín hoạ tiết chuyển động
components/viet-nam/dai-danh-gia.tsx           dải lời khách (VN-04)
```

Thứ tự trên trang:

1. **Mở đầu:** một ảnh hoặc video toàn màn, tên cổng, một câu dẫn; mũi tên cuộn. Không màn chờ (màn chờ 6,5 giây chỉ thuộc trang Ninh Bình).
2. **Chín chương**, mỗi chương ≥ 100svh.
3. **Kết:** bản đồ cả chín vùng, nút về từng vùng; chân trang.

**Bản đồ dẫn đường:**
- Máy tính (≥ 1024px): bản đồ Việt Nam ghim bên trái 40% chiều ngang; cuộn tới chương nào thì bản đồ bay (`flyTo`) tới vùng ấy, chấm vùng sáng lên. Bấm chấm trên bản đồ thì cuộn tới chương.
- Điện thoại: không ghim bản đồ to. Một dải mảnh ở mép phải hình chữ S Việt Nam (SVG tự vẽ), chín chấm đặt theo vĩ độ, chấm của chương đang xem sáng lên; bấm chấm để nhảy. Bản đồ MapLibre đầy đủ chỉ ở phần Kết.
- **Hoàng Sa, Trường Sa:** thêm một lớp GeoJSON riêng gồm điểm và nhãn "Quần đảo Hoàng Sa", "Quần đảo Trường Sa" (en: "Hoang Sa (Paracel) Islands, Viet Nam", "Truong Sa (Spratly) Islands, Viet Nam"); ẩn nhãn địa danh của bản đồ nền trong vùng biển ấy bằng `filter` trên lớp nhãn. SVG chữ S trên điện thoại cũng vẽ hai quần đảo. Kiểm ở mọi mức thu phóng.

### 6.3 Một chương

- Nền: ảnh `anhChinh` toàn chương (video YouTube nocookie chỉ phát khi chương vào màn, tắt khi ra; điện thoại chỉ dùng ảnh).
- Lớp chữ: nhãn nhỏ (số thứ tự "04 / 09" và tỉnh nếu đã tra), tên vùng thật lớn, `banSac.chuDan`, `cauChuyen` 2–4 câu.
- Ba điểm hot: hàng ngang cuộn được trên điện thoại; mỗi điểm là ảnh dọc tỉ lệ 3:4 kèm tên và một câu, không viền thẻ.
- Dòng mùa: "Đang vào mùa tam giác mạch" nếu tháng hiện tại nằm trong `mua`, nếu không thì "Đẹp nhất: tháng 10 – 11".
- Dải lời khách (VN-04).
- Nút chính: Ninh Bình "Mua vé và lên lịch" → `/ninh-binh`; vùng khác "Xem {vùng}" → `/vung/<slug>`.

**Hoạ tiết theo vùng** (ánh xạ `hoaTiet`, có thể chỉnh khi làm):

| Vùng | Bảng màu gợi ý | Hoạ tiết |
|---|---|---|
| Hà Giang | xám đá, đỏ thổ cẩm, hồng tam giác mạch | `deo`: đường đèo SVG tự vẽ dần theo cuộn |
| Hà Nội | đỏ son, vàng hoàng thành, xanh rêu Hồ Gươm | `duong-tau`: đoàn tàu lướt ngang theo cuộn |
| Hạ Long | xanh ngọc, xám đá vôi | `nui-nuoc`: lớp núi đá trồi lên từ mặt nước, parallax |
| Ninh Bình | màu thương hiệu hiện tại `#183f34`, vàng | `thuyen-hang`: thuyền trôi vào hang |
| Huế | tím Huế, vàng cung đình | `song-cua`: cánh cổng mở ra dòng sông |
| Hội An – Đà Nẵng | vàng tường, đỏ đèn lồng | `den-long`: đèn lồng sáng dần (xem `components/discovery/den-hoa-dang.tsx`) |
| Đà Lạt | xanh thông, hồng mai anh đào | `suong-hoa`: sương (xem `components/shared/suong-troi.tsx`) và cánh hoa rơi |
| TP.HCM | cam hoàng hôn, xám bê tông, vệt đèn | `dong-den`: vệt đèn xe chạy, nhịp nhanh hơn các chương khác |
| Phú Quốc | xanh biển, cam hoàng hôn | `hoang-hon`: mặt trời lặn xuống đường chân trời theo cuộn |

### 6.4 Hiệu năng

Ảnh chương sau chương thứ hai nạp chậm. Bản đồ MapLibre nạp động (`next/dynamic`, `ssr: false`). Mỗi hoạ tiết là component riêng nạp khi chương sắp vào màn. Chỉ một video phát cùng lúc. LCP ở điện thoại 4G chậm mục tiêu ≤ 3 giây.

### 6.5 Tiêu chí xong VN-02

Cuộn trọn trang ở 390px và 1440px không giật; đổi VI/EN tức thì, tải lại vẫn giữ; giảm chuyển động đọc trọn được; Hoàng Sa, Trường Sa hiện đúng; mọi liên kết cũ về trang Ninh Bình chạy; bảy spec Playwright đã sửa đều xanh; `npm run lint`, `npm run build` sạch.

### 6.6 Trang vùng `/vung/[slug]`

- `app/vung/[slug]/page.tsx`, `generateStaticParams` từ `CAC_VUNG` (trừ `ninh-binh`). `ninh-binh` chuyển hướng tới `/ninh-binh` (cách chuyển hướng theo tài liệu Next 16). Slug lạ trả 404.
- Thứ tự: đầu trang ảnh toàn màn + tên vùng; câu chuyện đầy đủ; điểm hot (mỗi điểm: ảnh, một đoạn, nguồn, điểm đánh giá nếu có ở VN-04); mùa trong năm (dải 12 tháng, tô tháng đẹp); lượng khách nếu có nguồn; "Khách đang nói gì" (VN-04); vùng kế bên (trước/sau theo thứ tự Bắc → Nam).
- Cùng luật thiết kế mục 5, cùng bảng màu của vùng.

## 7. VN-04: đánh giá thật trên trang chính (dùng PR #1)

### 7.1 Nhận định PR #1 (chấm 28/11)

**Giữ, đã tốt:**
- `scripts/danh-gia-ngoai/cao.mjs`: lấy mới theo ngày, bỏ trùng, không lưu tên người viết, chỉ nhận liên kết https, chặn tiền Apify (dừng từ 4 USD hoặc khi không đọc được hạn mức), Gemini chia 8 chủ đề và dịch, lỗi một mục không làm hỏng cả lượt.
- `.github/workflows/danh-gia-ngoai.yml` (07:17 và 19:17 giờ VN, ghi nhánh `du-lieu-danh-gia`), phần `vercel.json` tắt deploy nhánh dữ liệu.
- `domain/danh-gia-ngoai.ts` (đọc bằng zod, dòng hỏng bỏ riêng, số gộp), `lib/erp/danh-gia-ngoai-repository.ts` (đọc có giữ 10 phút), `tests/unit/danh-gia-ngoai.test.ts` (15 bài).

**Bỏ:**
- `app/erp/khach-noi-gi/page.tsx`, `components/erp/khach-noi-gi-workspace.tsx`, mục menu trong `components/erp/erp-shell.tsx`, mục trong `domain/ban-do-chuc-nang.ts` và `content/tai-lieu-huong-dan.ts`. Lý do: đặt sai chỗ (chủ dự án muốn ở trang chính), và giao diện đúng kiểu AI dựng: hàng nút viên thuốc để lọc, thẻ trắng bo góc, dải xanh đậm, biểu đồ thanh.
- Đoạn HANDOFF PR thêm về `SecurityFatalError` "cần nâng Next": sai, production build được trên Next 16.4.2 (HANDOFF `2ea`, preview Vercel của PR cũng build xong).

**Cách lấy về:** không merge PR nguyên trạng. Từ `main`, lấy các tệp "Giữ" bằng `git checkout origin/danh-gia-ngoai -- <tệp>`, sửa theo 7.2, commit. Xong thì đóng PR #1 với một dòng "thay bằng commit …" (chủ dự án đã cho loại bỏ phần không dùng, 28/11).

### 7.2 Sửa phần máy

1. `config/danh-gia-ngoai.json`: đổi khoá `coSo` thành `vung` + `diem` (slug trong `content/viet-nam`). Danh sách điểm sinh từ `diemHot[].timDanhGia` thì tốt hơn chép tay; nếu giữ JSON thì có bài kiểm khớp hai nơi. Google ưu tiên đường dẫn `/maps/place/...` thay vì chữ tìm kiếm (chữ tìm kiếm dễ ra nhầm nơi).
2. **Giữ trong 5 USD:** mỗi nguồn một lượt chạy Apify gộp mọi điểm (`startUrls` nhiều phần tử), rồi tách kết quả về từng điểm theo trường định danh nơi chốn của actor (đọc tài liệu actor, kiểm bằng lượt chạy thật). Giới hạn 2–3 điểm mỗi vùng, `SO_TOI_DA_MOI_MUC` 20. Lượt đầu đọc log số USD đã dùng, ghi vào HANDOFF.
3. Kiểm trước khi chạy: actor `maxcopell~tripadvisor-reviews` có phải loại thuê trả tiền không (nếu phải thì đổi actor tính theo lượt dùng); tên model Gemini mặc định `gemini-3.5-flash-lite` có tồn tại không; tên trường đầu ra của hai actor có khớp `chuanHoaGoogle`, `chuanHoaTripadvisor`.
4. `lib/erp/danh-gia-ngoai-repository.ts` dời sang `lib/danh-gia-ngoai/kho.ts` (không còn là đồ của ERP). Thêm hàm gộp theo vùng và theo điểm.
5. Dữ liệu cũ hơn 48 giờ: trang ghi "Lần cập nhật gần nhất: …" để không giả vờ mới.

### 7.3 Giao diện lời khách

**Dải lời khách trong chương** (`components/viet-nam/dai-danh-gia.tsx`):
- Bên trái: điểm trung bình 30 ngày, chữ thật lớn kiểu tạp chí ("4,6"), dưới là "trên 1.240 đánh giá Google Maps và Tripadvisor" và "cập nhật 07:17".
- Bên phải: một dải trích lời trôi ngang chậm. Mỗi lời ≤ 160 ký tự, dạng trích dẫn chữ nghiêng, dưới là quốc tịch theo ngôn ngữ ("khách viết tiếng Pháp"), số sao bằng chữ nhỏ, liên kết "đọc trên Google". Khách xem tiếng Việt thấy bản dịch, bấm "xem lời gốc" để lật.
- Dải dừng khi rê chuột hay chạm, và dừng hẳn khi giảm chuyển động (khi ấy hiện ba lời đứng yên).
- Một câu tổng: "Khách khen cảnh, phàn nàn chuyện xin tip" (lấy hai chủ đề đầu từ số gộp), viết như người nói, không ghi "%".
- Chưa có dữ liệu: ẩn cả dải, không hiện khung rỗng.

**"Khách đang nói gì" ở trang vùng:** điểm và số đánh giá theo từng điểm hot; hai cột "Khen nhiều" / "Phàn nàn nhiều", mỗi cột ba chủ đề, mỗi chủ đề một câu trích làm bằng chứng; sáu lời mới nhất dạng cột chữ, không thẻ. Không có hàng nút lọc; tối đa một công tắc "Khách Việt / Khách quốc tế" dạng chữ gạch chân.

**Pháp lý:** chỉ trích đoạn ngắn, không tên người viết, luôn có liên kết về bài gốc. Điều khoản Google Maps không cho cào; cách này giảm rủi ro chứ không hết. Chủ dự án đã biết (28/11).

### 7.4 Tiêu chí xong VN-04

Lượt chạy thật đầu tiên thành công, log ghi số USD; trang chủ và trang vùng hiện dữ liệu thật; VI/EN đúng (bản dịch, lời gốc); giảm chuyển động dừng dải; bài kiểm cũ của PR vẫn xanh, thêm bài cho phần gộp theo vùng; màn `/erp/khach-noi-gi` không còn.

## 8. VN-05: ERP theo dõi vùng

- `app/erp/vung/page.tsx` và `app/erp/vung/[slug]/page.tsx`, chỉ giám đốc (theo mẫu kiểm vai của các trang ERP khác: `getCurrentErpUser`, `mustChangePassword`, `role === "director"`).
- `/erp/vung`: chín dòng theo thứ tự Bắc → Nam, mỗi dòng: tên vùng, điểm 30 ngày và chênh so với 30 ngày trước, số đánh giá mới 7 ngày, chủ đề bị phàn nàn nhiều nhất, mùa đang vào, lượng khách có nguồn gần nhất. Dòng Ninh Bình thêm lối "Mở điều hành Ninh Bình" → `/erp`.
- `/erp/vung/[slug]`: theo từng điểm hot (điểm, số đánh giá, chủ đề khen/chê), đường điểm theo tuần (8 tuần), lượng khách có nguồn, liên kết ra trang vùng công khai. Không có dòng bình luận (chủ dự án: bình luận ở trang chính). Tải Excel dùng lại `lib/export`.
- Giao diện ERP theo phong cách ERP hiện có, nhưng vẫn theo mục 5: bảng gọn, chữ rõ, không thẻ trang trí.
- Đăng ký: menu Quản trị trong `components/erp/erp-shell.tsx`, `domain/ban-do-chuc-nang.ts` kèm `moi: "dd/mm"` và `data-chi` (HANDOFF B.8).

## 9. VN-06 → VN-09 (thiết kế gọn, chi tiết khi tới)

- **VN-06 Thẻ quốc tế giả lập:** ở bước thanh toán đang có (`app/thanh-toan`, `components/commerce`), thêm lựa chọn "Thẻ quốc tế" cạnh QR. Nhập số thẻ thử (kiểm Luhn, không lưu, không gửi đi đâu), báo thành công, đi tiếp đúng luồng QR giả lập (vé vào ERP, khách thành hồ sơ). Ghi rõ "thanh toán thử" trên màn.
- **VN-07 Zalo mini app:** tra tài liệu Zalo Mini App (ZMP) hiện hành trước, chưa giả định. Mục tiêu bản đầu: mini app mở đúng luồng mua vé và tra vé của web. Mã trong thư mục riêng `zalo/`. Chủ dự án: tạo tài khoản, đăng ký app ID, gửi duyệt; ghi phí và điều kiện vào HANDOFF.
- **VN-08 Giảm vé cổ phục:** chỉ Tràng An, Bái Đính. Tiệm thuê đăng ký qua ERP (giám đốc duyệt); khách nhận mã giảm từ tiệm; quầy và web nhận mã. Giảm phần trăm, không miễn. Hoa Lư chỉ có dấu.
- **VN-09:** hộ chiếu dấu nhiều vùng (mở rộng `domain/so-dau.ts`, giữ nguyên `khoa` và `ma` của dấu cũ, thêm trường `vung`; vùng chưa vận hành chỉ có dấu QR dán); màn lịch âm và mùa toàn quốc (dùng `domain/am-lich.ts`, gộp `mua` của chín vùng); AI ghép lịch nhiều vùng (ba tầng Claude → Gemini → luật, dữ liệu từ `CAC_VUNG`); bật lại trợ lý nổi ở `/` khi trợ lý biết cả chín vùng.

## 10. Bẫy biết trước

- Đổi `/` làm vỡ bảy spec Playwright và mọi liên kết "về trang chủ" (mục 6.1). Sửa trong cùng đợt, đừng để dở.
- CSP (`domain/bao-mat.ts`): ảnh phải ở `'self'`; video chỉ YouTube nocookie; đọc dữ liệu đánh giá ở máy chủ nên không cần nới `connect-src`. Đừng nới `script-src`.
- Lịch chạy của GitHub tự tắt sau 60 ngày repo không có hoạt động; HANDOFF nhắc chủ dự án bật lại nếu dữ liệu đứng.
- Bản đồ nền có thể đổi nhãn khi nhà cung cấp cập nhật: giữ bài Playwright chụp vùng biển Hoàng Sa, Trường Sa.
- Không bịa dữ kiện; không sinh số khách mẫu.

## 11. Việc của chủ dự án

1. Thêm Secrets GitHub `APIFY_TOKEN`, `GEMINI_API_KEY` (khoá Gemini ở project chưa bật Cloud Billing; không gắn thẻ vào Apify) trước VN-04.
2. Tài khoản Zalo cho VN-07.
3. Duyệt tên cổng thật khi có (đổi một chỗ ở `content/viet-nam/thuong-hieu.ts`).

## 12. Chưa làm trong kế hoạch này

Tách tenant để vùng khác bán vé thật; giọng kể địa phương (cần bản thu thật); ý 2, 3, 5, 6, 9, 10, 11 của tài liệu định hướng 14/11; app cài đặt.
