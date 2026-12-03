import Link from "next/link";
import { SHORT_NOTICE } from "@/lib/policy";

// 前台網站頁尾
export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-white/60">
      <div className="mx-auto max-w-5xl space-y-3 px-4 py-8 text-sm text-gray-500">
        <p className="leading-relaxed">{SHORT_NOTICE}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/policy" className="text-accent hover:underline">
            完整購買須知
          </Link>
          <Link href="/lookup" className="hover:underline">
            訂單查詢
          </Link>
          <Link href="/admin/login" className="hover:underline">
            後台
          </Link>
        </div>
      </div>
    </footer>
  );
}
