"use client";

import { useTransition } from "react";
import { duplicateProduct } from "@/app/actions/catalog";

// 複製商品(含規格與選項,不含圖片);複本預設下架,完成後跳到複本的編輯頁
export default function DuplicateProductButton({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => duplicateProduct(id))}
      className={`${className ?? ""} disabled:opacity-50`}
    >
      複製
    </button>
  );
}
