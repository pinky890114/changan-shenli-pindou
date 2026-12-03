import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "結帳" };

// 結帳頁
export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight">結帳</h1>
      <p className="mb-6 mt-1 text-sm text-gray-500">
        先核對訂單明細與購買須知,下一步再填寫聯絡資料。
      </p>
      <CheckoutForm />
    </div>
  );
}
