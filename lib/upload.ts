import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

// 注意:不可放在 public/ 底下 —— Next.js 16 的 production server(next start)
// 只會提供 build 當下就存在的靜態檔案,執行期間才寫入 public/ 的檔案不會被讀到。
// 因此圖片改放這裡,並透過 app/uploads/[filename]/route.ts 動態讀取回傳。
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads");
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

// 儲存上傳的圖片,回傳可直接使用的網址路徑(/uploads/xxx.jpg)。
// 若沒有檔案則回傳 null;檔案不合法則丟出錯誤。
export async function saveUploadedImage(
  file: File | null,
): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (!ALLOWED.has(file.type)) {
    throw new Error("圖片格式僅支援 JPG / PNG / WebP / GIF");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("圖片大小不可超過 5MB");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : file.type === "image/gif"
          ? "gif"
          : "jpg";
  const filename = `${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, filename), buffer);

  return `/uploads/${filename}`;
}
