import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { logout } from "@/app/actions/auth";

// 後台框架:守衛未登入者,提供導覽
export default async function AdminLayout({
  children,
}: LayoutProps<"/admin">) {
  if (!(await isAuthenticated())) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/admin/products" className="font-bold">
              管理後台
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/admin/products"
                className="rounded-lg px-3 py-1.5 text-gray-600 hover:bg-accent-soft"
              >
                商品
              </Link>
              <Link
                href="/admin/orders"
                className="rounded-lg px-3 py-1.5 text-gray-600 hover:bg-accent-soft"
              >
                訂單
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Link
              href="/"
              target="_blank"
              className="text-gray-500 hover:text-foreground"
            >
              前台 ↗
            </Link>
            <form action={logout}>
              <button className="text-gray-500 hover:text-foreground">
                登出
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="flex-1 bg-background">
        <div className="mx-auto max-w-6xl px-4 py-6">{children}</div>
      </main>
    </div>
  );
}
