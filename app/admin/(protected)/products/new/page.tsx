import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";

// 新增商品
export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/products"
        className="mb-4 inline-block text-sm text-gray-500 hover:text-accent"
      >
        ← 回商品列表
      </Link>
      <h1 className="mb-5 text-xl font-bold">新增商品</h1>
      <div className="rounded-xl border border-line bg-white p-6">
        <ProductForm />
      </div>
      <p className="mt-3 text-sm text-gray-500">
        建立後會進入編輯頁,即可新增「門派」與「特殊燙」等規格。
      </p>
    </div>
  );
}
