// 前台選購流程用的資料型別(從 server component 傳給 client component)

// 購物車在 localStorage 的鍵名
export const CART_STORAGE_KEY = "pindou_cart_v1";

export type OptionDTO = {
  id: string;
  name: string;
  priceDelta: number;
  description: string | null;
  imageUrl: string | null;
};

export type OptionGroupDTO = {
  id: string;
  name: string;
  note: string | null;
  required: boolean;
  multiple: boolean;
  options: OptionDTO[];
};

export type ProductImageDTO = {
  id: string;
  imageUrl: string;
  caption: string | null;
};

// 首頁卡片用的精簡資料
export type ProductCardDTO = {
  id: string;
  name: string;
  basePrice: number;
  summary: string | null;
  imageUrl: string | null;
};

// 商品頁用的完整資料
export type ProductDetailDTO = {
  id: string;
  name: string;
  basePrice: number;
  summary: string | null;
  description: string | null;
  imageUrl: string | null;
  images: ProductImageDTO[];
  optionGroups: OptionGroupDTO[];
};

// —— 購物車 ——
// 購物車一行:商品 + 所選選項。選項以 id 陣列記錄,顯示所需的名稱/價格
// 一併存入 localStorage,避免結帳頁還要再查一次資料庫才能顯示明細。
export type CartLineOption = {
  optionId: string;
  groupName: string;
  optionName: string;
  priceDelta: number;
};

export type CartLine = {
  key: string; // 同商品、同規格組合、同備註的合併鍵
  productId: string;
  productName: string;
  basePrice: number;
  imageUrl: string | null;
  options: CartLineOption[];
  quantity: number;
  note: string; // 此件的備註(空字串表示未填)
};

// 購物車一行的單價 = 底價 + 加價總和
export function lineUnitPrice(line: {
  basePrice: number;
  options: { priceDelta: number }[];
}): number {
  return (
    line.basePrice + line.options.reduce((sum, o) => sum + o.priceDelta, 0)
  );
}

// 產生合併鍵:同商品、同一組選項、同備註才視為同一行
// (選項先排序以免順序影響;備註不同則分開成兩行,因為要分別交代)
export function makeCartKey(
  productId: string,
  optionIds: string[],
  note = "",
): string {
  return [productId, ...[...optionIds].sort(), `note:${note.trim()}`].join("|");
}
