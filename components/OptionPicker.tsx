"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Lightbox from "@/components/Lightbox";
import { useCart } from "@/components/CartProvider";
import { formatDelta, formatDollar } from "@/lib/orders";
import {
  makeCartKey,
  type CartLineOption,
  type OptionDTO,
  type OptionGroupDTO,
  type ProductDetailDTO,
} from "@/lib/catalog-types";

// 規格選擇 + 數量 + 加入購物車
export default function OptionPicker({
  product,
}: {
  product: ProductDetailDTO;
}) {
  const router = useRouter();
  const { addLine } = useCart();

  // 每個群組選中的選項 id(單選群組最多一個,多選群組可多個)
  const [picked, setPicked] = useState<Record<string, string[]>>(() => {
    const init: Record<string, string[]> = {};
    for (const g of product.optionGroups) init[g.id] = [];
    return init;
  });
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  function toggle(group: OptionGroupDTO, option: OptionDTO) {
    setError(null);
    setAdded(false);
    setPicked((prev) => {
      const current = prev[group.id] ?? [];
      if (group.multiple) {
        return {
          ...prev,
          [group.id]: current.includes(option.id)
            ? current.filter((id) => id !== option.id)
            : [...current, option.id],
        };
      }
      // 單選:再次點擊同一項時,非必選群組可取消
      if (current.includes(option.id)) {
        return { ...prev, [group.id]: group.required ? current : [] };
      }
      return { ...prev, [group.id]: [option.id] };
    });
  }

  // 選中的選項攤平成購物車明細格式
  const chosen = useMemo<CartLineOption[]>(() => {
    const out: CartLineOption[] = [];
    for (const g of product.optionGroups) {
      for (const id of picked[g.id] ?? []) {
        const o = g.options.find((x) => x.id === id);
        if (o) {
          out.push({
            optionId: o.id,
            groupName: g.name,
            optionName: o.name,
            priceDelta: o.priceDelta,
          });
        }
      }
    }
    return out;
  }, [picked, product.optionGroups]);

  const deltaTotal = chosen.reduce((s, o) => s + o.priceDelta, 0);
  const unitPrice = product.basePrice + deltaTotal;

  // 尚未選擇的必選群組
  const missing = product.optionGroups.filter(
    (g) => g.required && (picked[g.id] ?? []).length === 0,
  );

  function handleAdd() {
    if (missing.length > 0) {
      setError(`請先選擇${missing.map((g) => g.name).join("、")}`);
      return;
    }
    const trimmedNote = note.trim();
    const key = makeCartKey(
      product.id,
      chosen.map((o) => o.optionId),
      trimmedNote,
    );
    addLine(
      {
        productId: product.id,
        productName: product.name,
        basePrice: product.basePrice,
        imageUrl: product.imageUrl,
        options: chosen,
        quantity,
        note: trimmedNote,
      },
      key,
    );
    setAdded(true);
    setError(null);
  }

  return (
    <div className="space-y-7">
      {/* 規格群組 */}
      {product.optionGroups.map((group) => {
        const current = picked[group.id] ?? [];
        return (
          <section key={group.id}>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h3 className="font-bold">{group.name}</h3>
              {group.required ? (
                <span className="rounded bg-accent-soft px-1.5 py-0.5 text-xs text-accent">
                  必選
                </span>
              ) : (
                <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                  選填
                </span>
              )}
              {group.multiple && (
                <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                  可複選
                </span>
              )}
            </div>
            {group.note && (
              <p className="mb-3 text-sm leading-relaxed text-gray-500">
                {group.note}
              </p>
            )}

            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {group.options.map((option) => {
                const selected = current.includes(option.id);
                return (
                  <li key={option.id}>
                    <div
                      className={`flex h-full flex-col overflow-hidden rounded-xl border-2 transition-colors ${
                        selected
                          ? "border-accent bg-accent-soft"
                          : "border-line bg-surface hover:border-accent/40"
                      }`}
                    >
                      {option.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setZoom({
                              src: option.imageUrl!,
                              alt: `${group.name} - ${option.name}`,
                            })
                          }
                          className="bead-grid aspect-square w-full cursor-zoom-in overflow-hidden bg-white"
                          aria-label={`放大檢視 ${option.name}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={option.imageUrl}
                            alt={option.name}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggle(group, option)}
                        className="flex flex-1 flex-col items-start gap-0.5 px-3 py-2 text-left"
                        aria-pressed={selected}
                      >
                        <span className="flex w-full items-center justify-between gap-1">
                          <span className="font-medium">{option.name}</span>
                          {selected && (
                            <span className="text-sm text-accent">✓</span>
                          )}
                        </span>
                        <span
                          className={`text-xs ${
                            option.priceDelta > 0
                              ? "text-accent"
                              : "text-gray-400"
                          }`}
                        >
                          {formatDelta(option.priceDelta)}
                        </span>
                        {option.description && (
                          <span className="mt-1 text-xs leading-relaxed text-gray-500">
                            {option.description}
                          </span>
                        )}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {group.options.length === 0 && (
              <p className="text-sm text-gray-400">此規格尚未開放選項</p>
            )}
          </section>
        );
      })}

      {/* 此件的備註 */}
      <section>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h3 className="font-bold">備註</h3>
          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
            選填
          </span>
        </div>
        <p className="mb-3 text-sm leading-relaxed text-gray-500">
          這件的特別要求,例:指定配件顏色、配色偏好。
          不同備註會分開列為兩筆,方便我們分別製作。
        </p>
        <textarea
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setAdded(false);
          }}
          maxLength={200}
          rows={2}
          placeholder="例:鑰匙圈希望藍色"
          className="w-full resize-y rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
      </section>

      {/* 計價與加入購物車 */}
      <section className="sticky bottom-0 -mx-4 border-t border-line bg-background/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/80">
        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>底價</span>
            <span>{formatDollar(product.basePrice)}</span>
          </div>
          {chosen
            .filter((o) => o.priceDelta !== 0)
            .map((o) => (
              <div
                key={o.optionId}
                className="flex justify-between text-gray-500"
              >
                <span>
                  {o.groupName}・{o.optionName}
                </span>
                <span>{formatDelta(o.priceDelta)}</span>
              </div>
            ))}
          <div className="flex items-baseline justify-between border-t border-line pt-2 text-base">
            <span className="font-medium">單件小計</span>
            <span className="text-xl font-bold text-accent">
              {formatDollar(unitPrice)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-line bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="h-10 w-10 text-lg text-gray-500 hover:text-accent"
              aria-label="減少數量"
            >
              −
            </button>
            <span className="w-10 text-center font-medium">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(99, q + 1))}
              className="h-10 w-10 text-lg text-gray-500 hover:text-accent"
              aria-label="增加數量"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="h-11 flex-1 rounded-lg bg-accent font-bold text-white transition-opacity hover:opacity-90"
          >
            加入購物車
          </button>
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {added && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            <span>已加入購物車 ✓</span>
            <button
              type="button"
              onClick={() => router.push("/cart")}
              className="font-bold underline"
            >
              前往購物車
            </button>
          </div>
        )}
      </section>

      {zoom && (
        <Lightbox src={zoom.src} alt={zoom.alt} onClose={() => setZoom(null)} />
      )}
    </div>
  );
}
