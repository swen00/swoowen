"use client";

import clsx from "clsx";
import type { Scene } from "@/lib/types";
import { Button } from "./ui/Button";

export function ImagePreview({
  scene,
  onGenerate,
  onRetry,
  busy,
}: {
  scene: Scene;
  onGenerate: () => void;
  onRetry: () => void;
  busy: boolean;
}) {
  const { image } = scene;

  return (
    <div
      className={clsx(
        "relative flex h-48 w-full items-center justify-center rounded-lg border border-dashed border-line bg-stone-50 overflow-hidden",
        image.status === "succeeded" && "border-solid border-line bg-black/5",
      )}
    >
      {image.status === "idle" && (
        <div className="flex flex-col items-center gap-2 text-ink-muted text-xs">
          <span>尚未生成图片</span>
          <Button size="sm" variant="primary" onClick={onGenerate} loading={busy}>
            Generate image
          </Button>
        </div>
      )}
      {(image.status === "running" || image.status === "queued") && (
        <div className="flex flex-col items-center gap-2 text-ink-muted text-xs">
          <span className="inline-block h-5 w-5 rounded-full border-2 border-current border-t-transparent animate-spin" />
          <span>正在生成图片…</span>
        </div>
      )}
      {image.status === "succeeded" && image.url && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.url}
            alt={`分镜 ${scene.index}`}
            className="max-h-full max-w-full object-contain"
          />
          <div className="absolute top-1.5 right-1.5">
            <Button size="sm" variant="secondary" onClick={onRetry} loading={busy}>
              Regenerate image
            </Button>
          </div>
        </>
      )}
      {image.status === "failed" && (
        <div className="flex flex-col items-center gap-2 text-xs text-red-600 px-4 text-center">
          <span>图片生成失败</span>
          {image.error ? <span className="text-ink-muted">{image.error}</span> : null}
          <Button size="sm" variant="secondary" onClick={onRetry} loading={busy}>
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
