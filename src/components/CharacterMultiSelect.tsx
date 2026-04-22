"use client";

import clsx from "clsx";
import Link from "next/link";
import { useStore } from "@/lib/store";

export function CharacterMultiSelect({
  value,
  onChange,
}: {
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const { characters } = useStore();
  const toggle = (id: string) => {
    if (value.includes(id)) {
      onChange(value.filter((x) => x !== id));
    } else {
      onChange([...value, id]);
    }
  };

  if (characters.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-line bg-stone-50 px-3 py-4 text-xs text-ink-muted">
        还没有角色，先到{" "}
        <Link href="/characters" className="text-accent underline">
          /characters
        </Link>{" "}
        创建一个。
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {characters.map((c) => {
        const active = value.includes(c.id);
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => toggle(c.id)}
            className={clsx(
              "rounded-full border px-3 py-1 text-xs transition",
              active
                ? "border-ink bg-ink text-white"
                : "border-line bg-white text-ink-soft hover:bg-stone-50",
            )}
          >
            <span className="font-medium">{c.name}</span>
            {c.shortDescription ? (
              <span
                className={clsx(
                  "ml-1.5",
                  active ? "text-white/80" : "text-ink-muted",
                )}
              >
                {c.shortDescription}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
