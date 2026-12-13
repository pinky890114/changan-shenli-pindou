"use server";

import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/upload";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type FormState = { error?: string; ok?: boolean };

async function requireAuth() {
  if (!(await isAuthenticated())) throw new Error("未授權");
}

// 商品與規格的任何變動都會影響首頁與後台列表
function revalidateCatalog(productId?: string) {
  revalidatePath("/");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/product/${productId}`);
    revalidatePath(`/admin/products/${productId}`);
  }
}

function toInt(value: FormDataEntryValue | null, fallback = 0): number {
  const n = Math.round(Number(value ?? fallback));
  return Number.isFinite(n) ? n : fallback;
}

// ——————————————— 商品 Product ———————————————

export async function createProduct(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAuth();
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "請填寫商品名稱" };

  const basePrice = toInt(formData.get("basePrice"));
  if (basePrice < 0) return { error: "底價不可為負數" };

  let imageUrl: string | null = null;
  try {
    imageUrl = await saveUploadedImage(formData.get("image") as File | null);
  } catch (e) {
    return { error: (e as Error).message };
  }

  const product = await prisma.product.create({
    data: {
      name,
      basePrice,
      summary: String(formData.get("summary") || "").trim() || null,
      description: String(formData.get("description") || "").trim() || null,
      imageUrl,
      sortOrder: toInt(formData.get("sortOrder")),
    },
  });

  revalidateCatalog(product.id);
  redirect(`/admin/products/${product.id}`);
}

export async function updateProduct(
  productId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAuth();
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "請填寫商品名稱" };

  const basePrice = toInt(formData.get("basePrice"));
  if (basePrice < 0) return { error: "底價不可為負數" };

  let imageUrl: string | null = null;
  try {
    imageUrl = await saveUploadedImage(formData.get("image") as File | null);
  } catch (e) {
    return { error: (e as Error).message };
  }

  await prisma.product.update({
    where: { id: productId },
    data: {
      name,
      basePrice,
      summary: String(formData.get("summary") || "").trim() || null,
      description: String(formData.get("description") || "").trim() || null,
      sortOrder: toInt(formData.get("sortOrder")),
      // 沒有上傳新圖就保留原圖
      ...(imageUrl ? { imageUrl } : {}),
    },
  });

  revalidateCatalog(productId);
  return { ok: true };
}

export async function toggleProductActive(id: string, active: boolean) {
  await requireAuth();
  await prisma.product.update({ where: { id }, data: { active } });
  revalidateCatalog(id);
}

// 複製商品:帶走基本資料與全部規格群組 / 選項(含已下架者),以一次巢狀 create 完成,失敗不會留下半套。
// 圖片(主圖、附圖、選項示意圖)一律不複製,避免兩件商品共用同一個檔案。
// 複本預設下架,不會出現在前台;確認無誤後再手動上架。
export async function duplicateProduct(id: string) {
  await requireAuth();
  const source = await prisma.product.findUnique({
    where: { id },
    include: {
      optionGroups: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
          options: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
        },
      },
    },
  });
  if (!source) throw new Error("找不到此商品");

  const copy = await prisma.product.create({
    data: {
      name: `${source.name}(複製)`,
      basePrice: source.basePrice,
      summary: source.summary,
      description: source.description,
      spec: source.spec,
      active: false,
      sortOrder: source.sortOrder,
      optionGroups: {
        create: source.optionGroups.map((g) => ({
          name: g.name,
          note: g.note,
          required: g.required,
          multiple: g.multiple,
          active: g.active,
          sortOrder: g.sortOrder,
          options: {
            create: g.options.map((o) => ({
              name: o.name,
              priceDelta: o.priceDelta,
              description: o.description,
              active: o.active,
              sortOrder: o.sortOrder,
            })),
          },
        })),
      },
    },
  });

  revalidateCatalog(copy.id);
  redirect(`/admin/products/${copy.id}`);
}

export async function deleteProduct(id: string) {
  await requireAuth();
  // 連同規格群組與選項一併刪除(schema onDelete: Cascade)
  await prisma.product.delete({ where: { id } });
  revalidateCatalog();
  redirect("/admin/products");
}

// ——————————————— 商品附圖 ProductImage ———————————————

export async function addProductImage(
  productId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAuth();
  let imageUrl: string | null = null;
  try {
    imageUrl = await saveUploadedImage(formData.get("image") as File | null);
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (!imageUrl) return { error: "請選擇要上傳的圖片" };

  await prisma.productImage.create({
    data: {
      productId,
      imageUrl,
      caption: String(formData.get("caption") || "").trim() || null,
      sortOrder: toInt(formData.get("sortOrder")),
    },
  });
  revalidateCatalog(productId);
  return { ok: true };
}

export async function deleteProductImage(id: string) {
  await requireAuth();
  const image = await prisma.productImage.delete({ where: { id } });
  revalidateCatalog(image.productId);
}

// ——————————————— 規格群組 OptionGroup ———————————————

export async function createOptionGroup(
  productId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAuth();
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "請填寫規格名稱,例:門派" };

  await prisma.optionGroup.create({
    data: {
      productId,
      name,
      note: String(formData.get("note") || "").trim() || null,
      required: formData.get("required") === "on",
      multiple: formData.get("multiple") === "on",
      sortOrder: toInt(formData.get("sortOrder")),
    },
  });
  revalidateCatalog(productId);
  return { ok: true };
}

export async function updateOptionGroup(groupId: string, formData: FormData) {
  await requireAuth();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  const group = await prisma.optionGroup.update({
    where: { id: groupId },
    data: {
      name,
      note: String(formData.get("note") || "").trim() || null,
      required: formData.get("required") === "on",
      multiple: formData.get("multiple") === "on",
      sortOrder: toInt(formData.get("sortOrder")),
    },
  });
  revalidateCatalog(group.productId);
}

export async function toggleOptionGroupActive(
  groupId: string,
  active: boolean,
) {
  await requireAuth();
  const group = await prisma.optionGroup.update({
    where: { id: groupId },
    data: { active },
  });
  revalidateCatalog(group.productId);
}

export async function deleteOptionGroup(groupId: string) {
  await requireAuth();
  const group = await prisma.optionGroup.delete({ where: { id: groupId } });
  revalidateCatalog(group.productId);
}

// ——————————————— 選項 Option ———————————————

export async function createOption(
  groupId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAuth();
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "請填寫選項名稱" };

  let imageUrl: string | null = null;
  try {
    imageUrl = await saveUploadedImage(formData.get("image") as File | null);
  } catch (e) {
    return { error: (e as Error).message };
  }

  const group = await prisma.optionGroup.findUnique({
    where: { id: groupId },
    select: { productId: true },
  });
  if (!group) return { error: "找不到此規格群組" };

  await prisma.option.create({
    data: {
      groupId,
      name,
      priceDelta: toInt(formData.get("priceDelta")),
      description: String(formData.get("description") || "").trim() || null,
      imageUrl,
      sortOrder: toInt(formData.get("sortOrder")),
    },
  });
  revalidateCatalog(group.productId);
  return { ok: true };
}

export async function updateOption(optionId: string, formData: FormData) {
  await requireAuth();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;

  let imageUrl: string | null = null;
  try {
    imageUrl = await saveUploadedImage(formData.get("image") as File | null);
  } catch {
    // 圖片不合法時保留原圖,其餘欄位照常更新
  }

  const option = await prisma.option.update({
    where: { id: optionId },
    data: {
      name,
      priceDelta: toInt(formData.get("priceDelta")),
      description: String(formData.get("description") || "").trim() || null,
      sortOrder: toInt(formData.get("sortOrder")),
      ...(imageUrl ? { imageUrl } : {}),
    },
    include: { group: { select: { productId: true } } },
  });
  revalidateCatalog(option.group.productId);
}

export async function toggleOptionActive(optionId: string, active: boolean) {
  await requireAuth();
  const option = await prisma.option.update({
    where: { id: optionId },
    data: { active },
    include: { group: { select: { productId: true } } },
  });
  revalidateCatalog(option.group.productId);
}

export async function deleteOption(optionId: string) {
  await requireAuth();
  const option = await prisma.option.delete({
    where: { id: optionId },
    include: { group: { select: { productId: true } } },
  });
  revalidateCatalog(option.group.productId);
}
