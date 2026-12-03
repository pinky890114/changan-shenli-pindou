"use client";

import { useState } from "react";
import Lightbox from "@/components/Lightbox";
import type { ProductImageDTO } from "@/lib/catalog-types";

// 商品圖:主圖 + 附圖縮圖列,點擊可放大
export default function ProductGallery({
  name,
  imageUrl,
  images,
}: {
  name: string;
  imageUrl: string | null;
  images: ProductImageDTO[];
}) {
  const all = [
    ...(imageUrl ? [{ id: "main", imageUrl, caption: null }] : []),
    ...images,
  ];
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const active = all[activeIdx];

  if (all.length === 0) {
    return (
      <div className="bead-grid flex aspect-square items-center justify-center rounded-2xl border border-line bg-accent-soft text-sm text-gray-400">
        尚無圖片
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setZoomed(true)}
        className="bead-grid block aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-accent-soft"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={active.imageUrl}
          alt={active.caption || name}
          className="h-full w-full object-cover"
        />
      </button>

      {active.caption && (
        <p className="text-center text-sm text-gray-500">{active.caption}</p>
      )}

      {all.length > 1 && (
        <ul className="flex flex-wrap gap-2">
          {all.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setActiveIdx(i)}
                className={`h-16 w-16 overflow-hidden rounded-lg border-2 transition-colors ${
                  i === activeIdx
                    ? "border-accent"
                    : "border-line hover:border-accent/50"
                }`}
                aria-label={`檢視第 ${i + 1} 張圖`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.imageUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {zoomed && (
        <Lightbox
          src={active.imageUrl}
          alt={active.caption || name}
          onClose={() => setZoomed(false)}
        />
      )}
    </div>
  );
}
