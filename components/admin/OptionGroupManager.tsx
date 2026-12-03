"use client";

import { useActionState, useState, useTransition } from "react";
import {
  createOptionGroup,
  updateOptionGroup,
  toggleOptionGroupActive,
  deleteOptionGroup,
  createOption,
  updateOption,
  toggleOptionActive,
  deleteOption,
  type FormState,
} from "@/app/actions/catalog";
import { formatDelta } from "@/lib/orders";

type OptionRow = {
  id: string;
  name: string;
  priceDelta: number;
  description: string | null;
  imageUrl: string | null;
  active: boolean;
  sortOrder: number;
};

type GroupRow = {
  id: string;
  name: string;
  note: string | null;
  required: boolean;
  multiple: boolean;
  active: boolean;
  sortOrder: number;
  options: OptionRow[];
};

const initial: FormState = {};

// 規格群組與選項管理(門派 / 特殊燙 …)
export default function OptionGroupManager({
  productId,
  groups,
}: {
  productId: string;
  groups: GroupRow[];
}) {
  return (
    <div className="space-y-5">
      <NewGroupForm productId={productId} />

      {groups.length === 0 && (
        <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-gray-500">
          還沒有規格。先新增一組「門派」(必選、單選),再新增一組「特殊燙」(選填、可複選)。
        </p>
      )}

      {groups.map((group) => (
        <GroupCard key={group.id} group={group} />
      ))}
    </div>
  );
}

// 新增規格群組
function NewGroupForm({ productId }: { productId: string }) {
  const [state, formAction, pending] = useActionState(
    createOptionGroup.bind(null, productId),
    initial,
  );

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-xl border border-dashed border-accent/40 bg-accent-soft/40 p-4"
    >
      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block text-xs text-gray-500">規格名稱</span>
          <input
            name="name"
            required
            placeholder="例:門派、特殊燙"
            className="rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>
        <label className="block min-w-48 flex-1">
          <span className="mb-1 block text-xs text-gray-500">
            說明(選填,顯示於選項上方)
          </span>
          <input
            name="note"
            placeholder="例:選填,可複選。效果為手工熨燙,每件略有不同。"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>
        <label className="block w-20">
          <span className="mb-1 block text-xs text-gray-500">排序</span>
          <input
            name="sortOrder"
            type="number"
            defaultValue={0}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="required"
            defaultChecked
            className="h-4 w-4 accent-[var(--accent)]"
          />
          必選
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="multiple"
            className="h-4 w-4 accent-[var(--accent)]"
          />
          可複選
        </label>
        <button
          type="submit"
          disabled={pending}
          className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "新增中…" : "+ 新增規格"}
        </button>
      </div>
      {state.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}
    </form>
  );
}

// 單一規格群組:可編輯自身設定,並管理底下選項
function GroupCard({ group }: { group: GroupRow }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);

  return (
    <section
      className={`rounded-xl border bg-white ${
        group.active ? "border-line" : "border-dashed border-gray-300 opacity-60"
      }`}
    >
      {/* 群組標頭 */}
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <h3 className="font-bold">{group.name}</h3>
        <span className="rounded bg-accent-soft px-1.5 py-0.5 text-xs text-accent">
          {group.required ? "必選" : "選填"}
        </span>
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
          {group.multiple ? "可複選" : "單選"}
        </span>
        <span className="text-xs text-gray-400">
          排序 {group.sortOrder}・{group.options.length} 個選項
        </span>

        <div className="ml-auto flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="text-gray-500 hover:text-accent"
          >
            {editing ? "取消編輯" : "編輯"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(() =>
                toggleOptionGroupActive(group.id, !group.active),
              )
            }
            className="text-gray-500 hover:text-accent disabled:opacity-50"
          >
            {group.active ? "停用" : "啟用"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (
                confirm(
                  `確定刪除規格「${group.name}」?底下 ${group.options.length} 個選項會一併刪除。`,
                )
              ) {
                startTransition(() => deleteOptionGroup(group.id));
              }
            }}
            className="text-gray-400 hover:text-red-600 disabled:opacity-50"
          >
            刪除
          </button>
        </div>
      </header>

      {/* 群組設定編輯 */}
      {editing && (
        <form
          action={async (formData) => {
            await updateOptionGroup(group.id, formData);
            setEditing(false);
          }}
          className="space-y-3 border-b border-line bg-accent-soft/30 px-4 py-3"
        >
          <div className="flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="mb-1 block text-xs text-gray-500">名稱</span>
              <input
                name="name"
                defaultValue={group.name}
                required
                className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
            <label className="block min-w-48 flex-1">
              <span className="mb-1 block text-xs text-gray-500">說明</span>
              <input
                name="note"
                defaultValue={group.note ?? ""}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
            <label className="block w-20">
              <span className="mb-1 block text-xs text-gray-500">排序</span>
              <input
                name="sortOrder"
                type="number"
                defaultValue={group.sortOrder}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="required"
                defaultChecked={group.required}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              必選
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="multiple"
                defaultChecked={group.multiple}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              可複選
            </label>
            <button
              type="submit"
              className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              儲存設定
            </button>
          </div>
        </form>
      )}

      {/* 選項列表 */}
      <ul className="divide-y divide-line">
        {group.options.map((option) => (
          <OptionRowItem key={option.id} option={option} />
        ))}
      </ul>

      {/* 新增選項 */}
      <NewOptionForm groupId={group.id} groupName={group.name} />
    </section>
  );
}

