"use client";

import { useTransition } from "react";
import { toggleProductActive, deleteProduct } from "@/app/actions/catalog";
import DuplicateProductButton from "@/components/admin/DuplicateProductButton";

// 商品列表上的上下架 / 複製 / 刪除
export default function ProductRowActions({
  id,
  name,
  active,
}: {
  id: string;
  name: string;
  active: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2 text-sm">
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => toggleProductActive(id, !active))}
        className="text-gray-500 hover:text-accent disabled:opacity-50"
      >
        {active ? "下架" : "上架"}
      </button>
      <DuplicateProductButton
        id={id}
        className="text-gray-500 hover:text-accent"
      />
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`確定刪除商品「${name}」?規格與選項會一併刪除。`)) {
            startTransition(() => deleteProduct(id));
          }
        }}
        className="text-gray-400 hover:text-red-600 disabled:opacity-50"
      >
        刪除
      </button>
    </div>
  );
}
