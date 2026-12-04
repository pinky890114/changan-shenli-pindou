import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDollar } from "@/lib/orders";
import { SHORT_NOTICE } from "@/lib/policy";

// 每次請求都查資料庫;否則 next build 會用建置當下的資料庫內容預先產生靜態頁
export const dynamic = "force-dynamic";

// 首頁:商品清單與底價
export default async function HomePage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      basePrice: true,
      summary: true,
      imageUrl: true,
      _count: { select: { optionGroups: true } },
    },
  });

  return (
    <div>
      {/* 標題區 */}
      <section className="bead-grid border-b border-line">
        <div className="mx-auto max-w-5xl px-4 py-14 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            長安沈梨・手作拼豆
          </h1>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-gray-600">
            選好門派、配件與特殊燙加入購物車,送出訂單後我們會與您聯繫。
          </p>
          <p className="mt-6 inline-block rounded-full bg-white/80 px-4 py-1.5 text-sm text-gray-500 ring-1 ring-line">
            製作期 7-21 個工作日・手作商品難免微瑕
          </p>
        </div>
      </section>

      {/* 商品清單 */}
      <section className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-xl font-bold">全部商品</h2>
          <span className="text-sm text-gray-500">
            共 {products.length} 款
          </span>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white/60 px-6 py-20 text-center text-gray-500">
            目前尚未開放選購,請稍後再來 🙂
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/product/${p.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-shadow hover:shadow-lg"
                >
                  <div className="bead-grid aspect-square overflow-hidden bg-accent-soft">
                    {p.imageUrl ? (
                      // 使用者上傳的圖片走動態路由提供,不經 next/image 最佳化
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
                        尚無圖片
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <h3 className="font-bold leading-snug">{p.name}</h3>
                    {p.summary && (
                      <p className="line-clamp-2 text-sm leading-relaxed text-gray-500">
                        {p.summary}
                      </p>
                    )}
                    <div className="mt-auto flex items-end justify-between pt-2">
                      <div>
                        <span className="text-xs text-gray-400">底價</span>
                        <p className="text-xl font-bold text-accent">
                          {formatDollar(p.basePrice)}
                          <span className="ml-1 text-sm font-normal text-gray-400">
                            起
                          </span>
                        </p>
                      </div>
                      <span className="rounded-lg bg-accent-soft px-3 py-1.5 text-sm font-medium text-accent">
                        選規格 →
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8 rounded-xl border border-line bg-white/70 px-4 py-3 text-sm leading-relaxed text-gray-500">
          {SHORT_NOTICE}
          <Link href="/policy" className="ml-1 text-accent hover:underline">
            完整購買須知
          </Link>
        </p>
      </section>
    </div>
  );
}
