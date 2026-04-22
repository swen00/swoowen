"use client";

import type { Project } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Button } from "./ui/Button";
import { EmptyState } from "./ui/EmptyState";
import { SceneCard } from "./SceneCard";

export function SceneBoard({ project }: { project: Project }) {
  const {
    generateStoryboard,
    regenerateScenePrompt,
    generateSceneImage,
    generateAllImages,
    busy,
  } = useStore();

  const generatingStoryboard = busy.generatingStoryboardId === project.id;
  const batchGenerating = busy.batchGeneratingId === project.id;

  const hasScript = project.script.trim().length > 0;
  const hasChar = project.characterIds.length > 0;
  const canGenerate = hasScript && hasChar && !generatingStoryboard;

  const pendingImageCount = project.scenes.filter(
    (s) => s.image.status !== "succeeded",
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">分镜 & Prompt</p>
          <p className="text-xs text-ink-muted">
            {project.scenes.length > 0
              ? `共 ${project.scenes.length} 个分镜，${project.scenes.length - pendingImageCount}/${project.scenes.length} 已出图`
              : "脚本拆分后会在此展示分镜和每张图的中文 prompt"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            onClick={() => generateStoryboard(project.id)}
            disabled={!canGenerate}
            loading={generatingStoryboard}
          >
            {project.scenes.length > 0 ? "重新拆分分镜" : "Generate storyboard"}
          </Button>
          {project.scenes.length > 0 ? (
            <Button
              onClick={() => generateAllImages(project.id)}
              loading={batchGenerating}
              disabled={pendingImageCount === 0}
            >
              Generate all images
            </Button>
          ) : null}
        </div>
      </div>

      {!hasScript || !hasChar ? (
        <EmptyState
          title="先完成脚本与角色绑定"
          hint="脚本不能为空，且至少选择一个角色"
        />
      ) : project.scenes.length === 0 ? (
        <EmptyState
          title="还没有分镜"
          hint="点击上方 Generate storyboard 按钮，由后端拆分脚本并生成 prompt"
        />
      ) : (
        <div className="grid gap-4">
          {project.scenes.map((scene) => (
            <SceneCard
              key={scene.id}
              scene={scene}
              onRegeneratePrompt={() => regenerateScenePrompt(project.id, scene.id)}
              onGenerateImage={() => generateSceneImage(project.id, scene.id)}
              regeneratingPrompt={busy.regeneratingPromptSceneId === scene.id}
              generatingImage={busy.generatingImageSceneIds.includes(scene.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
