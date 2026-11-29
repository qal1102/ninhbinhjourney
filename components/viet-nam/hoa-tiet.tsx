"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HoaTiet as KieuHoaTiet } from "@/content/viet-nam/kieu";
import { useReducedMotion } from "@/components/shared/use-reduced-motion";

/**
 * Chín hoạ tiết, mỗi vùng một cái, vẽ bằng nét theo màu nhấn của vùng.
 * Chuyển động kể bản sắc chứ không trang trí: đường đèo Hà Giang vẽ dần, tàu
 * lướt qua phố Hà Nội, núi đá trồi khỏi mặt vịnh Hạ Long…
 *
 * Luật: mã HTML gốc là **trạng thái cuối** (đèo đã vẽ xong, cổng đã mở, đèn đã
 * sáng). GSAP chỉ tua từ đầu tới đó theo cuộn, nên ai bật giảm chuyển động hay
 * chưa chạy JS vẫn thấy một hình đọc được.
 */

type Dung = (goc: SVGSVGElement, tl: gsap.core.Timeline) => void;

function useCuon(dung: Dung) {
  const ref = useRef<SVGSVGElement>(null);
  const giam = useReducedMotion();
  useEffect(() => {
    const goc = ref.current;
    if (!goc || giam) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: goc.closest("section") ?? goc, start: "top 75%", end: "bottom 35%", scrub: 0.6 },
      });
      dung(goc, tl);
    }, goc);
    return () => ctx.revert();
    // `dung` là hàm cố định của từng hoạ tiết.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giam]);
  return ref;
}

