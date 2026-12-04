"use server";

import { prisma } from "@/lib/prisma";
import { makeOrderNo } from "@/lib/orders";
import { isAuthenticated } from "@/lib/auth";
import { ContactType, OrderStatus, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// 前端送來的一行購物車(只信任 id 與數量,價格一律回資料庫重算)
export type SubmitCartLine = {
  productId: string;
  optionIds: string[];
  quantity: number;
  note?: string; // 此件的備註(客人於商品頁填寫)
};

export type CreateOrderInput = {
  items: SubmitCartLine[];
  nickname: string;
  contactType: string;
  contact: string;
  note?: string;
  agreedTerms: boolean;
};

export type CreateOrderResult = { error?: string };

function parseContactType(value: string): ContactType | null {
  return value === "LINE" || value === "IG" || value === "OTHER"
    ? value
    : null;
}

// 客人下單(公開)。成功後導向訂單頁;失敗回傳錯誤訊息。
export async function createOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult> {
  const nickname = (input.nickname || "").trim();
  const contact = (input.contact || "").trim();
  const note = (input.note || "").trim();
  const contactType = parseContactType(input.contactType || "");

  if (!nickname) return { error: "請填寫暱稱" };
  if (nickname.length > 30) return { error: "暱稱請勿超過 30 字" };
  if (!contactType) return { error: "請選擇聯絡管道" };
  if (!contact) return { error: "請填寫聯絡方式" };
  if (contact.length > 100) return { error: "聯絡方式請勿超過 100 字" };
  if (note.length > 500) return { error: "備註請勿超過 500 字" };
  if (!input.agreedTerms) return { error: "請先閱讀並勾選同意購買須知" };

  const rawLines = (input.items || []).filter(
    (l) => l && l.productId && Number(l.quantity) > 0,
  );
  if (rawLines.length === 0) return { error: "購物車是空的,請先選購商品" };
  if (rawLines.length > 50) return { error: "品項過多,請分批下單" };

  // 一次撈出所有相關商品與選項,確保價格與上架狀態以資料庫為準
  const products = await prisma.product.findMany({
    where: { id: { in: [...new Set(rawLines.map((l) => l.productId))] } },
    include: {
      optionGroups: {
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        include: {
          options: { where: { active: true }, orderBy: { sortOrder: "asc" } },
        },
      },
    },
  });
  const productMap = new Map(products.map((p) => [p.id, p]));

  type BuiltItem = {
    productId: string;
    productName: string;
    basePrice: number;
    unitPrice: number;
    quantity: number;
    note: string;
    options: {
      optionId: string;
      groupName: string;
      optionName: string;
      priceDelta: number;
    }[];
  };

  // 合併同商品同規格組合的行
  const merged = new Map<string, BuiltItem>();

  for (const line of rawLines) {
    const product = productMap.get(line.productId);
    if (!product || !product.active) {
      return { error: "購物車中有商品已下架,請返回重新選購" };
    }

    const quantity = Math.min(
      99,
      Math.max(1, Math.floor(Number(line.quantity) || 0)),
    );
    const itemNote = (line.note || "").trim();
    if (itemNote.length > 200) {
      return { error: `「${product.name}」的備註請勿超過 200 字` };
    }
    const chosenIds = new Set((line.optionIds || []).filter(Boolean));

    const chosen: BuiltItem["options"] = [];

    // 逐群組驗證:必選要有、單選不可多選、選項必須屬於該商品且上架中
    for (const group of product.optionGroups) {
      const picked = group.options.filter((o) => chosenIds.has(o.id));
      if (group.required && picked.length === 0) {
        return { error: `「${product.name}」尚未選擇${group.name}` };
      }
      if (!group.multiple && picked.length > 1) {
        return { error: `「${product.name}」的${group.name}僅能選擇一項` };
      }
      for (const o of picked) {
        chosen.push({
          optionId: o.id,
          groupName: group.name,
          optionName: o.name,
          priceDelta: o.priceDelta,
        });
        chosenIds.delete(o.id);
      }
    }

    // 有選到不屬於此商品(或已下架)的選項
    if (chosenIds.size > 0) {
      return { error: `「${product.name}」的規格已更新,請返回重新選擇` };
    }

    const unitPrice =
      product.basePrice + chosen.reduce((s, o) => s + o.priceDelta, 0);
    if (unitPrice <= 0) {
      return { error: `「${product.name}」尚未開放訂購` };
    }

    // 同商品、同規格、同備註才合併(備註不同要分開交代,不可併行)
    const key = [
      product.id,
      ...chosen.map((o) => o.optionId).sort(),
      `note:${itemNote}`,
    ].join("|");
    const existing = merged.get(key);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + quantity);
    } else {
      merged.set(key, {
        productId: product.id,
        productName: product.name,
        basePrice: product.basePrice,
        unitPrice,
        quantity,
        note: itemNote,
        options: chosen,
      });
    }
  }

  const items = [...merged.values()];
  const totalAmount = items.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0,
  );

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  // 訂單編號 = 當日流水號 + 隨機尾碼。同時下單時流水號可能撞號,
  // orderNo 為 @unique,遇到唯一鍵衝突(P2002)就重新計算編號再試幾次。
  const MAX_ATTEMPTS = 5;
  let order: { orderNo: string } | null = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS && !order; attempt++) {
    const todayCount = await prisma.order.count({
      where: { createdAt: { gte: startOfDay } },
    });
    try {
      order = await prisma.order.create({
        data: {
          orderNo: makeOrderNo(todayCount + 1),
          nickname,
          contactType,
          contact,
          note: note || null,
          totalAmount,
          agreedTerms: true,
          items: {
            create: items.map((i) => ({
              productId: i.productId,
              productName: i.productName,
              basePrice: i.basePrice,
              unitPrice: i.unitPrice,
              quantity: i.quantity,
              note: i.note || null,
              options: { create: i.options },
            })),
          },
        },
      });
    } catch (e) {
      const isUniqueConflict =
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === "P2002";
      if (!isUniqueConflict || attempt === MAX_ATTEMPTS) {
        if (isUniqueConflict) return { error: "系統忙碌中,請稍後再試一次" };
        throw e;
      }
    }
  }
  if (!order) return { error: "系統忙碌中,請稍後再試一次" };

  revalidatePath("/admin/orders");
  redirect(`/order/${order.orderNo}`);
}

// —— 以下為後台操作,需登入 ——

// 更新訂單狀態
export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  if (!(await isAuthenticated())) throw new Error("未授權");
  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
}

// 切換「已收款」狀態
export async function toggleOrderPaid(orderId: string, paid: boolean) {
  if (!(await isAuthenticated())) throw new Error("未授權");
  await prisma.order.update({ where: { id: orderId }, data: { paid } });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
}

// 刪除訂單
export async function deleteOrder(orderId: string) {
  if (!(await isAuthenticated())) throw new Error("未授權");
  await prisma.order.delete({ where: { id: orderId } });
  revalidatePath("/admin/orders");
  redirect("/admin/orders");
}
