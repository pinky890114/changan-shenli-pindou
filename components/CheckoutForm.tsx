"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useCart } from "@/components/CartProvider";
import { createOrder } from "@/app/actions/orders";
import { lineUnitPrice } from "@/lib/catalog-types";
import {
  ALL_CONTACT_TYPES,
  CONTACT_TYPE_LABELS,
  CONTACT_TYPE_PLACEHOLDERS,
  formatDelta,
  formatDollar,
} from "@/lib/orders";
import { AGREE_LABEL, PURCHASE_POLICY } from "@/lib/policy";
import type { ContactType } from "@prisma/client";

// 結帳分兩步:
//   confirm —— 核對訂單明細、閱讀並同意購買須知
//   contact —— 填寫聯絡資料,送出後訂單才成立
type Step = "confirm" | "contact";

export default function CheckoutForm() {
  const { lines, totalCount, totalAmount, ready } = useCart();

  const [step, setStep] = useState<Step>("confirm");
  const [agreed, setAgreed] = useState(false);
  const [nickname, setNickname] = useState("");
  const [contactType, setContactType] = useState<ContactType>("LINE");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await createOrder({
        items: lines.map((l) => ({
          productId: l.productId,
          optionIds: l.options.map((o) => o.optionId),
          quantity: l.quantity,
          note: l.note,
        })),
        nickname,
        contactType,
        contact,
        note,
        agreedTerms: agreed,
      });
      // 成功時 server action 會 redirect,不會回到這裡
      if (result?.error) setError(result.error);
    });
  }

  if (!ready) {
    return <p className="py-20 text-center text-gray-400">讀取中…</p>;
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white/60 px-6 py-20 text-center">
        <p className="text-gray-500">購物車是空的,無法結帳</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-accent px-5 py-2.5 font-bold text-white hover:opacity-90"
        >
          去挑拼豆
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <StepIndicator step={step} />

      {step === "confirm" ? (
        <ConfirmStep
          lines={lines}
          totalCount={totalCount}
          totalAmount={totalAmount}
          agreed={agreed}
          onAgreedChange={setAgreed}
          onNext={() => {
            setError(null);
            setStep("contact");
          }}
        />
      ) : (
        <ContactStep
          totalCount={totalCount}
          totalAmount={totalAmount}
          nickname={nickname}
          contactType={contactType}
          contact={contact}
          note={note}
          error={error}
          pending={pending}
          onNicknameChange={setNickname}
          onContactTypeChange={setContactType}
          onContactChange={setContact}
          onNoteChange={setNote}
          onBack={() => {
            setError(null);
            setStep("confirm");
          }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

// 兩步進度指示
function StepIndicator({ step }: { step: Step }) {
  const steps: { key: Step; label: string }[] = [
    { key: "confirm", label: "核對訂單" },
    { key: "contact", label: "填寫聯絡資料" },
  ];
  const currentIdx = steps.findIndex((s) => s.key === step);

  return (
    <ol className="flex items-center gap-3 text-sm">
      {steps.map((s, i) => {
        const done = i <= currentIdx;
        return (
          <li key={s.key} className="flex items-center gap-3">
            {i > 0 && (
              <span
                className={`h-0.5 w-6 ${i <= currentIdx ? "bg-accent" : "bg-line"}`}
              />
            )}
            <span className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  done ? "bg-accent text-white" : "bg-line text-gray-500"
                }`}
              >
                {i + 1}
              </span>
              <span
                className={done ? "font-medium" : "text-gray-400"}
              >
                {s.label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

type Lines = ReturnType<typeof useCart>["lines"];

// 第一步:核對明細 + 同意購買須知
function ConfirmStep({
  lines,
  totalCount,
  totalAmount,
  agreed,
  onAgreedChange,
  onNext,
}: {
  lines: Lines;
  totalCount: number;
  totalAmount: number;
  agreed: boolean;
  onAgreedChange: (v: boolean) => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 font-bold">訂單明細</h2>
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {lines.map((line) => {
            const unit = lineUnitPrice(line);
            return (
              <li key={line.key} className="p-4">
                <div className="flex justify-between gap-3">
                  <h3 className="font-medium">{line.productName}</h3>
                  <span className="shrink-0 text-sm text-gray-500">
                    × {line.quantity}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-0.5 text-sm text-gray-500">
                  <li className="flex justify-between">
                    <span className="text-gray-400">底價</span>
                    <span>{formatDollar(line.basePrice)}</span>
                  </li>
                  {line.options.map((o) => (
                    <li key={o.optionId} className="flex justify-between gap-2">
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
                {line.note && (
                  <p className="mt-1.5 rounded-lg bg-accent-soft/60 px-2.5 py-1.5 text-xs leading-relaxed text-gray-600">
                    <span className="text-gray-400">備註　</span>
                    {line.note}
                  </p>
                )}
                <p className="mt-2 border-t border-line pt-2 text-right text-sm">
                  小計{" "}
                  <span className="font-bold">
                    {formatDollar(unit * line.quantity)}
                  </span>
                </p>
              </li>
            );
          })}
          <li className="flex items-baseline justify-between bg-accent-soft/60 px-4 py-3">
            <span className="font-medium">合計 {totalCount} 件</span>
            <span className="text-xl font-bold text-accent">
              {formatDollar(totalAmount)}
            </span>
          </li>
        </ul>
        <p className="mt-2 text-xs text-gray-400">
          金額以送出訂單時資料庫中的價格為準,如有變動我們會與您確認。
        </p>
      </section>

      <section>
        <h2 className="mb-3 font-bold">購買須知</h2>
        <div className="max-h-64 space-y-4 overflow-y-auto rounded-2xl border border-line bg-white/80 p-4 text-sm leading-relaxed text-gray-600">
          {PURCHASE_POLICY.map((section) => (
            <div key={section.title}>
              <h3 className="font-bold text-foreground">{section.title}</h3>
              <ul className="mt-1.5 space-y-1.5">
                {section.items.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="shrink-0 text-accent">・</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-white px-4 py-3">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => onAgreedChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="text-sm leading-relaxed">{AGREE_LABEL}</span>
        </label>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onNext}
          disabled={!agreed}
          className="h-12 flex-1 rounded-lg bg-accent font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          確認明細,下一步
        </button>
        <Link
          href="/cart"
          className="h-12 rounded-lg border border-line bg-white px-5 text-center font-medium leading-[3rem] text-gray-600 hover:bg-accent-soft"
        >
          回購物車
        </Link>
      </div>
      {!agreed && (
        <p className="text-center text-xs text-gray-400">
          請先勾選同意購買須知後才能繼續
        </p>
      )}
    </div>
  );
}

// 第二步:填寫聯絡資料,送出後訂單成立
function ContactStep({
  totalCount,
  totalAmount,
  nickname,
  contactType,
  contact,
  note,
  error,
  pending,
  onNicknameChange,
  onContactTypeChange,
  onContactChange,
  onNoteChange,
  onBack,
  onSubmit,
}: {
  totalCount: number;
  totalAmount: number;
  nickname: string;
  contactType: ContactType;
  contact: string;
  note: string;
  error: string | null;
  pending: boolean;
  onNicknameChange: (v: string) => void;
  onContactTypeChange: (v: ContactType) => void;
  onContactChange: (v: string) => void;
  onNoteChange: (v: string) => void;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {/* 已確認的明細收合成一行,專注在填資料 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-accent-soft/50 px-4 py-3 text-sm">
        <span>
          已確認 <span className="font-medium">{totalCount} 件</span>・
          <span className="font-bold text-accent">
            {formatDollar(totalAmount)}
          </span>
        </span>
        <button
          type="button"
          onClick={onBack}
          className="text-gray-500 underline hover:text-accent"
        >
          回上一步修改
        </button>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="font-bold">聯絡資料</h2>
          <p className="mt-1 text-sm text-gray-500">
            訂單送出後,我們會透過這裡與您核對規格與金額。
          </p>
        </div>

        <label className="block">
          <span className="text-sm font-medium">
            暱稱 <span className="text-accent">*</span>
          </span>
          <input
            type="text"
            value={nickname}
            onChange={(e) => onNicknameChange(e.target.value)}
            maxLength={30}
            required
            autoFocus
            placeholder="方便我們稱呼您的名字"
            className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[140px_1fr]">
          <label className="block">
            <span className="text-sm font-medium">
              聯絡管道 <span className="text-accent">*</span>
            </span>
            <select
              value={contactType}
              onChange={(e) =>
                onContactTypeChange(e.target.value as ContactType)
              }
              className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
            >
              {ALL_CONTACT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {CONTACT_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium">
              聯絡方式 <span className="text-accent">*</span>
            </span>
            <input
              type="text"
              value={contact}
              onChange={(e) => onContactChange(e.target.value)}
              maxLength={100}
              required
              placeholder={CONTACT_TYPE_PLACEHOLDERS[contactType]}
              className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium">備註</span>
          <span className="ml-1 text-xs text-gray-400">選填</span>
          <textarea
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="例:希望的取貨方式、指定配色偏好、送禮包裝需求"
            className="mt-1.5 w-full resize-y rounded-lg border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
          />
        </label>
      </section>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={pending}
          className="h-12 flex-1 rounded-lg bg-accent font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "送出中…" : `送出訂單・${formatDollar(totalAmount)}`}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="h-12 rounded-lg border border-line bg-white px-5 font-medium text-gray-600 hover:bg-accent-soft"
        >
          上一步
        </button>
      </div>
    </form>
  );
}
