import clsx from "clsx";

type Tone = "info" | "warn" | "error" | "success";

const TONE: Record<Tone, string> = {
  info: "bg-blue-50 text-blue-800 border-blue-100",
  warn: "bg-amber-50 text-amber-800 border-amber-100",
  error: "bg-red-50 text-red-700 border-red-100",
  success: "bg-emerald-50 text-emerald-700 border-emerald-100",
};

export function NoticeBanner({
  tone = "info",
  children,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "rounded-md border px-3 py-2 text-sm",
        TONE[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}
