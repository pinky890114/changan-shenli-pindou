import Link from "next/link";
import CartBadge from "@/components/CartBadge";

// 前台網站頁首
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight">
            長安沈梨
          </span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/" className="text-gray-600 hover:text-foreground">
            商品
          </Link>
          <Link href="/policy" className="text-gray-600 hover:text-foreground">
            購買須知
          </Link>
          <Link href="/lookup" className="text-gray-600 hover:text-foreground">
            查訂單
          </Link>
          <CartBadge />
        </nav>
      </div>
    </header>
  );
}
