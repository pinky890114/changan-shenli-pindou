import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatTWD } from "@/lib/orders";
import ProductRowActions from "@/components/admin/ProductRowActions";

// 後台商品列表
export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      _count: { select: { optionGroups: true, images: true } },
      optionGroups: { select: { _count: { select: { options: true } } } },
    },
  });

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-xl font-bold">商品管理</h1>
        <Link
          href="/admin/products/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          + 新增商品
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-white px-4 py-16 text-center text-gray-500">
          還沒有商品,先新增一個吧。
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
          {products.map((p) => {
            const optionCount = p.optionGroups.reduce(
              (s, g) => s + g._count.options,
              0,
            );
            return (
              <li
                key={p.id}
                className={`flex flex-wrap items-center gap-4 p-4 ${
                  p.active ? "" : "bg-gray-50"
                }`}
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-accent-soft">
                  {p.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
                      無圖
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="font-medium hover:text-accent"
                    >
                      {p.name}
                    </Link>
                    {!p.active && (
                      <span className="rounded bg-gray-200 px-1.5 py-0.5 text-xs text-gray-600">
                        已下架
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    底價 {formatTWD(p.basePrice)}・{p._count.optionGroups}{" "}
                    組規格 / {optionCount} 個選項・附圖 {p._count.images} 張・排序{" "}
                    {p.sortOrder}
                  </p>
                </div>

                <Link
                  href={`/admin/products/${p.id}`}
                  className="rounded-lg border border-line px-3 py-1.5 text-sm text-gray-600 hover:bg-accent-soft"
                >
                  編輯
                </Link>
                <ProductRowActions id={p.id} name={p.name} active={p.active} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
