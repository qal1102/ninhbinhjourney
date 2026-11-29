import type { NextConfig } from "next";
import { DAU_TRANG_BAO_MAT } from "./domain/bao-mat";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_BUILD_DIST_DIR ?? ".next",
  poweredByHeader: false,
  // Next 16 mặc định chỉ cho chất lượng 75: ảnh vùng to cả màn hình cần 85, ảnh tiêu đề Ninh Bình xin 95.
  images: { qualities: [75, 85, 95] },
  // Phông chữ tiếng Việt cho PDF văn bản đọc bằng fs lúc chạy, nên phải kèm vào gói hàm.
  outputFileTracingIncludes: {
    "/api/erp/van-ban/**": ["./lib/van-ban/phong-chu/*.ttf"],
  },
  // Ninh Bình là vùng duy nhất vận hành thật, có trang riêng. Chuyển hướng ở đây
  // để trả đúng mã 308 (trong trang, `app/loading.tsx` làm mọi lượt trả 200).
  // Next giữ nguyên `?lang=` và `source` khi chuyển.
  async redirects() {
    return [{ source: "/vung/ninh-binh", destination: "/ninh-binh", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
      // CSP có nonce đặt theo từng lượt tải ở `proxy.ts`; đây là phần cố định.
      { source: "/:path*", headers: [...DAU_TRANG_BAO_MAT] },
    ];
  },
};

export default nextConfig;
