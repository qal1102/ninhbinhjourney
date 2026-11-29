"use client";

import { useEffect, useRef, useState } from "react";
import type { ExpressionSpecification, FilterSpecification, Map as MapLibreMap, Marker, StyleSpecification } from "maplibre-gl";
import { maplibregl } from "@/lib/map/maplibre";
import { CHU_MAPLIBRE, GHI_CONG_BAN_DO, kieuBanDoThuongHieu } from "@/lib/map/brand-style";
import { useReducedMotion } from "@/components/shared/use-reduced-motion";
import type { Vung } from "@/content/viet-nam";
import { HOANG_SA, TEN_QUAN_DAO, TRUONG_SA } from "./quan-dao";

import "maplibre-gl/dist/maplibre-gl.css";

/**
 * Bản đồ Việt Nam thật (MapLibre, dữ liệu OpenFreeMap) cho trang chủ chín vùng.
 *
 * Hoàng Sa, Trường Sa: thêm lớp riêng gồm điểm và tên tiếng Việt; ẩn mọi nhãn
 * địa danh, tên biển của bản đồ nền trong hai vùng biển ấy và bỏ đường ranh
 * giới trên biển, để không lọt nhãn nước ngoài ("Paracel", "Xisha", "Nansha"…)
 * ở bất kỳ mức phóng nào (kế hoạch VN mục 2 và 6.2).
 */

const VUNG_BIEN_AN_NHAN = {
  type: "Polygon" as const,
  coordinates: [
    [[110.3, 15.0], [113.8, 15.0], [113.8, 17.9], [110.3, 17.9], [110.3, 15.0]],
  ],
};
const VUNG_BIEN_AN_NHAN_2 = {
  type: "Polygon" as const,
  coordinates: [
    [[110.5, 6.2], [118.0, 6.2], [118.0, 12.6], [110.5, 12.6], [110.5, 6.2]],
  ],
};

function anTrongBien(loc: unknown): FilterSpecification {
  const ngoai: ExpressionSpecification = [
    "all",
    ["!", ["within", VUNG_BIEN_AN_NHAN]],
    ["!", ["within", VUNG_BIEN_AN_NHAN_2]],
  ] as unknown as ExpressionSpecification;
  return (loc ? ["all", loc, ngoai] : ngoai) as FilterSpecification;
}

function kieuViet(): StyleSpecification {
  const kieu = kieuBanDoThuongHieu("dem");
  kieu.layers = kieu.layers.map((lop) => {
    // Tên địa danh nền chỉ hiện khi đã phóng vào một vùng, để khỏi lẫn với tên chín vùng.
    if (lop.type === "symbol") return { ...lop, minzoom: Math.max(lop.minzoom ?? 0, 5.6), filter: anTrongBien(lop.filter) };
    if (lop.id === "ranh-gioi" && lop.type === "line") {
      return { ...lop, filter: ["all", lop.filter ?? true, ["!=", ["get", "maritime"], 1]] as FilterSpecification };
    }
    return lop;
  });
  return kieu;
}

function diemQuanDao(lang: "vi" | "en") {
  const diem = (ds: readonly (readonly [number, number])[]) =>
    ds.map(([kinh, vi]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "Point" as const, coordinates: [kinh, vi] } }));
  return {
    diem: { type: "FeatureCollection" as const, features: [...diem(HOANG_SA), ...diem(TRUONG_SA)] },
    ten: {
      type: "FeatureCollection" as const,
      features: [
        { type: "Feature" as const, properties: { ten: TEN_QUAN_DAO.hoangSa[lang] }, geometry: { type: "Point" as const, coordinates: [112.0, 17.25] } },
        { type: "Feature" as const, properties: { ten: TEN_QUAN_DAO.truongSa[lang] }, geometry: { type: "Point" as const, coordinates: [114.2, 11.95] } },
      ],
    },
  };
}

type Props = {
  vung: readonly Vung[];
  lang: "vi" | "en";
  /** Chương đang xem: bản đồ bay tới vùng ấy. -1 là nhìn cả nước. */
  dangXem: number;
  onChon: (i: number) => void;
  /** Mức phóng khi bay tới một vùng. */
  zoomVung?: number;
  className?: string;
  mauNhan?: string;
  /** Hiện tên cả chín vùng (màn mở đầu), không chỉ vùng đang xem. */
  hienTen?: boolean;
  /** Khoảng chừa quanh khung cả nước, để chữ đè lên bản đồ không che đất liền. */
  chua?: () => { top: number; bottom: number; left: number; right: number };
};

/** Khung cả nước, gồm Hoàng Sa, Trường Sa và Phú Quốc. */
const KHUNG_CA_NUOC: [[number, number], [number, number]] = [[102.1, 8.0], [117.2, 23.4]];

/** Tên đặt bên trái chấm, để khỏi đè chấm Hạ Long (Hà Nội) và các chấm Hoàng Sa (Hội An – Đà Nẵng). */
const TEN_BEN_TRAI = new Set(["ha-noi", "hoi-an-da-nang"]);

