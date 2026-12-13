import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";
import ProductImageManager from "@/components/admin/ProductImageManager";
import DuplicateProductButton from "@/components/admin/DuplicateProductButton";
import OptionGroupManager from "@/components/admin/OptionGroupManager";

// 編輯商品:基本資料 / 附圖 / 規格
export default async function EditProductPage({
  params,
}: PageProps<"/admin/products/[id]">) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      optionGroups: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
          options: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
        },
      },
    },
  });

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/products"
          className="text-sm text-gray-500 hover:text-accent"
        >
          ← 回商品列表
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <DuplicateProductButton
            id={product.id}
            className="text-gray-500 hover:text-accent"
          />
          <Link
            href={`/product/${product.id}`}
            target="_blank"
            className="text-gray-500 hover:text-accent"
          >
            前台檢視 ↗
          </Link>
        </div>
      </div>

      <h1 className="text-xl font-bold">{product.name}</h1>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="mb-4 font-bold">基本資料</h2>
        <ProductForm
          productId={product.id}
          defaults={{
            name: product.name,
            basePrice: product.basePrice,
            summary: product.summary ?? "",
            description: product.description ?? "",
            sortOrder: product.sortOrder,
            imageUrl: product.imageUrl,
          }}
        />
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="mb-1 font-bold">商品附圖</h2>
        <p className="mb-4 text-sm text-gray-500">
          主圖之外的細節照 / 情境照,顯示於商品頁縮圖列。
        </p>
        <ProductImageManager
          productId={product.id}
          images={product.images}
        />
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="mb-1 font-bold">規格</h2>
        <p className="mb-4 text-sm text-gray-500">
          每組規格可設定必選 / 可複選,每個選項可設加價與示意圖。客人選完的加價會加到底價上。
        </p>
        <OptionGroupManager
          productId={product.id}
          groups={product.optionGroups}
        />
      </section>
    </div>
  );
}
