"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import type { ProjectStatus } from "@/lib/types";
import { Toolbar } from "@/components/ui/Toolbar";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Select } from "@/components/ui/Field";
import { ProjectCard } from "@/components/ProjectCard";

type Filter = "all" | ProjectStatus;

const FILTER_OPTIONS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "全部" },
  { value: "draft", label: "草稿" },
  { value: "ready_to_generate", label: "就绪" },
  { value: "generating", label: "生成中" },
  { value: "completed", label: "已完成" },
  { value: "archived", label: "已归档" },
];

export default function ProjectsPage() {
  const { projects, createProject } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [newName, setNewName] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesFilter = filter === "all" ? true : p.status === filter;
      const matchesQuery =
        q.length === 0 ||
        p.name.toLowerCase().includes(q) ||
        p.script.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, projects, query]);

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    const p = createProject(name);
    setNewName("");
    router.push(`/projects/${p.id}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <Toolbar
        title="Projects"
        subtitle="按视频脚本组织项目。每个项目独立管理脚本、分镜、prompt 和图片产出。"
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <Input
            placeholder="搜索项目名或脚本…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="max-w-xs"
          />
          <Select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="max-w-[140px]"
          >
            {FILTER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            handleCreate();
          }}
        >
          <Input
            placeholder="新项目名称…"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-56"
          />
          <Button variant="primary" type="submit" disabled={!newName.trim()}>
            新建项目
          </Button>
        </form>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={
            projects.length === 0 ? "还没有项目" : "没有符合筛选条件的项目"
          }
          hint={
            projects.length === 0
              ? "在上方输入名称，快速创建第一个项目"
              : "试着清空搜索或切换筛选"
          }
          action={
            projects.length === 0 ? (
              <Button variant="primary" onClick={handleCreate} disabled={!newName.trim()}>
                新建项目
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
