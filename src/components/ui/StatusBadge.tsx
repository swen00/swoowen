import clsx from "clsx";
import type { ProjectStatus } from "@/lib/types";
import { PROJECT_STATUS_LABEL } from "@/lib/store";

const STATUS_STYLE: Record<ProjectStatus, string> = {
  draft: "bg-stone-100 text-ink-soft",
  ready_to_generate: "bg-blue-50 text-blue-700",
  generating: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  archived: "bg-stone-200 text-stone-500",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium tracking-wide",
        STATUS_STYLE[status],
        className,
      )}
    >
      {PROJECT_STATUS_LABEL[status]}
    </span>
  );
}
