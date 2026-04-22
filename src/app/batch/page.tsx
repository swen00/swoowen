"use client";

import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/Field";
import { Toolbar } from "@/components/ui/Toolbar";

interface BatchConfig {
  baseURL: string;
  apiKey: string;
  model: string;
  size: string;
  n: number;
  concurrency: number;
}

type JobStatus = "pending" | "running" | "succeeded" | "failed";

interface GeneratedImage {
  b64: string;
  contentType: string;
}

interface BatchJob {
  id: string;
  prompt: string;
  status: JobStatus;
  images: GeneratedImage[];
  error?: string;
}

const CONFIG_STORAGE_KEY = "yxh-batch-image-config-v1";

const DEFAULT_CONFIG: BatchConfig = {
  baseURL: "https://api.openai.com/v1",
  apiKey: "",
  model: "dall-e-3",
  size: "1024x1024",
  n: 1,
  concurrency: 2,
};

const SIZE_OPTIONS = [
  "256x256",
  "512x512",
  "1024x1024",
  "1024x1792",
  "1792x1024",
];

const STATUS_LABEL: Record<JobStatus, string> = {
  pending: "等待中",
  running: "生成中",
  succeeded: "完成",
  failed: "失败",
};

const STATUS_STYLE: Record<JobStatus, string> = {
  pending: "bg-stone-100 text-ink-soft",
  running: "bg-amber-50 text-amber-700",
  succeeded: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-600",
};

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function fileSafe(prompt: string) {
  const trimmed = prompt.slice(0, 40).trim();
  const safe = trimmed.replace(/[^\w一-龥-]+/g, "_");
  return safe || "image";
}

function extFromContentType(ct: string) {
  const sub = (ct.split("/")[1] || "png").split(";")[0].split("+")[0];
  return sub || "png";
}

