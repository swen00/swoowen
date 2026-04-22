"use client";

import type { ProviderConfig, ProviderId } from "@/lib/types";
import { FieldLabel, Input, Select } from "./ui/Field";

const PROVIDERS: Array<{ value: ProviderId; label: string; hint: string }> = [
  { value: "yunwu", label: "yunwu", hint: "默认聚合网关，推荐" },
  { value: "custom", label: "custom", hint: "自定义 OpenAI 兼容网关" },
];

export function ProviderPicker({
  value,
  onChange,
}: {
  value: ProviderConfig;
  onChange: (patch: Partial<ProviderConfig>) => void;
}) {
  const current = PROVIDERS.find((p) => p.value === value.providerId);
  return (
    <div className="space-y-3">
      <FieldLabel label="Provider" hint={current?.hint}>
        <Select
          value={value.providerId}
          onChange={(e) => onChange({ providerId: e.target.value as ProviderId })}
        >
          {PROVIDERS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
      </FieldLabel>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <FieldLabel label="文本模型">
          <Input
            placeholder="gpt-4.1-mini"
            value={value.textModel}
            onChange={(e) => onChange({ textModel: e.target.value })}
          />
        </FieldLabel>
        <FieldLabel label="图片模型">
          <Input
            placeholder="flux-dev"
            value={value.imageModel}
            onChange={(e) => onChange({ imageModel: e.target.value })}
          />
        </FieldLabel>
      </div>
      <p className="text-[11px] text-ink-muted">
        该 provider 同时用于分镜拆分、prompt 生成和图片生成。API key 不在前端保存。
      </p>
    </div>
  );
}
