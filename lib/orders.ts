import crypto from "crypto";
import { ContactType, OrderStatus } from "@prisma/client";

// 訂單狀態的中文標籤
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "待確認",
  CONFIRMED: "已確認",
  BEADING: "排豆中",
  IRONING: "熨燙中",
  READY: "待寄出",
  SHIPPED: "已寄出",
  COMPLETED: "完成",
  CANCELLED: "取消",
};

// 各狀態對應的說明文字(顯示於訂單查詢頁)
export const ORDER_STATUS_DESCRIPTIONS: Record<OrderStatus, string> = {
  PENDING:
    "訂單已成立,我們會盡快與您聯繫核對規格與金額,請留意您填寫的聯絡方式。",
  CONFIRMED: "規格與金額已確認,訂單已排入製作序列,將依排程開始製作。",
  BEADING:
    "正在依您選擇的門派逐顆排豆。排版是最花時間的工序,謝謝您的等待。",
  IRONING:
    "排版完成,正在手工熨燙定型。熨燙需分次進行以控制受熱,成品的熨痕深淺屬手作正常範圍。",
  READY: "已製作完成並檢視包裝,正在安排寄出。",
  SHIPPED: "商品已寄出,請留意取貨通知。",
  COMPLETED: "訂單已完成,感謝您的訂購 ♥",
  CANCELLED: "此訂單已取消,如有疑問歡迎與我們聯繫。",
};

// 狀態顯示顏色(Tailwind class)
export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 ring-amber-600/20",
  CONFIRMED: "bg-sky-100 text-sky-800 ring-sky-600/20",
  BEADING: "bg-teal-100 text-teal-800 ring-teal-600/20",
  IRONING: "bg-violet-100 text-violet-800 ring-violet-600/20",
  READY: "bg-lime-100 text-lime-800 ring-lime-600/20",
  SHIPPED: "bg-indigo-100 text-indigo-800 ring-indigo-600/20",
  COMPLETED: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  CANCELLED: "bg-gray-200 text-gray-600 ring-gray-500/20",
};

// 正常流程順序(不含取消),供後台下拉與時間軸排序
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "BEADING",
  "IRONING",
  "READY",
  "SHIPPED",
  "COMPLETED",
];

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  ...ORDER_STATUS_FLOW,
  "CANCELLED",
];

// 聯絡管道標籤與輸入提示
export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  LINE: "LINE",
  IG: "Instagram",
  OTHER: "其他",
};

export const CONTACT_TYPE_PLACEHOLDERS: Record<ContactType, string> = {
  LINE: "請填寫 LINE ID(非顯示名稱)",
  IG: "請填寫 IG 帳號,例:@pindou.shop",
  OTHER: "請註明聯絡方式,例:Discord / Email / 電話",
};

export const ALL_CONTACT_TYPES: ContactType[] = ["LINE", "IG", "OTHER"];

// 訂單編號隨機尾碼用的字元:全大寫,排除容易混淆的 0/O、1/I/L
const ORDER_NO_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const ORDER_NO_SUFFIX_LENGTH = 6;

// 隨機尾碼(使用 crypto.randomInt,不可用 Math.random)
function randomOrderSuffix(): string {
  let out = "";
  for (let i = 0; i < ORDER_NO_SUFFIX_LENGTH; i++) {
    out += ORDER_NO_ALPHABET[crypto.randomInt(ORDER_NO_ALPHABET.length)];
  }
  return out;
}

// 產生訂單編號:P + 日期 + 4 碼流水號 + 6 碼隨機尾碼,例:P20261203-0001-K7M2QX
// 訂單頁是公開網址,隨機尾碼讓編號無法被逐筆猜出別人的訂單。
// (舊格式 P20261203-0001 的既有訂單仍可在後台與查詢頁使用)
export function makeOrderNo(
  sequence: number,
  date = new Date(),
  suffix = randomOrderSuffix(),
): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const seq = String(sequence).padStart(4, "0");
  return `P${y}${m}${d}-${seq}-${suffix}`;
}

// 正規化使用者輸入的訂單編號(去空白、轉大寫)
export function normalizeOrderNo(raw: string): string {
  return raw.trim().toUpperCase();
}

// 公開頁面遮罩聯絡方式:只留前 2 碼(很短時留更少),客人自己看得出是哪一個即可
export function maskContact(contact: string): string {
  const chars = Array.from(contact);
  const visible = Math.min(2, Math.floor((chars.length - 1) / 2));
  return `${chars.slice(0, Math.max(0, visible)).join("")}***`;
}

// 台幣金額格式化(後台用,顯示 NT$)
export function formatTWD(amount: number): string {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(amount);
}

// 前台簡潔金額顯示,例:$120
export function formatDollar(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

// 加價顯示,例:+$30 / 不加價 / -$10
export function formatDelta(delta: number): string {
  if (delta === 0) return "不加價";
  const sign = delta > 0 ? "+" : "-";
  return `${sign}$${Math.abs(delta).toLocaleString("en-US")}`;
}
