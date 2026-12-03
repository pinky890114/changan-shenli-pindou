import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatTWD, ORDER_STATUS_FLOW } from "@/lib/orders";
import StatusBadge from "@/components/StatusBadge";

// 後台訂單列表
export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { select: { quantity: true } } },
  });

  // 待處理 = 尚未寄出且未取消
  const pendingCount = orders.filter(
    (o) => ORDER_STATUS_FLOW.indexOf(o.status) < ORDER_STATUS_FLOW.indexOf("SHIPPED"),
  ).length;
  const unpaidCount = orders.filter(
    (o) => !o.paid && o.status !== "CANCELLED",
  ).length;
  const revenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div>
      <h1 className="mb-5 text-xl font-bold">訂單管理</h1>

      <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["訂單總數", String(orders.length)],
          ["待處理", String(pendingCount)],
          ["未收款", String(unpaidCount)],
          ["有效訂單金額", formatTWD(revenue)],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-line bg-white px-4 py-3"
          >
            <dt className="text-xs text-gray-500">{label}</dt>
            <dd className="mt-0.5 text-lg font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      {orders.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-white px-4 py-16 text-center text-gray-500">
          還沒有訂單。
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/admin/orders/${o.id}`}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 hover:bg-accent-soft/40"
              >
                <span className="font-mono text-sm font-bold tracking-wide">
                  {o.orderNo}
                </span>
                <StatusBadge status={o.status} />
                {!o.paid && o.status !== "CANCELLED" && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
                    未收款
                  </span>
                )}
                <span className="text-sm">{o.nickname}</span>
                <span className="text-sm text-gray-500">
                  {o.items.reduce((s, i) => s + i.quantity, 0)} 件
                </span>
                <span className="ml-auto text-sm font-bold">
                  {formatTWD(o.totalAmount)}
                </span>
                <span className="w-full text-xs text-gray-400 sm:w-auto">
                  {o.createdAt.toLocaleString("zh-TW")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
