"use client";

import { useState } from "react";
import type { Character } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Button } from "./ui/Button";
import { FieldLabel, Input, Textarea } from "./ui/Field";
import { NoticeBanner } from "./ui/NoticeBanner";

export function CharacterEditor({ character }: { character: Character }) {
  const { updateCharacter, addCharacterReference } = useStore();
  const [draft, setDraft] = useState<Character>(character);
  const [saved, setSaved] = useState(false);
  const [refDraft, setRefDraft] = useState({ name: "", url: "", tags: "" });

  const setAppearance = (
    key: keyof Character["appearance"],
    value: string,
  ) => {
    setDraft((d) => ({ ...d, appearance: { ...d.appearance, [key]: value } }));
  };

  const handleSave = () => {
    updateCharacter(character.id, draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const handleAddRef = () => {
    const url = refDraft.url.trim();
    if (!url) return;
    addCharacterReference(character.id, {
      name: refDraft.name.trim() || "未命名参考",
      url,
      tags: refDraft.tags
        .split(/[,，\s]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setRefDraft({ name: "", url: "", tags: "" });
  };

  return (
    <div className="space-y-5">
      {saved ? <NoticeBanner tone="success">已保存</NoticeBanner> : null}

      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <FieldLabel label="名字" required>
          <Input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
        </FieldLabel>
        <FieldLabel label="简短描述">
          <Input
            placeholder="示例：25 岁女主播 · 冷静"
            value={draft.shortDescription}
            onChange={(e) =>
              setDraft({ ...draft, shortDescription: e.target.value })
            }
          />
        </FieldLabel>
      </section>

      <section>
        <p className="text-sm font-medium mb-2">外观锚点</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FieldLabel label="年龄段">
            <Input
              value={draft.appearance.age}
              onChange={(e) => setAppearance("age", e.target.value)}
            />
          </FieldLabel>
          <FieldLabel label="脸型">
            <Input
              value={draft.appearance.faceShape}
              onChange={(e) => setAppearance("faceShape", e.target.value)}
            />
          </FieldLabel>
          <FieldLabel label="五官">
            <Input
              value={draft.appearance.facialFeatures}
              onChange={(e) => setAppearance("facialFeatures", e.target.value)}
            />
          </FieldLabel>
          <FieldLabel label="发型">
            <Input
              value={draft.appearance.hair}
              onChange={(e) => setAppearance("hair", e.target.value)}
            />
          </FieldLabel>
          <FieldLabel label="身形">
            <Input
              value={draft.appearance.body}
              onChange={(e) => setAppearance("body", e.target.value)}
            />
          </FieldLabel>
          <FieldLabel label="肤色">
            <Input
              value={draft.appearance.skin}
              onChange={(e) => setAppearance("skin", e.target.value)}
            />
          </FieldLabel>
          <FieldLabel label="气质关键词" className="md:col-span-2">
            <Input
              placeholder="逗号分隔：知性, 冷静, 锋利"
              value={draft.appearance.temperament}
              onChange={(e) => setAppearance("temperament", e.target.value)}
            />
          </FieldLabel>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <FieldLabel label="服装逻辑" hint="用于每个分镜 prompt 中的穿着约束">
          <Textarea
            rows={4}
            value={draft.clothingLogic}
            onChange={(e) => setDraft({ ...draft, clothingLogic: e.target.value })}
          />
        </FieldLabel>
        <FieldLabel label="禁改项" hint="不能在分镜中被改动的细节">
          <Textarea
            rows={4}
            value={draft.forbidden}
            onChange={(e) => setDraft({ ...draft, forbidden: e.target.value })}
          />
        </FieldLabel>
      </section>

      <section>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium">参考图</p>
          <span className="text-xs text-ink-muted">
            共 {draft.references.length} 张，追加不会覆盖旧图
          </span>
        </div>
        {draft.references.length === 0 ? (
          <p className="text-xs text-ink-muted mb-3">暂无参考图。</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
            {draft.references.map((ref) => (
              <div
                key={ref.id}
                className="rounded-lg border border-line bg-stone-50 overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ref.url}
                  alt={ref.name}
                  className="aspect-square w-full object-cover"
                />
                <div className="px-2 py-1.5 text-xs">
                  <p className="truncate font-medium text-ink">{ref.name}</p>
                  {ref.tags.length > 0 ? (
                    <p className="truncate text-ink-muted">
                      {ref.tags.join(" · ")}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="rounded-md border border-dashed border-line bg-stone-50 p-3 space-y-2">
          <p className="text-xs text-ink-muted">
            通过 URL 追加一张参考图（后续会接入文件上传到
            <code className="mx-1">/api/characters/[id]/references</code>）
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <Input
              placeholder="标题"
              value={refDraft.name}
              onChange={(e) => setRefDraft({ ...refDraft, name: e.target.value })}
            />
            <Input
              placeholder="图片 URL"
              value={refDraft.url}
              onChange={(e) => setRefDraft({ ...refDraft, url: e.target.value })}
            />
            <Input
              placeholder="标签，逗号分隔"
              value={refDraft.tags}
              onChange={(e) => setRefDraft({ ...refDraft, tags: e.target.value })}
            />
          </div>
          <div className="flex justify-end">
            <Button size="sm" onClick={handleAddRef} disabled={!refDraft.url.trim()}>
              追加参考图
            </Button>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
        <Button variant="primary" onClick={handleSave}>
          保存角色
        </Button>
      </div>
    </div>
  );
}