const TAM_CA_NUOC: [number, number] = [108.6, 15.6];

export default function BanDoVietNam({ vung, lang, dangXem, onChon, zoomVung = 6.4, className, mauNhan = "#d6a64b", hienTen = false, chua }: Props) {
  const khung = useRef<HTMLDivElement>(null);
  const banDo = useRef<MapLibreMap | null>(null);
  const ghim = useRef<Marker[]>([]);
  const chonRef = useRef(onChon);
  const giam = useReducedMotion();
  const [hong, setHong] = useState(false);

  const chuaRef = useRef(chua);
  useEffect(() => {
    chonRef.current = onChon;
    chuaRef.current = chua;
  }, [onChon, chua]);

  useEffect(() => {
    const el = khung.current;
    if (!el) return;
    const map = new maplibregl.Map({
      container: el,
      style: kieuViet(),
      center: TAM_CA_NUOC,
      zoom: 4.3,
      minZoom: 3.5,
      maxZoom: 11,
      attributionControl: { compact: true, customAttribution: GHI_CONG_BAN_DO },
      // Cuộn trang không bị bản đồ nuốt; trên cảm ứng phải hai ngón mới kéo bản đồ.
      scrollZoom: false,
      cooperativeGestures: window.matchMedia("(pointer: coarse)").matches,
      locale: lang === "vi" ? CHU_MAPLIBRE : undefined,
      dragRotate: false,
      pitchWithRotate: false,
    });
    banDo.current = map;
    if (chuaRef.current) map.fitBounds(KHUNG_CA_NUOC, { padding: chuaRef.current(), animate: false });
    map.on("error", () => setHong(true));
    map.on("load", () => {
      const { diem, ten } = diemQuanDao(lang);
      map.addSource("quan-dao", { type: "geojson", data: diem });
      map.addSource("ten-quan-dao", { type: "geojson", data: ten });
      map.addLayer({ id: "quan-dao", type: "circle", source: "quan-dao", paint: { "circle-radius": 2.6, "circle-color": mauNhan, "circle-stroke-color": "#0c1512", "circle-stroke-width": 0.8 } });
      map.addLayer({
        id: "ten-quan-dao",
        type: "symbol",
        source: "ten-quan-dao",
        layout: { "text-field": ["get", "ten"], "text-font": ["Noto Sans Bold"], "text-size": 12, "text-max-width": 9, "text-allow-overlap": true, "text-ignore-placement": true },
        paint: { "text-color": "#f3e6cf", "text-halo-color": "rgba(10,18,15,.9)", "text-halo-width": 1.4 },
      });
    });
    ghim.current = vung.map((v, i) => {
      const nut = document.createElement("button");
      nut.type = "button";
      nut.className = "vn-ghim";
      nut.setAttribute("aria-label", v.ten[lang]);
      nut.dataset.vung = v.slug;
      const trai = TEN_BEN_TRAI.has(v.slug);
      if (trai) nut.dataset.ben = "trai";
      nut.innerHTML = `<span class="vn-ghim-cham"></span><span class="vn-ghim-ten">${v.ten[lang]}</span>`;
      nut.addEventListener("click", () => chonRef.current(i));
      return new maplibregl.Marker({ element: nut, anchor: trai ? "right" : "left", offset: [trai ? 7 : -7, 0] }).setLngLat([v.toaDo[1], v.toaDo[0]]).addTo(map);
    });
    return () => {
      ghim.current.forEach((g) => g.remove());
      map.remove();
      banDo.current = null;
    };
  }, [vung, lang, mauNhan]);

  useEffect(() => {
    const map = banDo.current;
    if (!map) return;
    ghim.current.forEach((g, i) => g.getElement().toggleAttribute("data-dang", i === dangXem));
    if (dangXem < 0 && chuaRef.current) {
      map.fitBounds(KHUNG_CA_NUOC, { padding: chuaRef.current(), animate: !giam, duration: 1200 });
      return;
    }
    const dich = dangXem >= 0 ? { center: [vung[dangXem].toaDo[1], vung[dangXem].toaDo[0]] as [number, number], zoom: zoomVung } : { center: TAM_CA_NUOC, zoom: 4.3 };
    if (giam) map.jumpTo(dich);
    else map.flyTo({ ...dich, duration: 1600, essential: false });
  }, [dangXem, vung, zoomVung, giam]);

  return (
    <div className={`relative ${className ?? ""}`}>
      {/* Không dùng `absolute inset-0`: lớp `maplibregl-map` của thư viện đặt lại `position: relative`, khung sẽ cao 0. */}
      <div ref={khung} className="h-full w-full" data-brand-map data-ban-do-viet-nam data-hien-ten={hienTen ? "true" : undefined} />
      {hong ? (
        <p className="absolute inset-x-4 bottom-10 rounded bg-black/60 px-3 py-2 text-sm text-white">
          {lang === "en" ? "The map did not load. The regions are still listed beside it." : "Bản đồ chưa tải được. Các vùng vẫn có trong danh sách bên cạnh."}
        </p>
      ) : null}
    </div>
  );
}
