"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  CART_STORAGE_KEY,
  lineUnitPrice,
  type CartLine,
} from "@/lib/catalog-types";

type CartContextValue = {
  lines: CartLine[];
  totalCount: number;
  totalAmount: number;
  ready: boolean; // 是否已讀到瀏覽器端的購物車(SSR 階段為 false)
  addLine: (line: Omit<CartLine, "key">, key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

// —— 把 localStorage 當成外部 store ——
// 以 useSyncExternalStore 訂閱,好處是:
// 1. SSR 與首次渲染取得一致的空購物車,不需要 effect 補讀
// 2. 其他分頁改動購物車時(storage 事件)本頁自動同步

const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();

// 快取解析結果,讓 getSnapshot 對同一份 JSON 回傳同一個物件參考
let cachedRaw: string | null = null;
let cachedLines: CartLine[] = EMPTY;

function parse(raw: string | null): CartLine[] {
  if (!raw) return EMPTY;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const valid = parsed.filter(
      (l) =>
        l &&
        typeof l.key === "string" &&
        typeof l.productId === "string" &&
        Array.isArray(l.options) &&
        Number(l.quantity) > 0,
    );
    return valid.length > 0 ? valid : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): CartLine[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(CART_STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedLines = parse(raw);
  }
  return cachedLines;
}

// 伺服器端與 hydration 時一律回空購物車
function getServerSnapshot(): CartLine[] {
  return EMPTY;
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  // 其他分頁的改動
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

// 寫入並通知本頁的訂閱者(storage 事件只會送到其他分頁)
function write(lines: CartLine[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  } catch {}
  for (const l of [...listeners]) l();
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  // hydration 完成後才算讀到真正的購物車
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  // 加入購物車:同商品同規格組合則累加數量
  const addLine = useCallback((line: Omit<CartLine, "key">, key: string) => {
    const current = getSnapshot();
    const idx = current.findIndex((l) => l.key === key);
    if (idx >= 0) {
      const next = [...current];
      next[idx] = {
        ...next[idx],
        quantity: Math.min(99, next[idx].quantity + line.quantity),
      };
      write(next);
    } else {
      write([...current, { ...line, key }]);
    }
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    const q = Math.min(99, Math.floor(quantity));
    const current = getSnapshot();
    write(
      q <= 0
        ? current.filter((l) => l.key !== key)
        : current.map((l) => (l.key === key ? { ...l, quantity: q } : l)),
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    write(getSnapshot().filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => write([]), []);

  const value = useMemo<CartContextValue>(() => {
    const totalCount = lines.reduce((s, l) => s + l.quantity, 0);
    const totalAmount = lines.reduce(
      (s, l) => s + lineUnitPrice(l) * l.quantity,
      0,
    );
    return {
      lines,
      totalCount,
      totalAmount,
      ready,
      addLine,
      setQuantity,
      removeLine,
      clear,
    };
  }, [lines, ready, addLine, setQuantity, removeLine, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart 必須在 CartProvider 內使用");
  return ctx;
}
