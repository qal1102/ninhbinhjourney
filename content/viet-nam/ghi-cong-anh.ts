/**
 * Ghi công ảnh Wikimedia Commons (chép từ `public/images/viet-nam/<vùng>/GIAY_PHEP.md`).
 * Ảnh CC BY và CC BY-SA bắt buộc ghi tác giả và giấy phép nơi ảnh hiện ra;
 * trang chủ và trang vùng in bảng này ở chân trang. Thay ảnh thì sửa cả hai nơi
 * (bài `tests/unit/viet-nam-vung.test.ts` canh ảnh nào cũng có dòng ở đây).
 */
export type GhiCongAnh = { tacGia: string; giayPhep: string; goc: string };

export const GHI_CONG_ANH: Readonly<Record<string, GhiCongAnh>> = {
  "/images/viet-nam/da-lat/chinh.webp": { tacGia: "P. Hughes", giayPhep: "CC BY 4.0", goc: "https://commons.wikimedia.org/wiki/File:Da_Lat_-_Xuan_Huong_Lake.jpg" },
  "/images/viet-nam/da-lat/xuan-huong.webp": { tacGia: "Diane Selwyn", giayPhep: "Public domain", goc: "https://commons.wikimedia.org/wiki/File:Xuan_Huong_Lake_05.jpg" },
  "/images/viet-nam/da-lat/ga.webp": { tacGia: "Diane Selwyn", giayPhep: "Public domain", goc: "https://commons.wikimedia.org/wiki/File:Da_Lat_train_station_02.JPG" },
  "/images/viet-nam/da-lat/lang-biang.webp": { tacGia: "Damian Vo", giayPhep: "CC BY-SA 2.0", goc: "https://commons.wikimedia.org/wiki/File:Langbiang_Mountain_(August_6,_2018)_(30157440018).jpg" },
  "/images/viet-nam/ha-giang/chinh.webp": { tacGia: "Hoach Le Dinh", giayPhep: "CC0", goc: "https://commons.wikimedia.org/wiki/File:M%C3%A3_P%C3%AD_L%C3%A8ng_Pass,_Vietnam.jpg" },
  "/images/viet-nam/ha-giang/ma-pi-leng.webp": { tacGia: "Vuong Tri Binh", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Ma_Pi_Leng_pass_viewed_from_Meo_Vac_in_2014_01.jpg" },
  "/images/viet-nam/ha-giang/lung-cu.webp": { tacGia: "Leminhel", giayPhep: "Public domain", goc: "https://commons.wikimedia.org/wiki/File:C%E1%BB%99t_c%E1%BB%9D_L%C5%A9ng_C%C3%BA_-_H%C3%A0_Giang.JPG" },
  "/images/viet-nam/ha-giang/dong-van.webp": { tacGia: "NKSTTSSHNVN", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Cao_nguy%C3%AAn_%C4%91%C3%A1_%C4%90%E1%BB%93ng_V%C4%83n_-_NKS.jpg" },
  "/images/viet-nam/ha-giang/hoang-su-phi.webp": { tacGia: "NKSTTSSHNVN", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Ru%E1%BB%99ng_b%E1%BA%ADc_thang_B%E1%BA%A3n_Ph%C3%B9ng_1_-_NKS.jpg" },
  "/images/viet-nam/ha-long/chinh.webp": { tacGia: "lumoplank", giayPhep: "CC0", goc: "https://commons.wikimedia.org/wiki/File:Ha_Long_Bay_-_Halong1419.jpg" },
  "/images/viet-nam/ha-long/sung-sot.webp": { tacGia: "Jakub Hałun", giayPhep: "CC BY 4.0", goc: "https://commons.wikimedia.org/wiki/File:Sung_Sot_Cave,_Ha_Long_Bay,_Vietnam,_20240128_1613_3913.jpg" },
  "/images/viet-nam/ha-long/ti-top.webp": { tacGia: "Jakub Hałun", giayPhep: "CC BY 4.0", goc: "https://commons.wikimedia.org/wiki/File:View_of_sea_from_Titov_Island,_Ha_Long_Bay,_Vietnam,_20240128_1337_3732.jpg" },
  "/images/viet-nam/ha-long/cat-ba.webp": { tacGia: "Saaremees", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Lan_Ha_Bay-Cat_Ba_Vietnam-Andres_Larin.jpg" },
  "/images/viet-nam/ha-noi/chinh.webp": { tacGia: "Richard Mortel from Riyadh, Saudi Arabia", giayPhep: "CC BY 2.0", goc: "https://commons.wikimedia.org/wiki/File:Sunbeam_Bridge,_Hoan_Kiem_Lake,_Hanoi_(2)_(37610144095).jpg" },
  "/images/viet-nam/ha-noi/ho-guom.webp": { tacGia: "Christophe95", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Hoan_Kiem_Lake_02.jpg" },
  "/images/viet-nam/ha-noi/van-mieu.webp": { tacGia: "Daderot", giayPhep: "CC0", goc: "https://commons.wikimedia.org/wiki/File:Main_gate_-_Temple_of_Literature,_Hanoi_-_DSC04519.JPG" },
  "/images/viet-nam/ha-noi/hoang-thanh.webp": { tacGia: "katiebordner", giayPhep: "CC BY 2.0", goc: "https://commons.wikimedia.org/wiki/File:Central_Sector_of_the_Imperial_Citadel_of_Thang_Long_-_Hanoi_(26246667851).jpg" },
  "/images/viet-nam/ha-noi/duong-tau.webp": { tacGia: "Rod Waddington from Kergunyah, Australia", giayPhep: "Public domain", goc: "https://commons.wikimedia.org/wiki/File:Train_Street,_Hanoi_(50004299243).jpg" },
  "/images/viet-nam/hoi-an-da-nang/chinh.webp": { tacGia: "lumoplank", giayPhep: "CC0", goc: "https://commons.wikimedia.org/wiki/File:Hoi_An_-_HoiAn1457.jpg" },
  "/images/viet-nam/hoi-an-da-nang/hoi-an.webp": { tacGia: "Steffen Schmitz", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_An,_Ancient_Town,_2020-01_CN-11.jpg" },
  "/images/viet-nam/hoi-an-da-nang/my-son.webp": { tacGia: "Chainwit", giayPhep: "CC BY 4.0", goc: "https://commons.wikimedia.org/wiki/File:2024_-_M%E1%BB%B9_S%C6%A1n_Sanctuary_Temple_E7_-_img_01.jpg" },
  "/images/viet-nam/hoi-an-da-nang/cau-vang.webp": { tacGia: "DvTor8303", giayPhep: "CC0", goc: "https://commons.wikimedia.org/wiki/File:Golden_Bridge_at_Ba_Na_Hills_20250718.jpg" },
  "/images/viet-nam/hoi-an-da-nang/ngu-hanh-son.webp": { tacGia: "Muralikrishna m", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Marble_Mountains_-_Ngu_Hanh_Son_District_-_South_of_Da_Nang_City_-_Vietnam_(1).jpg" },
  "/images/viet-nam/hue/chinh.webp": { tacGia: "Chainwit", giayPhep: "CC BY 4.0", goc: "https://commons.wikimedia.org/wiki/File:Hu%E1%BA%BF_(2024)_-_Meridian_Gate_-_Ng%E1%BB%8D_M%C3%B4n_(Ho%C3%A0ng_th%C3%A0nh_Hu%E1%BA%BF)_-_img_02.jpg" },
  "/images/viet-nam/hue/dai-noi.webp": { tacGia: "Deepak-nsk", giayPhep: "CC0", goc: "https://commons.wikimedia.org/wiki/File:Meridian_Gate_of_the_Imperial_City_of_Hu%E1%BA%BF_at_night,_seen_from_the_inside.jpg" },
  "/images/viet-nam/hue/thien-mu.webp": { tacGia: "CEphoto, Uwe Aranas", giayPhep: "CC BY-SA 3.0", goc: "https://commons.wikimedia.org/wiki/File:Hue_Vietnam_Thien-Mu-Temple-and-Pagoda-02.jpg" },
  "/images/viet-nam/hue/tu-duc.webp": { tacGia: "CEphoto, Uwe Aranas", giayPhep: "CC BY-SA 3.0", goc: "https://commons.wikimedia.org/wiki/File:Hue_Vietnam_Tomb-of-Emperor-Tu-Duc-05.jpg" },
  "/images/viet-nam/hue/khai-dinh.webp": { tacGia: "Chainwit", giayPhep: "CC BY 4.0", goc: "https://commons.wikimedia.org/wiki/File:Hu%E1%BA%BF_(2024)_-_Mausoleum_of_Emperor_Kh%E1%BA%A3i_%C4%90%E1%BB%8Bnh_-_exterior_-_img_01.jpg" },
  "/images/viet-nam/phu-quoc/chinh.webp": { tacGia: "Elmschrat", giayPhep: "CC0", goc: "https://commons.wikimedia.org/wiki/File:1_Phu_Quoc_sunset.jpg" },
  "/images/viet-nam/phu-quoc/bai-sao.webp": { tacGia: "Vnecofriendly", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Star_Beach_(B%C3%A3i_Sao).jpg" },
  "/images/viet-nam/phu-quoc/hon-thom.webp": { tacGia: "Klientos", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:H%C3%B2n_Th%C6%A1m_cable_car_above_the_An_Th%E1%BB%9Bi_township.jpg" },
  "/images/viet-nam/phu-quoc/dinh-cau.webp": { tacGia: "Bùi Thụy Đào Nguyên", giayPhep: "CC BY-SA 3.0", goc: "https://commons.wikimedia.org/wiki/File:Dinh_C%E1%BA%ADu_%E1%BB%9F_Ph%C3%BA_Qu%E1%BB%91c.jpg" },
  "/images/viet-nam/tp-hcm/chinh.webp": { tacGia: "Yesvn123", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Saigon_Central_Post_Office_2022.jpg" },
  "/images/viet-nam/tp-hcm/buu-dien.webp": { tacGia: "Ewong17", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Saigon_Central_Post_Office_from_outside.jpg" },
  "/images/viet-nam/tp-hcm/ben-thanh.webp": { tacGia: "Bahnfrend", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Ben_Thanh_Market,_2023_(05).jpg" },
  "/images/viet-nam/tp-hcm/nguyen-hue.webp": { tacGia: "Terrazzo from Vernon Hills, IL, USA", giayPhep: "CC BY 2.0", goc: "https://commons.wikimedia.org/wiki/File:Nguyen_Hue_Pedestrian_Boulevard_(37021598281).jpg" },
  "/images/viet-nam/tp-hcm/cu-chi.webp": { tacGia: "Andre Hospers", giayPhep: "CC BY-SA 4.0", goc: "https://commons.wikimedia.org/wiki/File:Cu_Chi_Tunnels_Vietnam_war_5.jpg" },
};
