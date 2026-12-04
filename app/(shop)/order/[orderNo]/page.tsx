import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  CONTACT_TYPE_LABELS,
  maskContact,
  normalizeOrderNo,
  ORDER_STATUS_DESCRIPTIONS,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
} from "@/lib/orders";
import StatusBadge from "@/components/StatusBadge";
import OrderDetail from "@/components/OrderDetail";
import ClearCart from "@/components/ClearCart";

// 訂單頁:下單完成後導向此頁,也可由查訂單進入
export default async function OrderPage({
  params,
}: PageProps<"/order/[orderNo]">) {
  const { orderNo: rawOrderNo } = await params;
  const orderNo = normalizeOrderNo(rawOrderNo);

  const order = await prisma.order.findUnique({
    where: { orderNo },
    include: { items: { include: { options: true } } },
  });

  if (!order) notFound();

  const currentStep = ORDER_STATUS_FLOW.indexOf(order.status);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* 進入此頁代表訂單已成立,清空購物車 */}
      <ClearCart />

      <div className="mb-6 rounded-2xl border border-line bg-white/80 p-6 text-center">
        <p className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-2xl text-white">
          ✓
        </p>
        <h1 className="mt-3 text-xl font-bold">訂單已成立</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-500">
          我們會透過您填寫的{CONTACT_TYPE_LABELS[order.contactType]}
          與您聯繫,核對規格與金額後開始製作。
        </p>
        <p className="mt-4 inline-block rounded-lg bg-accent-soft px-4 py-2 font-mono text-lg font-bold tracking-wider text-accent">
          {order.orderNo}
        </p>
        <p className="mt-2 text-xs text-gray-400">
          請保留此訂單編號,可於「查訂單」隨時查看進度
        </p>
      </div>

      {/* 進度 */}
      <section className="mb-6 rounded-2xl border border-line bg-surface p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">訂單進度</h2>
          <StatusBadge status={order.status} />
        </div>

        {order.status === "CANCELLED" ? (
          <p className="text-sm text-gray-500">
            {ORDER_STATUS_DESCRIPTIONS.CANCELLED}
          </p>
        ) : (
          <>
            {/* 7 階流程:窄螢幕直排,寬螢幕橫排 */}
            <ol className="hidden items-start sm:flex">
              {ORDER_STATUS_FLOW.map((status, i) => {
                const done = i <= currentStep;
                return (
                  <li
                    key={status}
                    className="flex flex-1 flex-col items-center text-center"
                  >
                    <div className="flex w-full items-center">
                      <span
                        className={`h-0.5 flex-1 ${
                          i === 0
                            ? "bg-transparent"
                            : i <= currentStep
                              ? "bg-accent"
                              : "bg-line"
                        }`}
                      />
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          done
                            ? "bg-accent text-white"
                            : "bg-line text-gray-500"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span
                        className={`h-0.5 flex-1 ${
                          i === ORDER_STATUS_FLOW.length - 1
                            ? "bg-transparent"
                            : i < currentStep
                              ? "bg-accent"
                              : "bg-line"
                        }`}
                      />
                    </div>
                    <span
                      className={`mt-1.5 px-0.5 text-xs leading-tight ${
                        done ? "font-medium text-foreground" : "text-gray-400"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[status]}
                    </span>
                  </li>
                );
              })}
            </ol>

            {/* 窄螢幕:直排 */}
            <ol className="space-y-0 sm:hidden">
              {ORDER_STATUS_FLOW.map((status, i) => {
                const done = i <= currentStep;
                const isLast = i === ORDER_STATUS_FLOW.length - 1;
                return (
                  <li key={status} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          done ? "bg-accent text-white" : "bg-line text-gray-500"
                        }`}
                      >
                        {i + 1}
                      </span>
                      {!isLast && (
                        <span
                          className={`w-0.5 flex-1 ${
                            i < currentStep ? "bg-accent" : "bg-line"
                          }`}
                        />
                      )}
                    </div>
                    <span
                      className={`pb-3 pt-1 text-sm ${
                        done ? "font-medium text-foreground" : "text-gray-400"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[status]}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 rounded-lg bg-accent-soft/50 px-3 py-2.5 text-sm leading-relaxed text-gray-600">
              {ORDER_STATUS_DESCRIPTIONS[order.status]}
            </p>
          </>
        )}
      </section>

      {/* 訂購資料 */}
      <section className="mb-6 rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-bold">訂購資料</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex gap-3">
            <dt className="w-20 shrink-0 text-gray-400">暱稱</dt>
            <dd>{order.nickname}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-20 shrink-0 text-gray-400">聯絡方式</dt>
            <dd>
              {CONTACT_TYPE_LABELS[order.contactType]}・{maskContact(order.contact)}
            </dd>
          </div>
          {order.note && (
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-gray-400">備註</dt>
              <dd className="prewrap">{order.note}</dd>
            </div>
          )}
          <div className="flex gap-3">
            <dt className="w-20 shrink-0 text-gray-400">下單時間</dt>
            <dd>{order.createdAt.toLocaleString("zh-TW")}</dd>
          </div>
        </dl>
      </section>

      {/* 明細 */}
      <section className="mb-6">
        <h2 className="mb-3 font-bold">訂單明細</h2>
        <OrderDetail items={order.items} totalAmount={order.totalAmount} />
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="h-11 flex-1 rounded-lg bg-accent text-center font-bold leading-[2.75rem] text-white hover:opacity-90"
        >
          繼續選購
        </Link>
        <Link
          href="/policy"
          className="h-11 rounded-lg border border-line bg-white px-5 text-center font-medium leading-[2.75rem] text-gray-600 hover:bg-accent-soft"
        >
          購買須知
        </Link>
      </div>
    </div>
  );
}
