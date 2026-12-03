"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";

// 頁首購物車入口,顯示目前件數
export default function CartBadge() {
  const { totalCount, ready } = useCart();

  return (
    <Link
      href="/cart"
      className="relative rounded-lg border border-line bg-white px-3 py-1.5 text-sm hover:bg-accent-soft transition-colors"
    >
      購物車
      {ready && totalCount > 0 && (
        <span className="absolute -right-2 -top-2 min-w-5 rounded-full bg-accent px-1.5 text-center text-xs font-bold leading-5 text-white">
          {totalCount}
        </span>
      )}
    </Link>
  );
}
