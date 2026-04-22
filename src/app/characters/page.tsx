"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { Toolbar } from "@/components/ui/Toolbar";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Field";
import { CharacterEditor } from "@/components/CharacterEditor";
import { formatRelative } from "@/lib/format";

export default function CharactersPage() {
  const { characters, createCharacter } = useStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    if (!selected && characters.length > 0) {
      setSelected(characters[0].id);
    }
    if (selected && !characters.find((c) => c.id === selected)) {
      setSelected(characters[0]?.id ?? null);
    }
  }, [characters, selected]);

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    const c = createCharacter(name);
    setNewName("");
    setSelected(c.id);
  };

  const current = characters.find((c) => c.id === selected) ?? null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <Toolbar
        title="Character library"
        subtitle="跨项目复用的全局角色。外观锚点、服装逻辑与禁改项会注入到每个项目的分镜 prompt。"
        actions={
          <Link href="/projects">
            <Button size="sm" variant="ghost">
              返回 Projects →
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <aside className="space-y-3">
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleCreate();
            }}
          >
            <Input
              placeholder="新角色名…"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <Button variant="primary" size="sm" type="submit" disabled={!newName.trim()}>
              新建
            </Button>
          </form>

          {characters.length === 0 ? (
            <EmptyState
              title="暂无角色"
              hint="在上方输入名字创建第一个角色"
            />
          ) : (
            <ul className="space-y-1">
              {characters.map((c) => {
                const active = c.id === selected;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(c.id)}
                      className={clsx(
                        "w-full rounded-lg border px-3 py-2 text-left transition",
                        active
                          ? "border-ink/30 bg-white shadow-card"
                          : "border-transparent hover:bg-stone-100",
                      )}
                    >
                      <p className="text-sm font-medium text-ink">{c.name}</p>
                      <p className="text-xs text-ink-muted mt-0.5 truncate">
                        {c.shortDescription || "未填写描述"}
                      </p>
                      <p className="text-[11px] text-ink-muted mt-1">
                        {c.references.length} 张参考图 · 更新于
                        {" "}
                        {formatRelative(c.updatedAt)}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <section className="rounded-xl border border-line bg-white p-5 shadow-card">
          {current ? (
            <CharacterEditor key={current.id} character={current} />
          ) : (
            <EmptyState
              title="还没有选中任何角色"
              hint="从左侧选择，或新建一个角色"
            />
          )}
        </section>
      </div>
    </div>
  );
}
