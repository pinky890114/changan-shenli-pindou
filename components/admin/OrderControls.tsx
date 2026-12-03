"use client";

import { useTransition } from "react";
import {
  updateOrderStatus,
  toggleOrderPaid,
  deleteOrder,
} from "@/app/actions/orders";
import { ALL_ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/orders";
import type { OrderStatus } from "@prisma/client";

// 後台訂單操作:改狀態 / 標記收款 / 刪除
export default function OrderControls({
  orderId,
  status,
  paid,
  orderNo,
  showDelete = false,
}: {
  orderId: string;
  status: OrderStatus;
  paid: boolean;
  orderNo: string;
  showDelete?: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        value={status}
        disabled={pending}
        onChange={(e) =>
          startTransition(() =>
            updateOrderStatus(orderId, e.target.value as OrderStatus),
          )
        }
        className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-accent disabled:opacity-60"
      >
        {ALL_ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </option>
        ))}
      </select>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={paid}
          disabled={pending}
          onChange={(e) =>
            startTransition(() => toggleOrderPaid(orderId, e.target.checked))
          }
          className="h-4 w-4 accent-[var(--accent)]"
        />
        已收款
      </label>

      {showDelete && (
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (confirm(`確定刪除訂單 ${orderNo}?此操作無法復原。`)) {
              startTransition(() => deleteOrder(orderId));
            }
          }}
          className="text-sm text-gray-400 hover:text-red-600 disabled:opacity-50"
        >
          刪除訂單
        </button>
      )}
    </div>
  );
}
