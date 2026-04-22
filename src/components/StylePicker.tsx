"use client";

import type { StyleConfig, StylePreset } from "@/lib/types";
import { FieldLabel, Select, Textarea } from "./ui/Field";

const PRESETS: Array<{ value: StylePreset; label: string; hint: string }> = [
  { value: "cinematic", label: "Cinematic", hint: "电影感 · 低饱和 · 胶片颗粒" },
  { value: "anime", label: "Anime", hint: "动漫 · 手绘 · 赛璐璐" },
  { value: "flat_illustration", label: "Flat illustration", hint: "扁平插画 · 简洁配色" },
  { value: "documentary", label: "Documentary", hint: "纪录片 · 自然光" },
  { value: "storybook", label: "Storybook", hint: "儿童绘本风" },
  { value: "custom", label: "Custom", hint: "自定义，填写下方补充说明" },
];

export function StylePicker({
  value,
  onChange,
}: {
  value: StyleConfig;
  onChange: (patch: Partial<StyleConfig>) => void;
}) {
  const current = PRESETS.find((p) => p.value === value.stylePreset);
  return (
    <div className="space-y-3">
      <FieldLabel label="风格 preset" hint={current?.hint}>
        <Select
          value={value.stylePreset}
          onChange={(e) =>
            onChange({ stylePreset: e.target.value as StylePreset })
          }
        >
          {PRESETS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
      </FieldLabel>
      <FieldLabel
        label="补充说明"
        hint="追加风格描述，例如「冷色调 / 电影胶片 / 黄昏时段」"
      >
        <Textarea
          rows={3}
          placeholder="示例：冷色基调，低饱和，镜头略带俯视，营造压抑感"
          value={value.styleNote}
          onChange={(e) => onChange({ styleNote: e.target.value })}
        />
      </FieldLabel>
      <FieldLabel label="禁止风格" hint="以逗号或换行分隔">
        <Textarea
          rows={2}
          placeholder="示例：不要卡通、不要高饱和、不要鱼眼"
          value={value.negativeStyles}
          onChange={(e) => onChange({ negativeStyles: e.target.value })}
        />
      </FieldLabel>
      <p className="text-[11px] text-ink-muted">
        V1 只支持项目级统一风格，分镜级风格覆盖暂未开放。
      </p>
    </div>
  );
}
