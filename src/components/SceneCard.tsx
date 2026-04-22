"use client";

import type { Scene } from "@/lib/types";
import { Button } from "./ui/Button";
import { ImagePreview } from "./ImagePreview";

export function SceneCard({
  scene,
  onRegeneratePrompt,
  onGenerateImage,
  regeneratingPrompt,
  generatingImage,
}: {
  scene: Scene;
  onRegeneratePrompt: () => void;
  onGenerateImage: () => void;
  regeneratingPrompt: boolean;
  generatingImage: boolean;
}) {
  return (
    <div className="rounded-xl border border-line bg-white shadow-card">
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <div className="text-xs text-ink-muted">
            Scene #{scene.index}
            <span className="mx-2 text-line">·</span>
            句子 {scene.scriptRange.start}–{scene.scriptRange.end}
          </div>
          <p className="mt-1 text-sm text-ink-soft leading-relaxed">
            {scene.scriptText}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            size="sm"
            onClick={onRegeneratePrompt}
            loading={regeneratingPrompt}
          >
            Regenerate prompt
          </Button>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-line">
        <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted mb-1.5">
          Image Prompt
        </p>
        <pre className="whitespace-pre-wrap text-sm text-ink leading-relaxed font-sans">
          {scene.prompt}
        </pre>
      </div>

      <div className="px-4 py-3">
        <ImagePreview
          scene={scene}
          onGenerate={onGenerateImage}
          onRetry={onGenerateImage}
          busy={generatingImage}
        />
      </div>
    </div>
  );
}
