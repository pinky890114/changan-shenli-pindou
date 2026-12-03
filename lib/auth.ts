import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE_NAME = "pindou_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 天

function getSecret(): string {
  return process.env.AUTH_SECRET || "dev-insecure-secret";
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
  if (password.length !== expected.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(password),
    Buffer.from(expected),
  );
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
