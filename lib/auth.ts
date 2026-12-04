import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE_NAME = "pindou_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 天

// 這些值只是 .env.example 的範例或開發用預設,正式環境不可使用
const PLACEHOLDERS = new Set(["dev-insecure-secret", "change-me"]);
const isProd = () => process.env.NODE_ENV === "production";

// 延遲到第一次使用才檢查(不在 import 時),這樣沒有金鑰的 next build 也能通過。
// 正式環境缺少或使用過弱的 AUTH_SECRET 時直接丟錯,避免任何人都能偽造後台 cookie。
function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (isProd()) {
    if (!secret || secret.length < 32 || PLACEHOLDERS.has(secret)) {
      throw new Error(
        "AUTH_SECRET 未設定、少於 32 字元或仍是範例值;請用 `openssl rand -hex 32` 產生",
      );
    }
    return secret;
  }
  return secret || "dev-insecure-secret"; // 僅限本機開發
}

// 簽出一個帶到期時間的 token:payload.signature
function sign(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verify(token: string | undefined): boolean {
  if (!token) return false;
  const idx = token.lastIndexOf(".");
  if (idx < 0) return false;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  // 時間安全比較
  if (
    sig.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  ) {
    return false;
  }
  const expiresAt = Number(payload.split("|")[1]);
  if (!expiresAt || Date.now() > expiresAt) return false;
  return true;
}

// 檢查密碼是否正確
export function checkPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  if (isProd() && PLACEHOLDERS.has(expected)) {
    console.error("ADMIN_PASSWORD 仍是範例值,正式環境拒絕登入");
    return false;
  }
  // 先各自做 SHA-256 再比較,長度固定,不會洩漏密碼長度
  const a = crypto.createHash("sha256").update(password).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// 建立登入 session(寫入 cookie)
export async function createSession(): Promise<void> {
  const expiresAt = Date.now() + MAX_AGE * 1000;
  const token = sign(`admin|${expiresAt}`);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

// 清除 session(登出)
export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

// 目前請求是否為已登入的管理員
export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verify(store.get(COOKIE_NAME)?.value);
}
