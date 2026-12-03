import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CONTACT_TYPE_LABELS, formatTWD } from "@/lib/orders";
import StatusBadge from "@/components/StatusBadge";
import OrderDetail from "@/components/OrderDetail";
import OrderControls from "@/components/admin/OrderControls";

// 後台單筆訂單
export default async function AdminOrderPage({
  params,
}: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { options: true } } },
  });

  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/orders"
          className="text-sm text-gray-500 hover:text-accent"
        >
          ← 回訂單列表
        </Link>
        <Link
          href={`/order/${order.orderNo}`}
          target="_blank"
          className="text-sm text-gray-500 hover:text-accent"
        >
          客人看到的頁面 ↗
        </Link>
      </div>

      <header className="flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-xl font-bold tracking-wide">
          {order.orderNo}
        </h1>
        <StatusBadge status={order.status} />
        {order.paid ? (
          <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
            已收款
          </span>
        ) : (
          <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
            未收款
          </span>
        )}
        <span className="ml-auto text-lg font-bold">
          {formatTWD(order.totalAmount)}
        </span>
      </header>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="mb-3 font-bold">訂單操作</h2>
        <OrderControls
          orderId={order.id}
          orderNo={order.orderNo}
          status={order.status}
          paid={order.paid}
          showDelete
        />
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="mb-3 font-bold">客人資料</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex gap-3">
            <dt className="w-24 shrink-0 text-gray-400">暱稱</dt>
            <dd className="font-medium">{order.nickname}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-24 shrink-0 text-gray-400">聯絡管道</dt>
            <dd>{CONTACT_TYPE_LABELS[order.contactType]}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-24 shrink-0 text-gray-400">聯絡方式</dt>
            <dd className="font-medium select-all">{order.contact}</dd>
          </div>
          {order.note && (
            <div className="flex gap-3">
              <dt className="w-24 shrink-0 text-gray-400">備註</dt>
              <dd className="prewrap">{order.note}</dd>
            </div>
          )}
          <div className="flex gap-3">
            <dt className="w-24 shrink-0 text-gray-400">同意須知</dt>
            <dd>{order.agreedTerms ? "已勾選同意 ✓" : "未勾選"}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-24 shrink-0 text-gray-400">下單時間</dt>
            <dd>{order.createdAt.toLocaleString("zh-TW")}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 className="mb-3 font-bold">製作明細</h2>
        <OrderDetail items={order.items} totalAmount={order.totalAmount} />
      </section>
    </div>
  );
}
