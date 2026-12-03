import { formatDelta, formatDollar } from "@/lib/orders";

type DetailItem = {
  id: string;
  productName: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  note?: string | null; // 此件的備註
  options: {
    id: string;
    groupName: string;
    optionName: string;
    priceDelta: number;
  }[];
};

// 訂單品項明細(前台訂單頁與後台訂單頁共用)
export default function OrderDetail({
  items,
  totalAmount,
}: {
  items: DetailItem[];
  totalAmount: number;
}) {
  const totalCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
      {items.map((item) => (
        <li key={item.id} className="p-4">
          <div className="flex justify-between gap-3">
            <h3 className="font-medium">{item.productName}</h3>
            <span className="shrink-0 text-sm text-gray-500">
              × {item.quantity}
            </span>
          </div>
          <ul className="mt-1.5 space-y-0.5 text-sm text-gray-500">
            <li className="flex justify-between">
              <span className="text-gray-400">底價</span>
              <span>{formatDollar(item.basePrice)}</span>
            </li>
            {item.options.map((o) => (
              <li key={o.id} className="flex justify-between gap-2">
                <span>
                  <span className="text-gray-400">{o.groupName}・</span>
                  {o.optionName}
                </span>
                <span
                  className={
                    o.priceDelta !== 0 ? "text-accent" : "text-gray-400"
                  }
                >
                  {formatDelta(o.priceDelta)}
                </span>
              </li>
            ))}
          </ul>
          {item.note && (
            <p className="mt-1.5 rounded-lg bg-accent-soft/60 px-2.5 py-1.5 text-xs leading-relaxed text-gray-600">
              <span className="text-gray-400">備註　</span>
              {item.note}
            </p>
          )}
          <p className="mt-2 border-t border-line pt-2 text-right text-sm">
            {formatDollar(item.unitPrice)} × {item.quantity} ={" "}
            <span className="font-bold">
              {formatDollar(item.unitPrice * item.quantity)}
            </span>
          </p>
        </li>
      ))}
      <li className="flex items-baseline justify-between bg-accent-soft/60 px-4 py-3">
        <span className="font-medium">合計 {totalCount} 件</span>
        <span className="text-xl font-bold text-accent">
          {formatDollar(totalAmount)}
        </span>
      </li>
    </ul>
  );
}
