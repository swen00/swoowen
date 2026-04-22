"use client";

import { use } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { ProjectEditor } from "@/components/ProjectEditor";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

type Params = { projectId: string };

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { projectId } = use(params);
  const { projects } = useStore();
  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <EmptyState
          title="项目不存在"
          hint="可能已被删除或从未创建"
          action={
            <Link href="/projects">
              <Button variant="primary">返回项目列表</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return <ProjectEditor project={project} />;
}