// 單一選項:顯示 / 行內編輯
function OptionRowItem({ option }: { option: OptionRow }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="bg-accent-soft/30 p-4">
        <form
          action={async (formData) => {
            await updateOption(option.id, formData);
            setEditing(false);
          }}
          className="space-y-3"
        >
          <div className="flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="mb-1 block text-xs text-gray-500">名稱</span>
              <input
                name="name"
                defaultValue={option.name}
                required
                className="w-32 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-gray-500">加價</span>
              <input
                name="priceDelta"
                type="number"
                defaultValue={option.priceDelta}
                className="w-24 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
            <label className="block w-20">
              <span className="mb-1 block text-xs text-gray-500">排序</span>
              <input
                name="sortOrder"
                type="number"
                defaultValue={option.sortOrder}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
            <label className="block min-w-48 flex-1">
              <span className="mb-1 block text-xs text-gray-500">說明</span>
              <input
                name="description"
                defaultValue={option.description ?? ""}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="block flex-1">
              <span className="mb-1 block text-xs text-gray-500">
                圖片(留空保留原圖)
              </span>
              <input
                name="image"
                type="file"
                accept="image/*"
                className="w-full rounded-lg border border-line px-3 py-1.5 text-sm file:mr-3 file:rounded file:border-0 file:bg-accent-soft file:px-2 file:py-1 file:text-accent"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              儲存
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-line px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              取消
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`flex flex-wrap items-center gap-3 px-4 py-2.5 ${
        option.active ? "" : "opacity-50"
      }`}
    >
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-line bg-accent-soft">
        {option.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={option.imageUrl}
            alt={option.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
            無圖
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{option.name}</span>
          <span
            className={`text-sm ${
              option.priceDelta !== 0 ? "text-accent" : "text-gray-400"
            }`}
          >
            {formatDelta(option.priceDelta)}
          </span>
          <span className="text-xs text-gray-400">#{option.sortOrder}</span>
        </p>
        {option.description && (
          <p className="truncate text-xs text-gray-500">
            {option.description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-gray-500 hover:text-accent"
        >
          編輯
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(() => toggleOptionActive(option.id, !option.active))
          }
          className="text-gray-500 hover:text-accent disabled:opacity-50"
        >
          {option.active ? "停用" : "啟用"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (confirm(`確定刪除選項「${option.name}」?`)) {
              startTransition(() => deleteOption(option.id));
            }
          }}
          className="text-gray-400 hover:text-red-600 disabled:opacity-50"
        >
          刪除
        </button>
      </div>
    </li>
  );
}

// 新增選項
function NewOptionForm({
  groupId,
  groupName,
}: {
  groupId: string;
  groupName: string;
}) {
  const [state, formAction, pending] = useActionState(
    createOption.bind(null, groupId),
    initial,
  );

  return (
    <form
      action={formAction}
      className="flex flex-wrap items-end gap-3 border-t border-line bg-gray-50/60 px-4 py-3"
    >
      <label className="block">
        <span className="mb-1 block text-xs text-gray-500">選項名稱</span>
        <input
          name="name"
          required
          placeholder={groupName === "門派" ? "例:氣純" : "例:毛巾燙"}
          className="w-32 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs text-gray-500">加價</span>
        <input
          name="priceDelta"
          type="number"
          defaultValue={0}
          className="w-24 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>
      <label className="block w-20">
        <span className="mb-1 block text-xs text-gray-500">排序</span>
        <input
          name="sortOrder"
          type="number"
          defaultValue={0}
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>
      <label className="block min-w-40 flex-1">
        <span className="mb-1 block text-xs text-gray-500">說明(選填)</span>
        <input
          name="description"
          className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>
      <label className="block min-w-48 flex-1">
        <span className="mb-1 block text-xs text-gray-500">圖片(選填)</span>
        <input
          name="image"
          type="file"
          accept="image/*"
          className="w-full rounded-lg border border-line px-3 py-1.5 text-sm file:mr-3 file:rounded file:border-0 file:bg-accent-soft file:px-2 file:py-1 file:text-accent"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-accent px-4 py-2 text-sm font-medium text-accent hover:bg-accent-soft disabled:opacity-60"
      >
        {pending ? "新增中…" : "+ 選項"}
      </button>
      {state.error && (
        <p className="w-full text-sm text-red-600">{state.error}</p>
      )}
    </form>
  );
}
