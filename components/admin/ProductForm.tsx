"use client";

import { useActionState } from "react";
import { createProduct, updateProduct, type FormState } from "@/app/actions/catalog";

const initial: FormState = {};

type Defaults = {
  name: string;
  basePrice: number;
  summary: string;
  description: string;
  sortOrder: number;
  imageUrl: string | null;
};

// 商品新增 / 編輯表單
export default function ProductForm({
  productId,
  defaults,
}: {
  productId?: string;
  defaults?: Defaults;
}) {
  const action = productId
    ? updateProduct.bind(null, productId)
    : createProduct;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium">
            商品名稱 <span className="text-accent">*</span>
          </span>
          <input
            name="name"
            defaultValue={defaults?.name}
            required
            placeholder="例:門派徽章・小款"
            className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">
            底價 <span className="text-accent">*</span>
          </span>
          <span className="ml-1 text-xs text-gray-400">
            不含規格加價
          </span>
          <input
            name="basePrice"
            type="number"
            min={0}
            step={1}
            defaultValue={defaults?.basePrice ?? 0}
            required
            className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">排序</span>
          <span className="ml-1 text-xs text-gray-400">數字小的排前面</span>
          <input
            name="sortOrder"
            type="number"
            step={1}
            defaultValue={defaults?.sortOrder ?? 0}
            className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium">一句話簡介</span>
          <span className="ml-1 text-xs text-gray-400">首頁卡片顯示</span>
          <input
            name="summary"
            defaultValue={defaults?.summary}
            placeholder="例:經典門派標誌,約 5 公分,可做吊飾或別針。"
            className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium">商品說明</span>
          <span className="ml-1 text-xs text-gray-400">可換行</span>
          <textarea
            name="description"
            defaultValue={defaults?.description}
            rows={4}
            className="mt-1.5 w-full resize-y rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium">主圖</span>
          <span className="ml-1 text-xs text-gray-400">
            JPG / PNG / WebP / GIF,5MB 內
            {productId ? ";留空則保留原圖" : ""}
          </span>
          <input
            name="image"
            type="file"
            accept="image/*"
            className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-accent-soft file:px-3 file:py-1 file:text-accent"
          />
        </label>
      </div>

      {defaults?.imageUrl && (
        <div>
          <p className="mb-1.5 text-xs text-gray-500">目前主圖</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={defaults.imageUrl}
            alt="目前主圖"
            className="h-28 w-28 rounded-lg border border-line object-cover"
          />
        </div>
      )}

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          已儲存 ✓
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "儲存中…" : productId ? "儲存商品" : "建立商品"}
      </button>
    </form>
  );
}
