import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDollar } from "@/lib/orders";
import { SHORT_NOTICE } from "@/lib/policy";
import ProductGallery from "@/components/ProductGallery";
import OptionPicker from "@/components/OptionPicker";
import type { ProductDetailDTO } from "@/lib/catalog-types";

// 商品頁:主圖 / 商品說明 / 選規格 / 加入購物車
export default async function ProductPage({ params }: PageProps<"/product/[id]">) {
  const { id } = await params;

  const product = await prisma.product.findFirst({
    where: { id, active: true },
    include: {
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      optionGroups: {
        where: { active: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
          options: {
            where: { active: true },
            orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          },
        },
      },
    },
  });

  if (!product) notFound();

  // 轉成傳給 client component 的純資料
  const dto: ProductDetailDTO = {
    id: product.id,
    name: product.name,
    basePrice: product.basePrice,
    summary: product.summary,
    description: product.description,
    imageUrl: product.imageUrl,
    images: product.images.map((i) => ({
      id: i.id,
      imageUrl: i.imageUrl,
      caption: i.caption,
    })),
    optionGroups: product.optionGroups.map((g) => ({
      id: g.id,
      name: g.name,
      note: g.note,
      required: g.required,
      multiple: g.multiple,
      options: g.options.map((o) => ({
        id: o.id,
        name: o.name,
        priceDelta: o.priceDelta,
        description: o.description,
        imageUrl: o.imageUrl,
      })),
    })),
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-gray-500 hover:text-accent"
      >
        ← 回商品列表
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* 左:商品圖與說明 */}
        <div className="space-y-6">
          <ProductGallery
            name={dto.name}
            imageUrl={dto.imageUrl}
            images={dto.images}
          />

          {dto.description && (
            <section>
              <h2 className="mb-2 font-bold">商品說明</h2>
              <p className="prewrap text-sm leading-relaxed text-gray-600">
                {dto.description}
              </p>
            </section>
          )}

        </div>

        {/* 右:選規格 */}
        <div className="space-y-6">
          <header>
            <h1 className="text-2xl font-bold tracking-tight">{dto.name}</h1>
            {dto.summary && (
              <p className="mt-2 leading-relaxed text-gray-600">
                {dto.summary}
              </p>
            )}
            <p className="mt-4">
              <span className="text-sm text-gray-400">底價 </span>
              <span className="text-2xl font-bold text-accent">
                {formatDollar(dto.basePrice)}
              </span>
              <span className="ml-2 text-sm text-gray-400">
                依所選規格加價
              </span>
            </p>
          </header>

          {dto.optionGroups.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-gray-500">
              此商品尚未設定規格,請稍後再來
            </p>
          ) : (
            <OptionPicker product={dto} />
          )}

          <p className="rounded-xl border border-line bg-white/70 px-4 py-3 text-xs leading-relaxed text-gray-500">
            {SHORT_NOTICE}
            <Link href="/policy" className="ml-1 text-accent hover:underline">
              完整購買須知
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
