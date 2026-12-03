"use client";

import { useActionState, useTransition } from "react";
import {
  addProductImage,
  deleteProductImage,
  type FormState,
} from "@/app/actions/catalog";

const initial: FormState = {};

type ImageRow = {
  id: string;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
};

// 商品附圖管理
export default function ProductImageManager({
  productId,
  images,
}: {
  productId: string;
  images: ImageRow[];
}) {
  const [state, formAction, pending] = useActionState(
    addProductImage.bind(null, productId),
    initial,
  );
  const [deleting, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      {images.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {images.map((img) => (
            <li key={img.id} className="w-28">
              <div className="overflow-hidden rounded-lg border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.imageUrl}
                  alt={img.caption ?? ""}
                  className="h-28 w-28 object-cover"
                />
              </div>
              <p className="mt-1 truncate text-xs text-gray-500">
                {img.caption || `#${img.sortOrder}`}
              </p>
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  if (confirm("確定刪除這張圖?")) {
                    startTransition(() => deleteProductImage(img.id));
                  }
                }}
                className="text-xs text-gray-400 hover:text-red-600 disabled:opacity-50"
              >
                刪除
              </button>
            </li>
          ))}
        </ul>
      )}

      <form
        action={formAction}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-line bg-gray-50/60 p-4"
      >
        <label className="block min-w-48 flex-1">
          <span className="mb-1 block text-xs text-gray-500">附圖</span>
          <input
            name="image"
            type="file"
            accept="image/*"
            required
            className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-sm file:mr-3 file:rounded file:border-0 file:bg-accent-soft file:px-2 file:py-1 file:text-accent"
          />
        </label>
        <label className="block min-w-40 flex-1">
          <span className="mb-1 block text-xs text-gray-500">
            圖說(選填)
          </span>
          <input
            name="caption"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>
        <label className="block w-20">
          <span className="mb-1 block text-xs text-gray-500">排序</span>
          <input
            name="sortOrder"
            type="number"
            defaultValue={0}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-accent px-4 py-2 text-sm font-medium text-accent hover:bg-accent-soft disabled:opacity-60"
        >
          {pending ? "上傳中…" : "+ 附圖"}
        </button>
        {state.error && (
          <p className="w-full text-sm text-red-600">{state.error}</p>
        )}
      </form>
    </div>
  );
}
