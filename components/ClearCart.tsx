"use client";

import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";

// 掛在訂單完成頁:訂單已成立,清空購物車
// (effect 只在瀏覽器端執行,此時 localStorage 必定可用)
export default function ClearCart() {
  const { clear } = useCart();

  useEffect(() => {
    clear();
  }, [clear]);

  return null;
}
