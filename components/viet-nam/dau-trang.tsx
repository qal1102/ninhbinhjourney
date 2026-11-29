"use client";

import Link from "next/link";
import { Suspense } from "react";
import { THUONG_HIEU } from "@/content/viet-nam/thuong-hieu";
import type { NgonNgu } from "@/lib/ngon-ngu";
import { NutNgonNgu } from "@/components/shared/nut-ngon-ngu";
import { lienKetTheoNgonNgu } from "./chu";

/** Đầu trang của trang vùng: tên cổng về trang chủ, nút VI/EN. */
export function DauTrangVietNam({ lang }: { lang: NgonNgu }) {
  return (
    <header className="vn-dau-trang absolute inset-x-0 top-0 z-[60] flex items-center justify-between gap-3 px-4 py-2 sm:px-8" style={{ color: "var(--vn-chu)" }}>
      <Link href={lienKetTheoNgonNgu("/", lang)} className="vn-thuong-hieu inline-flex min-h-11 items-center">
        {THUONG_HIEU.ten[lang]}
      </Link>
      <Suspense fallback={null}>
        <NutNgonNgu lang={lang} tone="dark" />
      </Suspense>
    </header>
  );
}
