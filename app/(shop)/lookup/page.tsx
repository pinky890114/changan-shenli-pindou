import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { normalizeOrderNo } from "@/lib/orders";
import StatusBadge from "@/components/StatusBadge";

export const metadata: Metadata = { title: "查訂單" };

// 查訂單:輸入訂單編號查詢進度
export default async function LookupPage({
  searchParams,
}: PageProps<"/lookup">) {
  const params = await searchParams;
  const raw = params.no;
  const first = Array.isArray(raw) ? raw[0] : raw;
  const orderNo = first ? normalizeOrderNo(first) : undefined;

  // 送出表單後導向帶查詢字串的網址,讓結果可被分享/重新載入
  async function search(formData: FormData) {
    "use server";
    const no = String(formData.get("no") || "").trim();
    redirect(no ? `/lookup?no=${encodeURIComponent(no)}` : "/lookup");
  }

  const order = orderNo
    ? await prisma.order.findUnique({
        where: { orderNo },
        select: {
          orderNo: true,
          nickname: true,
          status: true,
          totalAmount: true,
          createdAt: true,
          items: { select: { quantity: true } },
        },
      })
    : null;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold tracking-tight">查訂單</h1>
      <p className="mb-6 text-sm text-gray-500">
        請輸入下單時取得的完整訂單編號(含後方英數代碼),例:P20261203-0001-K7M2QX
      </p>

      <form action={search} className="flex gap-2">
        <input
          name="no"
          defaultValue={orderNo ?? ""}
          placeholder="訂單編號"
          className="flex-1 rounded-lg border border-line bg-white px-3 py-2.5 font-mono outline-none focus:border-accent"
        />
        <button
          type="submit"
          className="rounded-lg bg-accent px-5 font-bold text-white hover:opacity-90"
        >
          查詢
        </button>
      </form>

      {orderNo && !order && (
        <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          找不到訂單編號 <span className="font-mono">{orderNo}</span>
          ,請確認是否輸入正確。
        </p>
      )}

      {order && (
        <Link
          href={`/order/${order.orderNo}`}
          className="mt-6 block rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono font-bold tracking-wider">
              {order.orderNo}
            </span>
            <StatusBadge status={order.status} />
          </div>
          <dl className="mt-3 space-y-1 text-sm text-gray-500">
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-gray-400">暱稱</dt>
              <dd>{order.nickname}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-gray-400">品項</dt>
              <dd>{order.items.reduce((s, i) => s + i.quantity, 0)} 件</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-gray-400">下單時間</dt>
              <dd>{order.createdAt.toLocaleString("zh-TW")}</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm font-medium text-accent">
            查看完整訂單 →
          </p>
        </Link>
      )}
    </div>
  );
}