const SVG = { viewBox: "0 0 200 200", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function Deo({ className }: { className?: string }) {
  const ref = useCuon((g, tl) => {
    tl.fromTo(g.querySelector("[data-deo]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0 });
    tl.fromTo(g.querySelector("[data-xe]"), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.85);
  });
  return (
    <svg ref={ref} {...SVG} className={className}>
      <path d="M8 150 L48 70 L70 110 L104 40 L138 104 L160 76 L194 150" opacity={0.45} />
      <path data-deo pathLength={1} strokeDasharray="1" d="M30 188 C70 176 40 160 82 150 S128 140 92 126 S60 104 104 96 S150 86 118 70 S96 56 132 48" strokeWidth={2.4} />
      <circle data-xe cx={132} cy={48} r={3.2} fill="currentColor" />
    </svg>
  );
}

function DuongTau({ className }: { className?: string }) {
  const ref = useCuon((g, tl) => {
    tl.fromTo(g.querySelector("[data-tau]"), { x: -150 }, { x: 40 });
  });
  return (
    <svg ref={ref} {...SVG} className={className}>
      <path d="M20 60 V140 M60 50 V140 M150 50 V140 M184 60 V140" opacity={0.35} />
      <path d="M0 150 H200 M0 160 H200" />
      <path d="M10 150 V160 M30 150 V160 M50 150 V160 M70 150 V160 M90 150 V160 M110 150 V160 M130 150 V160 M150 150 V160 M170 150 V160 M190 150 V160" opacity={0.5} />
      <g data-tau>
        <rect x={60} y={112} width={52} height={32} rx={6} />
        <rect x={116} y={112} width={44} height={32} rx={3} />
        <path d="M68 122 H104 M124 122 H152" />
        <circle cx={74} cy={146} r={3} /><circle cx={98} cy={146} r={3} /><circle cx={128} cy={146} r={3} /><circle cx={150} cy={146} r={3} />
      </g>
    </svg>
  );
}

function NuiNuoc({ className }: { className?: string }) {
  const ref = useCuon((g, tl) => {
    tl.fromTo(g.querySelectorAll("[data-nui]"), { y: 70 }, { y: 0, stagger: 0.12 });
  });
  return (
    <svg ref={ref} {...SVG} className={className}>
      <defs>
        <clipPath id="vn-mat-vinh"><rect x={0} y={0} width={200} height={140} /></clipPath>
      </defs>
      <g clipPath="url(#vn-mat-vinh)">
        <path data-nui d="M18 140 C20 96 30 70 44 72 C56 74 52 110 60 140" />
        <path data-nui d="M62 140 C66 80 84 44 100 48 C118 52 112 104 124 140" />
        <path data-nui d="M126 140 C130 104 142 86 154 90 C168 94 166 120 176 140" />
      </g>
      <path d="M4 140 H196" strokeWidth={2.2} />
      <path d="M30 154 H70 M100 160 H150 M50 170 H110" opacity={0.45} />
    </svg>
  );
}

function ThuyenHang({ className }: { className?: string }) {
  const ref = useCuon((g, tl) => {
    tl.fromTo(g.querySelector("[data-thuyen]"), { x: -96, scale: 1.25 }, { x: 0, scale: 1, transformOrigin: "50% 50%" });
  });
  return (
    <svg ref={ref} {...SVG} className={className}>
      <path d="M20 150 C24 70 70 30 104 30 C140 30 182 70 186 150" strokeWidth={2.2} />
      <path d="M58 150 C62 106 82 84 104 84 C126 84 146 106 150 150" fill="currentColor" fillOpacity={0.14} />
      <path d="M0 150 H200" />
      <path d="M40 166 H90 M120 172 H170" opacity={0.45} />
      <g data-thuyen>
        <path d="M86 146 Q104 156 124 146" strokeWidth={2.4} />
        <circle cx={108} cy={139} r={3.4} fill="currentColor" />
        <path d="M108 142 L122 154" />
      </g>
    </svg>
  );
}

function SongCua({ className }: { className?: string }) {
  const ref = useCuon((g, tl) => {
    tl.fromTo(g.querySelector("[data-trai]"), { scaleX: 1 }, { scaleX: 0.18, transformOrigin: "0% 50%" }, 0);
    tl.fromTo(g.querySelector("[data-phai]"), { scaleX: 1 }, { scaleX: 0.18, transformOrigin: "100% 50%" }, 0);
    tl.fromTo(g.querySelector("[data-song]"), { opacity: 0.1 }, { opacity: 1 }, 0.3);
  });
  return (
    <svg ref={ref} {...SVG} className={className}>
      <path d="M30 60 H170 M24 52 Q100 30 176 52" strokeWidth={2.2} />
      <path d="M40 60 V170 M160 60 V170" />
      <path data-song d="M48 150 C78 140 92 160 120 150 S150 140 152 146" />
      <path data-song d="M50 162 C80 154 96 170 124 162" opacity={0.6} />
      <rect data-trai x={40} y={62} width={60} height={108} fill="currentColor" fillOpacity={0.18} />
      <rect data-phai x={100} y={62} width={60} height={108} fill="currentColor" fillOpacity={0.18} />
    </svg>
  );
}

function DenLong({ className }: { className?: string }) {
  const ref = useCuon((g, tl) => {
    tl.fromTo(g.querySelectorAll("[data-den]"), { fillOpacity: 0.05 }, { fillOpacity: 0.9, stagger: 0.14 });
  });
  const den = [[34, 60], [76, 84], [118, 64], [160, 88], [96, 130]];
  return (
    <svg ref={ref} {...SVG} className={className}>
      <path d="M0 40 Q100 70 200 40" opacity={0.5} />
      {den.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <path d={`M${x} ${y - 30} V${y - 16}`} opacity={0.5} />
          <ellipse data-den cx={x} cy={y} rx={13} ry={16} fill="currentColor" fillOpacity={0.9} />
          <path d={`M${x - 8} ${y - 15} H${x + 8} M${x - 8} ${y + 15} H${x + 8} M${x} ${y + 16} V${y + 26}`} />
        </g>
      ))}
    </svg>
  );
}

function SuongHoa({ className }: { className?: string }) {
  const ref = useCuon((g, tl) => {
    tl.fromTo(g.querySelectorAll("[data-canh]"), { y: -70, rotation: 0 }, { y: 0, rotation: 160, stagger: 0.08, transformOrigin: "50% 50%" }, 0);
    tl.fromTo(g.querySelectorAll("[data-suong]"), { x: -30 }, { x: 30 }, 0);
  });
  const canh = [[40, 120], [70, 150], [112, 132], [150, 160], [172, 118], [92, 176]];
  return (
    <svg ref={ref} {...SVG} className={className}>
      <path d="M60 110 L80 40 L100 110 M70 80 H90 M140 120 L156 60 L172 120 M146 96 H166" opacity={0.55} />
      <path data-suong d="M10 100 C50 90 80 108 120 98 S170 92 196 100" strokeWidth={5} opacity={0.25} />
      <path data-suong d="M0 130 C40 122 90 138 140 128 S180 124 200 130" strokeWidth={4} opacity={0.18} />
      {canh.map(([x, y]) => (
        <ellipse key={`${x}-${y}`} data-canh cx={x} cy={y} rx={5} ry={2.6} fill="currentColor" stroke="none" />
      ))}
    </svg>
  );
}

function DongDen({ className }: { className?: string }) {
  // Nhịp nhanh hơn mọi chương: vệt đèn chạy liên tục bằng CSS, tắt khi giảm chuyển động.
  return (
    <svg {...SVG} className={className}>
      <path d="M20 150 V70 H48 V150 M60 150 V40 H92 V150 M104 150 V90 H128 V150 M140 150 V56 H176 V150" opacity={0.45} />
      <path d="M0 160 H200 M0 184 H200" opacity={0.5} />
      <g className="vn-vet-den">
        <path d="M-60 168 H-10" strokeWidth={3} />
        <path d="M-150 176 H-90" strokeWidth={2} opacity={0.6} />
        <path d="M-110 172 H-40" strokeWidth={2.6} opacity={0.8} />
      </g>
    </svg>
  );
}

function HoangHon({ className }: { className?: string }) {
  const ref = useCuon((g, tl) => {
    tl.fromTo(g.querySelector("[data-mat-troi]"), { y: -80 }, { y: 0 });
  });
  return (
    <svg ref={ref} {...SVG} className={className}>
      <defs>
        <clipPath id="vn-tren-bien"><rect x={0} y={0} width={200} height={130} /></clipPath>
      </defs>
      <g clipPath="url(#vn-tren-bien)">
        <circle data-mat-troi cx={100} cy={126} r={34} fill="currentColor" fillOpacity={0.85} stroke="none" />
      </g>
      <path d="M0 130 H200" strokeWidth={2.2} />
      <path d="M66 144 H134 M78 156 H122 M90 168 H110" opacity={0.6} />
      <path d="M150 128 C152 100 160 84 168 70 M168 70 C160 72 152 70 146 64 M168 70 C172 62 180 58 188 58 M168 70 C176 74 182 80 186 88" opacity={0.6} />
    </svg>
  );
}

const BANG: Record<KieuHoaTiet, (p: { className?: string }) => React.JSX.Element> = {
  deo: Deo,
  "duong-tau": DuongTau,
  "nui-nuoc": NuiNuoc,
  "thuyen-hang": ThuyenHang,
  "song-cua": SongCua,
  "den-long": DenLong,
  "suong-hoa": SuongHoa,
  "dong-den": DongDen,
  "hoang-hon": HoangHon,
};

export function HoaTiet({ kieu, className }: { kieu: KieuHoaTiet; className?: string }) {
  const Ve = BANG[kieu];
  return <Ve className={className} />;
}
