"use server";

import { checkPassword, createSession, destroySession } from "@/lib/auth";
import { redirect } from "next/navigation";

export type LoginState = { error?: string };

// 後台登入
export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const password = String(formData.get("password") || "");
  if (!checkPassword(password)) {
    return { error: "密碼錯誤" };
  }
  await createSession();
  redirect("/admin/products");
}

// 後台登出
export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