export default function BatchImagePage() {
  const [config, setConfig] = useState<BatchConfig>(DEFAULT_CONFIG);
  const [prompts, setPrompts] = useState("");
  const [jobs, setJobs] = useState<BatchJob[]>([]);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const cancelRef = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BatchConfig>;
        setConfig({ ...DEFAULT_CONFIG, ...parsed });
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  const promptList = useMemo(
    () =>
      prompts
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    [prompts],
  );

  const stats = useMemo(() => {
    const total = jobs.length;
    const succeeded = jobs.filter((j) => j.status === "succeeded").length;
    const failed = jobs.filter((j) => j.status === "failed").length;
    const runningCount = jobs.filter((j) => j.status === "running").length;
    const pending = jobs.filter((j) => j.status === "pending").length;
    return { total, succeeded, failed, running: runningCount, pending };
  }, [jobs]);

  function patchJob(id: string, patch: Partial<BatchJob>) {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  }

  async function runJob(job: BatchJob, cfg: BatchConfig) {
    patchJob(job.id, { status: "running", error: undefined });
    try {
      const resp = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: job.prompt,
          apiKey: cfg.apiKey,
          baseURL: cfg.baseURL,
          model: cfg.model,
          size: cfg.size,
          n: cfg.n,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        images?: GeneratedImage[];
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data?.error || `HTTP ${resp.status}`);
      }
      patchJob(job.id, {
        status: "succeeded",
        images: data.images ?? [],
      });
    } catch (err) {
      patchJob(job.id, {
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  async function handleStart() {
    setNotice(null);
    if (!config.baseURL.trim() || !config.apiKey.trim() || !config.model.trim()) {
      setNotice("请先填写 Base URL、API Key 和模型名");
      return;
    }
    if (!promptList.length) {
      setNotice("请至少输入一条提示词（每行一个）");
      return;
    }

    const newJobs: BatchJob[] = promptList.map((prompt) => ({
      id: makeId(),
      prompt,
      status: "pending",
      images: [],
    }));
    setJobs(newJobs);
    cancelRef.current = false;
    setRunning(true);

    const queue = [...newJobs];
    const concurrency = Math.max(1, Math.min(config.concurrency || 1, 8));
    const worker = async () => {
      while (queue.length && !cancelRef.current) {
        const next = queue.shift();
        if (!next) break;
        await runJob(next, config);
      }
    };
    await Promise.all(Array.from({ length: concurrency }, () => worker()));
    setRunning(false);
  }

  function handleCancel() {
    cancelRef.current = true;
    setRunning(false);
    setJobs((prev) =>
      prev.map((j) =>
        j.status === "pending"
          ? { ...j, status: "failed", error: "已取消" }
          : j,
      ),
    );
  }

  async function handleRetry(jobId: string) {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    await runJob(job, config);
  }

  function handleClear() {
    if (running) return;
    setJobs([]);
  }

  function downloadImage(job: BatchJob, index: number) {
    const img = job.images[index];
    if (!img) return;
    const link = document.createElement("a");
    link.href = `data:${img.contentType};base64,${img.b64}`;
    link.download = `${fileSafe(job.prompt)}_${index + 1}.${extFromContentType(img.contentType)}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleDownloadAll() {
    for (const job of jobs) {
      if (job.status !== "succeeded") continue;
      for (let i = 0; i < job.images.length; i++) {
        downloadImage(job, i);
        // Give the browser a moment between downloads
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
      <Toolbar
        title="批量图片生成"
        subtitle="粘贴多行提示词，通过兼容 OpenAI 图像接口的 API 批量生成"
        actions={
          <div className="flex items-center gap-2">
            {running ? (
              <Button variant="danger" onClick={handleCancel}>
                取消
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleStart}
                disabled={!promptList.length}
              >
                开始生成（{promptList.length}）
              </Button>
            )}
            {jobs.length ? (
              <Button onClick={handleClear} disabled={running}>
                清空结果
              </Button>
            ) : null}
          </div>
        }
      />

      {notice ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {notice}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader
            title="提示词"
            subtitle="每行一个提示词，空行将被忽略"
            right={
              <span className="text-xs text-ink-muted">
                {promptList.length} 条
              </span>
            }
          />
          <CardBody>
            <Textarea
              rows={16}
              value={prompts}
              onChange={(e) => setPrompts(e.target.value)}
              placeholder={
                "一只戴宇航员头盔的橘猫，背景是月球表面，电影感打光\n" +
                "未来感城市夜景，霓虹灯，赛博朋克风格\n" +
                "水彩风插画，森林里的小木屋，清晨阳光"
              }
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="API 配置" subtitle="保存在浏览器本地" />
          <CardBody className="space-y-3">
            <FieldLabel label="Base URL" hint="通常以 /v1 结尾">
              <Input
                value={config.baseURL}
                placeholder="https://api.openai.com/v1"
                onChange={(e) =>
                  setConfig({ ...config, baseURL: e.target.value })
                }
              />
            </FieldLabel>
            <FieldLabel label="API Key">
              <Input
                type="password"
                autoComplete="off"
                value={config.apiKey}
                placeholder="sk-..."
                onChange={(e) =>
                  setConfig({ ...config, apiKey: e.target.value })
                }
              />
            </FieldLabel>
            <FieldLabel label="模型">
              <Input
                value={config.model}
                placeholder="dall-e-3 / gpt-image-1 / ..."
                onChange={(e) =>
                  setConfig({ ...config, model: e.target.value })
                }
              />
            </FieldLabel>
            <div className="grid grid-cols-3 gap-3">
              <FieldLabel label="尺寸">
                <Select
                  value={config.size}
                  onChange={(e) =>
                    setConfig({ ...config, size: e.target.value })
                  }
                >
                  {SIZE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
              <FieldLabel label="每条数量">
                <Input
                  type="number"
                  min={1}
                  max={4}
                  value={config.n}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      n: Math.max(1, Math.min(4, Number(e.target.value) || 1)),
                    })
                  }
                />
              </FieldLabel>
              <FieldLabel label="并发">
                <Input
                  type="number"
                  min={1}
                  max={8}
                  value={config.concurrency}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      concurrency: Math.max(
                        1,
                        Math.min(8, Number(e.target.value) || 1),
                      ),
                    })
                  }
                />
              </FieldLabel>
            </div>
            <p className="text-[11px] leading-relaxed text-ink-muted">
              请求由本站 /api/generate-image 代理转发至你填写的 Base URL，图片以
              base64 返回以避免跨域下载问题。兼容 OpenAI、云雾、OneAPI 等
              /images/generations 接口。
            </p>
          </CardBody>
        </Card>
      </div>

      {jobs.length ? (
        <Card>
          <CardHeader
            title={`结果（${stats.total}）`}
            subtitle={`成功 ${stats.succeeded} · 失败 ${stats.failed} · 进行中 ${stats.running} · 等待 ${stats.pending}`}
            right={
              <Button
                onClick={handleDownloadAll}
                disabled={!stats.succeeded || running}
              >
                下载全部
              </Button>
            }
          />
          <CardBody>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  disabled={running}
                  onRetry={() => handleRetry(job.id)}
                  onDownload={(i) => downloadImage(job, i)}
                />
              ))}
            </div>
          </CardBody>
        </Card>
      ) : (
        <EmptyState
          title="尚未生成任何图片"
          hint="填写 API 配置与提示词后点击「开始生成」"
        />
      )}
    </div>
  );
}

function JobCard({
  job,
  disabled,
  onRetry,
  onDownload,
}: {
  job: BatchJob;
  disabled: boolean;
  onRetry: () => void;
  onDownload: (index: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-line bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <span
          className={clsx(
            "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
            STATUS_STYLE[job.status],
          )}
        >
          {STATUS_LABEL[job.status]}
        </span>
        {job.status === "failed" ? (
          <Button size="sm" onClick={onRetry} disabled={disabled}>
            重试
          </Button>
        ) : null}
      </div>
      <p
        title={job.prompt}
        className="line-clamp-3 break-words text-xs text-ink-soft"
      >
        {job.prompt}
      </p>
      {job.status === "running" ? (
        <div className="flex aspect-square items-center justify-center rounded-md bg-stone-100">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        </div>
      ) : null}
      {job.status === "failed" && job.error ? (
        <p className="line-clamp-4 break-words text-[11px] text-red-600">
          {job.error}
        </p>
      ) : null}
      {job.images.length ? (
        <div
          className={clsx(
            "grid gap-2",
            job.images.length > 1 ? "grid-cols-2" : "grid-cols-1",
          )}
        >
          {job.images.map((img, i) => (
            <div key={i} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`data:${img.contentType};base64,${img.b64}`}
                alt={job.prompt}
                className="w-full rounded-md border border-line object-cover"
              />
              <button
                type="button"
                onClick={() => onDownload(i)}
                className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white opacity-0 transition group-hover:opacity-100"
              >
                下载
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
