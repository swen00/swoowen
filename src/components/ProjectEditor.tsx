"use client";

import Link from "next/link";
import type { Project, ProjectStatus } from "@/lib/types";
import { useStore } from "@/lib/store";
import { formatRelative } from "@/lib/format";
import { Button } from "./ui/Button";
import { Card, CardBody, CardHeader } from "./ui/Card";
import { FieldLabel, Input, Textarea } from "./ui/Field";
import { StatusBadge } from "./ui/StatusBadge";
import { NoticeBanner } from "./ui/NoticeBanner";
import { CharacterMultiSelect } from "./CharacterMultiSelect";
import { StylePicker } from "./StylePicker";
import { ProviderPicker } from "./ProviderPicker";
import { SceneBoard } from "./SceneBoard";

const STATUS_OPTIONS: ProjectStatus[] = [
  "draft",
  "ready_to_generate",
  "generating",
  "completed",
  "archived",
];

export function ProjectEditor({ project }: { project: Project }) {
  const { updateProject, saveProject, exportProject, busy } = useStore();
  const saving = busy.savingProjectId === project.id;
  const batchGenerating = busy.batchGeneratingId === project.id;
  const completed =
    project.scenes.length > 0 &&
    project.scenes.every((s) => s.image.status === "succeeded");

  const anyBusy =
    saving ||
    batchGenerating ||
    busy.generatingStoryboardId === project.id ||
    busy.regeneratingPromptSceneId !== undefined ||
    busy.generatingImageSceneIds.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/projects"
          className="text-xs text-ink-muted hover:text-ink inline-flex items-center gap-1"
        >
          ← 所有项目
        </Link>
        <p className="text-xs text-ink-muted">
          更新于 {formatRelative(project.updatedAt)}
          {anyBusy ? " · 有后台任务运行中" : ""}
        </p>
      </div>

      {/* A. Basic info */}
      <Card>
        <CardHeader
          title="项目基础信息"
          subtitle="名称与状态"
          right={<StatusBadge status={project.status} />}
        />
        <CardBody>
          <div className="grid gap-3 md:grid-cols-[1fr_220px_auto] md:items-end">
            <FieldLabel label="项目名" required>
              <Input
                value={project.name}
                onChange={(e) => updateProject(project.id, { name: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="状态">
              <select
                className="w-full rounded-md border border-line bg-white px-3 py-1.5 text-sm"
                value={project.status}
                onChange={(e) =>
                  updateProject(project.id, {
                    status: e.target.value as ProjectStatus,
                  })
                }
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FieldLabel>
            <Button
              variant="primary"
              onClick={() => saveProject(project.id)}
              loading={saving}
            >
              保存
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* B. Script & configuration */}
      <Card>
        <CardHeader
          title="脚本与配置"
          subtitle="粘贴完整脚本，绑定角色，设置风格和 provider"
        />
        <CardBody className="space-y-5">
          <FieldLabel
            label="脚本"
            hint={`${project.script.length} 字 · 支持粘贴完整脚本`}
            required
          >
            <Textarea
              rows={10}
              placeholder={"把完整的视频脚本粘贴到这里，后端会按段落拆分成分镜。"}
              value={project.script}
              onChange={(e) => updateProject(project.id, { script: e.target.value })}
            />
          </FieldLabel>

          <div>
            <p className="text-xs font-medium text-ink-soft tracking-wide mb-1.5">
              绑定角色
            </p>
            <CharacterMultiSelect
              value={project.characterIds}
              onChange={(ids) => updateProject(project.id, { characterIds: ids })}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-lg border border-line bg-stone-50/40 p-4">
              <p className="text-sm font-medium mb-3">图片风格</p>
              <StylePicker
                value={project.style}
                onChange={(patch) =>
                  updateProject(project.id, {
                    style: { ...project.style, ...patch },
                  })
                }
              />
            </div>
            <div className="rounded-lg border border-line bg-stone-50/40 p-4">
              <p className="text-sm font-medium mb-3">API Provider</p>
              <ProviderPicker
                value={project.provider}
                onChange={(patch) =>
                  updateProject(project.id, {
                    provider: { ...project.provider, ...patch },
                  })
                }
              />
            </div>
          </div>
        </CardBody>
      </Card>

      {/* C + D. Scenes */}
      <Card>
        <CardHeader title="分镜与图片生成" subtitle="Generate storyboard → Prompt → Images" />
        <CardBody className="space-y-4">
          {batchGenerating ? (
            <NoticeBanner tone="warn">
              正在批量生成图片。单个分镜失败不会阻塞其他分镜，已完成的结果会被保留。
            </NoticeBanner>
          ) : null}
          <SceneBoard project={project} />
        </CardBody>
      </Card>

      {/* E. Export */}
      <Card>
        <CardHeader title="导出" subtitle="将项目脚本、prompt、图片打包成 zip" />
        <CardBody className="flex items-center justify-between">
          <div className="text-xs text-ink-muted">
            {project.lastExportAt
              ? `最近导出：${formatRelative(project.lastExportAt)}`
              : "尚未导出"}
            {!completed ? (
              <span className="ml-2 text-amber-600">
                · 当前仍有分镜未完成，也可以导出中间产物
              </span>
            ) : null}
          </div>
          <Button
            variant="primary"
            onClick={() => exportProject(project.id)}
            disabled={project.scenes.length === 0}
          >
            Download zip
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
