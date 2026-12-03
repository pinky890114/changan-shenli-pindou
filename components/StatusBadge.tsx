import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/orders";
import type { OrderStatus } from "@prisma/client";

// 訂單狀態標籤
export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${ORDER_STATUS_STYLES[status]}`}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
