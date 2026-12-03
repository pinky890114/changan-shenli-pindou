import type { Metadata } from "next";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "購物車" };

// 購物車頁
export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">購物車</h1>
      <CartView />
    </div>
  );
}
