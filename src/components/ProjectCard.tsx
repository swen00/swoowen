"use client";

import Link from "next/link";
import type { Project } from "@/lib/types";
import { useStore } from "@/lib/store";
import { formatRelative } from "@/lib/format";
import { StatusBadge } from "./ui/StatusBadge";
import { Button } from "./ui/Button";
import { useRouter } from "next/navigation";

export function ProjectCard({ project }: { project: Project }) {
  const { characters, duplicateProject, archiveProject } = useStore();
  const router = useRouter();
  const bound = characters.filter((c) => project.characterIds.includes(c.id));
  const done = project.scenes.filter((s) => s.image.status === "succeeded").length;
  const total = project.scenes.length;

  return (
    <div className="group rounded-xl border border-line bg-white p-4 shadow-card hover:border-ink/20 transition">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink leading-snug">
            {project.name}
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            更新于 {formatRelative(project.updatedAt)}
          </p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <div className="mt-3 space-y-1 text-xs text-ink-soft">
        <div>
          <span className="text-ink-muted">角色：</span>
          {bound.length === 0 ? (
            <span className="text-ink-muted">未绑定</span>
          ) : (
            bound.map((c) => c.name).join(" / ")
          )}
        </div>
        <div>
          <span className="text-ink-muted">风格：</span>
          {project.style.stylePreset}
        </div>
        <div>
          <span className="text-ink-muted">Provider：</span>
          {project.provider.providerId} · {project.provider.imageModel}
        </div>
        <div>
          <span className="text-ink-muted">分镜：</span>
          {total === 0 ? "尚未生成" : `${total} 个 · 图片 ${done}/${total}`}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Link href={`/projects/${project.id}`} className="flex-1">
          <Button variant="primary" className="w-full">
            进入项目
          </Button>
        </Link>
        <Button
          size="sm"
          onClick={() => {
            const copy = duplicateProject(project.id);
            if (copy) router.push(`/projects/${copy.id}`);
          }}
        >
          复制
        </Button>
        {project.status !== "archived" ? (
          <Button size="sm" variant="ghost" onClick={() => archiveProject(project.id)}>
            归档
          </Button>
        ) : null}
      </div>
    </div>
  );
}
