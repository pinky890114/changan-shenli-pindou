"use server";

import { checkPassword, createSession, destroySession } from "@/lib/auth";
import {
  clearLoginFailures,
  isLoginLocked,
  recordLoginFailure,
} from "@/lib/login-limiter";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

// 取得來源 IP:本站在 nginx 後面,nginx 會把真實位址放進這兩個標頭
async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export type LoginState = { error?: string };

// 後台登入
export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const password = String(formData.get("password") || "");
  const ip = await clientIp();
  if (isLoginLocked(ip)) {
    return { error: "嘗試次數過多,請稍後再試" };
  }
  if (!checkPassword(password)) {
    recordLoginFailure(ip);
    // 每次失敗固定延遲,拖慢猜測速度
    await new Promise((r) => setTimeout(r, 500));
    return { error: "密碼錯誤" };
  }
  clearLoginFailures(ip);
  await createSession();
  redirect("/admin/products");
}

// 後台登出
export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
