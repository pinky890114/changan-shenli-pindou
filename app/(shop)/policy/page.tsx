import type { Metadata } from "next";
import { PURCHASE_POLICY, SHORT_NOTICE } from "@/lib/policy";

export const metadata: Metadata = { title: "購買須知" };

// 購買須知頁
export default function PolicyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">購買須知</h1>
      <p className="mt-3 rounded-xl border border-line bg-white/80 px-4 py-3 text-sm leading-relaxed text-gray-600">
        {SHORT_NOTICE}
      </p>

      <div className="mt-8 space-y-8">
        {PURCHASE_POLICY.map((section) => (
          <section key={section.title}>
            <h2 className="mb-3 border-b border-line pb-2 font-bold">
              {section.title}
            </h2>
            <ul className="space-y-2.5">
              {section.items.map((item, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-sm leading-relaxed text-gray-600"
                >
                  <span className="shrink-0 text-accent">・</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-10 text-center text-xs text-gray-400">
        感謝您理解手作的不完美,也感謝您讓這些豆子有了去處 ♥
      </p>
    </div>
  );
}
