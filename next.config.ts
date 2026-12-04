import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // 預設只有 1MB,但商品圖片最大允許 5MB(見 lib/upload.ts);
      // 限制是整個 request body(含 multipart 開銷與其他欄位),所以留餘裕設 6MB。
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
