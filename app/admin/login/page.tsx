"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/auth";

const initial: LoginState = {};

// 後台登入頁
export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(login, initial);

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-8">
        <div className="text-center">
          <h1 className="mt-2 text-xl font-bold">後台登入</h1>
          <p className="mt-1 text-sm text-gray-500">長安沈梨・管理後台</p>
        </div>

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">管理密碼</label>
            <input
              name="password"
              type="password"
              autoFocus
              className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>

          {state.error && (
            <p className="text-sm text-red-600" aria-live="polite">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
          >
            {pending ? "登入中…" : "登入"}
          </button>
        </form>
      </div>
    </main>
  );
}
