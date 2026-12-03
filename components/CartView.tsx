"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatDelta, formatDollar } from "@/lib/orders";
import { lineUnitPrice } from "@/lib/catalog-types";

// 購物車:明細、數量調整、前往結帳
export default function CartView() {
  const { lines, totalCount, totalAmount, ready, setQuantity, removeLine, clear } =
    useCart();

  if (!ready) {
    return (
      <p className="py-20 text-center text-gray-400">購物車讀取中…</p>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white/60 px-6 py-20 text-center">
        <p className="mt-4 text-gray-500">購物車還是空的</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-accent px-5 py-2.5 font-bold text-white hover:opacity-90"
        >
          去挑拼豆
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ul className="space-y-3">
        {lines.map((line) => {
          const unit = lineUnitPrice(line);
          return (
            <li
              key={line.key}
              className="flex gap-4 rounded-2xl border border-line bg-surface p-4"
            >
              <div className="bead-grid h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-accent-soft">
                {line.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={line.imageUrl}
                    alt={line.productName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                    無圖
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold leading-snug">{line.productName}</h3>
                  <button
                    type="button"
                    onClick={() => removeLine(line.key)}
                    className="shrink-0 text-sm text-gray-400 hover:text-red-600"
                  >
                    移除
                  </button>
                </div>

                {/* 規格明細 */}
                <ul className="mt-1.5 space-y-0.5 text-sm text-gray-500">
                  {line.options.map((o) => (
                    <li key={o.optionId} className="flex gap-2">
                      <span className="text-gray-400">{o.groupName}</span>
                      <span>{o.optionName}</span>
                      {o.priceDelta !== 0 && (
                        <span className="text-accent">
                          {formatDelta(o.priceDelta)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>

                {line.note && (
                  <p className="mt-1.5 rounded-lg bg-accent-soft/60 px-2.5 py-1.5 text-xs leading-relaxed text-gray-600">
                    <span className="text-gray-400">備註　</span>
                    {line.note}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center rounded-lg border border-line">
                    <button
                      type="button"
                      onClick={() => setQuantity(line.key, line.quantity - 1)}
                      className="h-9 w-9 text-gray-500 hover:text-accent"
                      aria-label="減少數量"
                    >
                      −
                    </button>
                    <span className="w-9 text-center text-sm font-medium">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(line.key, line.quantity + 1)}
                      className="h-9 w-9 text-gray-500 hover:text-accent"
                      aria-label="增加數量"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-sm text-gray-500">
                    {formatDollar(unit)} × {line.quantity} ={" "}
                    <span className="font-bold text-foreground">
                      {formatDollar(unit * line.quantity)}
                    </span>
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="rounded-2xl border border-line bg-white/80 p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-gray-500">共 {totalCount} 件</span>
          <span className="text-2xl font-bold text-accent">
            {formatDollar(totalAmount)}
          </span>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/checkout"
            className="h-11 flex-1 rounded-lg bg-accent text-center font-bold leading-[2.75rem] text-white hover:opacity-90"
          >
            前往結帳・核對明細
          </Link>
          <Link
            href="/"
            className="h-11 rounded-lg border border-line bg-white px-5 text-center font-medium leading-[2.75rem] text-gray-600 hover:bg-accent-soft"
          >
            繼續選購
          </Link>
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirm("確定要清空購物車?")) clear();
          }}
          className="mt-3 text-sm text-gray-400 hover:text-red-600"
        >
          清空購物車
        </button>
      </div>
    </div>
  );
}
