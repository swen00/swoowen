"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  BusyState,
  Character,
  CharacterReference,
  Project,
  ProjectStatus,
  Scene,
} from "./types";
import { seedCharacters, seedProjects } from "./seed";

const STORAGE_KEY = "yxh-store-v1";

interface StoreState {
  projects: Project[];
  characters: Character[];
  busy: BusyState;
}

interface StoreContextValue extends StoreState {
  createProject: (name: string) => Project;
  duplicateProject: (id: string) => Project | null;
  archiveProject: (id: string) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  saveProject: (id: string) => Promise<void>;
  generateStoryboard: (id: string) => Promise<void>;
  regenerateScenePrompt: (projectId: string, sceneId: string) => Promise<void>;
  generateSceneImage: (projectId: string, sceneId: string) => Promise<void>;
  generateAllImages: (projectId: string) => Promise<void>;
  exportProject: (id: string) => Promise<void>;
  createCharacter: (name: string) => Character;
  updateCharacter: (id: string, patch: Partial<Character>) => void;
  addCharacterReference: (
    id: string,
    ref: Omit<CharacterReference, "id" | "uploadedAt">,
  ) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const emptyBusy: BusyState = { generatingImageSceneIds: [] };

function nowIso() {
  return new Date().toISOString();
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now()
    .toString(36)
    .slice(-4)}`;
}

function loadInitial(): StoreState {
  if (typeof window === "undefined") {
    return { projects: seedProjects, characters: seedCharacters, busy: emptyBusy };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { projects: seedProjects, characters: seedCharacters, busy: emptyBusy };
    }
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      projects: parsed.projects ?? seedProjects,
      characters: parsed.characters ?? seedCharacters,
      busy: emptyBusy,
    };
  } catch {
    return { projects: seedProjects, characters: seedCharacters, busy: emptyBusy };
  }
}

function splitScriptIntoScenes(script: string): Array<{
  scriptRange: { start: number; end: number };
  scriptText: string;
}> {
  const pieces = script
    .split(/\n{2,}|(?<=[。.!?！？])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  let cursor = 0;
  return pieces.slice(0, 12).map((text) => {
    const start = script.indexOf(text, cursor);
    const end = start + text.length;
    cursor = end;
    return { scriptRange: { start, end }, scriptText: text };
  });
}

function buildPrompt(
  sceneText: string,
  style: Project["style"],
  characters: Character[],
): string {
  const charLines = characters
    .map(
      (c) =>
        `${c.name}（${c.appearance.age}，${c.appearance.faceShape}，${c.appearance.hair}，气质：${c.appearance.temperament}）`,
    )
    .join("；");
  const styleLine = `风格：${style.stylePreset}；${style.styleNote || "统一画面氛围"}`;
  const negative = style.negativeStyles ? `；禁止：${style.negativeStyles}` : "";
  return `场景：${sceneText.replace(/\s+/g, " ").slice(0, 160)}\n人物：${charLines || "无特定角色"}\n${styleLine}${negative}`;
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => loadInitial());
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    setState(loadInitial());
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ projects: state.projects, characters: state.characters }),
      );
    } catch {
      /* quota — ignore */
    }
  }, [state.projects, state.characters]);

  const patchBusy = useCallback((patch: Partial<BusyState>) => {
    setState((s) => ({ ...s, busy: { ...s.busy, ...patch } }));
  }, []);

  const setProject = useCallback(
    (id: string, updater: (p: Project) => Project) => {
      setState((s) => ({
        ...s,
        projects: s.projects.map((p) => (p.id === id ? updater(p) : p)),
      }));
    },
    [],
  );

  const createProject = useCallback<StoreContextValue["createProject"]>(
    (name) => {
      const project: Project = {
        id: uid("proj"),
        name: name.trim() || "未命名项目",
        status: "draft",
        script: "",
        characterIds: [],
        style: {
          stylePreset: "cinematic",
          styleNote: "",
          negativeStyles: "",
        },
        provider: {
          providerId: "yunwu",
          textModel: "gpt-4.1-mini",
          imageModel: "flux-dev",
        },
        scenes: [],
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      setState((s) => ({ ...s, projects: [project, ...s.projects] }));
      return project;
    },
    [],
  );

  const duplicateProject = useCallback<StoreContextValue["duplicateProject"]>(
    (id) => {
      const source = state.projects.find((p) => p.id === id);
      if (!source) return null;
      const copy: Project = {
        ...source,
        id: uid("proj"),
        name: `${source.name} · copy`,
        status: "draft",
        scenes: [],
        createdAt: nowIso(),
        updatedAt: nowIso(),
        lastExportAt: undefined,
      };
      setState((s) => ({ ...s, projects: [copy, ...s.projects] }));
      return copy;
    },
    [state.projects],
  );

  const archiveProject = useCallback((id: string) => {
    setProject(id, (p) => ({ ...p, status: "archived", updatedAt: nowIso() }));
  }, [setProject]);

  const updateProject = useCallback<StoreContextValue["updateProject"]>(
    (id, patch) => {
      setProject(id, (p) => ({ ...p, ...patch, updatedAt: nowIso() }));
    },
    [setProject],
  );

  const saveProject = useCallback<StoreContextValue["saveProject"]>(
    async (id) => {
      patchBusy({ savingProjectId: id });
      await sleep(320);
      setProject(id, (p) => {
        const ready =
          p.script.trim().length > 0 && p.characterIds.length > 0 && p.status === "draft";
        return {
          ...p,
          status: ready ? "ready_to_generate" : p.status,
          updatedAt: nowIso(),
        };
      });
      patchBusy({ savingProjectId: undefined });
    },
    [patchBusy, setProject],
  );

  const generateStoryboard = useCallback<StoreContextValue["generateStoryboard"]>(
    async (id) => {
      patchBusy({ generatingStoryboardId: id });
      await sleep(900);
      setProject(id, (p) => {
        const chars = state.characters.filter((c) => p.characterIds.includes(c.id));
        const pieces = splitScriptIntoScenes(p.script);
        const scenes: Scene[] = pieces.map((piece, idx) => ({
          id: uid("scene"),
          index: idx + 1,
          scriptRange: piece.scriptRange,
          scriptText: piece.scriptText,
          prompt: buildPrompt(piece.scriptText, p.style, chars),
          image: { status: "idle" },
        }));
        return { ...p, scenes, status: "ready_to_generate", updatedAt: nowIso() };
      });
      patchBusy({ generatingStoryboardId: undefined });
    },
    [patchBusy, setProject, state.characters],
  );

  const regenerateScenePrompt = useCallback<
    StoreContextValue["regenerateScenePrompt"]
  >(
    async (projectId, sceneId) => {
      patchBusy({ regeneratingPromptSceneId: sceneId });
      await sleep(500);
      setProject(projectId, (p) => {
        const chars = state.characters.filter((c) => p.characterIds.includes(c.id));
        return {
          ...p,
          scenes: p.scenes.map((s) =>
            s.id === sceneId
              ? { ...s, prompt: buildPrompt(s.scriptText, p.style, chars) }
              : s,
          ),
          updatedAt: nowIso(),
        };
      });
      patchBusy({ regeneratingPromptSceneId: undefined });
    },
    [patchBusy, setProject, state.characters],
  );

  const runSingleImage = useCallback(
    async (projectId: string, sceneId: string) => {
      setState((s) => ({
        ...s,
        busy: {
          ...s.busy,
          generatingImageSceneIds: Array.from(
            new Set([...s.busy.generatingImageSceneIds, sceneId]),
          ),
        },
      }));
      setProject(projectId, (p) => ({
        ...p,
        scenes: p.scenes.map((s) =>
          s.id === sceneId ? { ...s, image: { status: "running" } } : s,
        ),
      }));
      await sleep(800 + Math.random() * 600);
      const failed = Math.random() < 0.1;
      setProject(projectId, (p) => ({
        ...p,
        scenes: p.scenes.map((s) => {
          if (s.id !== sceneId) return s;
          if (failed) {
            return {
              ...s,
              image: {
                status: "failed",
                error: "模型返回错误或超时，请重试",
                updatedAt: nowIso(),
              },
            };
          }
          const seed = encodeURIComponent(s.id);
          return {
            ...s,
            image: {
              status: "succeeded",
              url: `https://picsum.photos/seed/${seed}/512/320`,
              updatedAt: nowIso(),
            },
          };
        }),
        updatedAt: nowIso(),
      }));
      setState((s) => ({
        ...s,
        busy: {
          ...s.busy,
          generatingImageSceneIds: s.busy.generatingImageSceneIds.filter(
            (x) => x !== sceneId,
          ),
        },
      }));
    },
    [setProject],
  );

  const generateSceneImage = useCallback<StoreContextValue["generateSceneImage"]>(
    async (projectId, sceneId) => {
      await runSingleImage(projectId, sceneId);
    },
    [runSingleImage],
  );

  const generateAllImages = useCallback<StoreContextValue["generateAllImages"]>(
    async (id) => {
      const project = state.projects.find((p) => p.id === id);
      if (!project) return;
      const pending = project.scenes.filter(
        (s) => s.image.status !== "succeeded",
      );
      patchBusy({ batchGeneratingId: id });
      setProject(id, (p) => ({ ...p, status: "generating", updatedAt: nowIso() }));
      for (const scene of pending) {
        await runSingleImage(id, scene.id);
      }
      setProject(id, (p) => {
        const allDone = p.scenes.every((s) => s.image.status === "succeeded");
        return {
          ...p,
          status: allDone ? "completed" : "ready_to_generate",
          updatedAt: nowIso(),
        };
      });
      patchBusy({ batchGeneratingId: undefined });
    },
    [patchBusy, runSingleImage, setProject, state.projects],
  );

  const exportProject = useCallback<StoreContextValue["exportProject"]>(
    async (id) => {
      await sleep(400);
      setProject(id, (p) => ({ ...p, lastExportAt: nowIso() }));
      if (typeof window !== "undefined") {
        window.alert("已触发导出（demo）——真实版本会调用 /api/projects/[id]/export");
      }
    },
    [setProject],
  );

  const createCharacter = useCallback<StoreContextValue["createCharacter"]>(
    (name) => {
      const character: Character = {
        id: uid("char"),
        name: name.trim() || "未命名角色",
        shortDescription: "",
        appearance: {
          age: "",
          faceShape: "",
          facialFeatures: "",
          hair: "",
          body: "",
          skin: "",
          temperament: "",
        },
        clothingLogic: "",
        forbidden: "",
        references: [],
        versionLog: [{ id: uid("ver"), note: "初版", createdAt: nowIso() }],
        updatedAt: nowIso(),
      };
      setState((s) => ({ ...s, characters: [character, ...s.characters] }));
      return character;
    },
    [],
  );

  const updateCharacter = useCallback<StoreContextValue["updateCharacter"]>(
    (id, patch) => {
      setState((s) => ({
        ...s,
        characters: s.characters.map((c) =>
          c.id === id ? { ...c, ...patch, updatedAt: nowIso() } : c,
        ),
      }));
    },
    [],
  );

  const addCharacterReference = useCallback<
    StoreContextValue["addCharacterReference"]
  >((id, ref) => {
    setState((s) => ({
      ...s,
      characters: s.characters.map((c) =>
        c.id === id
          ? {
              ...c,
              references: [
                ...c.references,
                { ...ref, id: uid("ref"), uploadedAt: nowIso() },
              ],
              updatedAt: nowIso(),
            }
          : c,
      ),
    }));
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      projects: state.projects,
      characters: state.characters,
      busy: state.busy,
      createProject,
      duplicateProject,
      archiveProject,
      updateProject,
      saveProject,
      generateStoryboard,
      regenerateScenePrompt,
      generateSceneImage,
      generateAllImages,
      exportProject,
      createCharacter,
      updateCharacter,
      addCharacterReference,
    }),
    [
      state.projects,
      state.characters,
      state.busy,
      createProject,
      duplicateProject,
      archiveProject,
      updateProject,
      saveProject,
      generateStoryboard,
      regenerateScenePrompt,
      generateSceneImage,
      generateAllImages,
      exportProject,
      createCharacter,
      updateCharacter,
      addCharacterReference,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  draft: "草稿",
  ready_to_generate: "就绪",
  generating: "生成中",
  completed: "已完成",
  archived: "已归档",
};
