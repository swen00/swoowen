export type ProjectStatus =
  | "draft"
  | "ready_to_generate"
  | "generating"
  | "completed"
  | "archived";

export type ImageJobStatus = "idle" | "queued" | "running" | "succeeded" | "failed";

export interface CharacterReference {
  id: string;
  name: string;
  tags: string[];
  url: string;
  uploadedAt: string;
}

export interface CharacterVersionEntry {
  id: string;
  note: string;
  createdAt: string;
}

export interface Character {
  id: string;
  name: string;
  shortDescription: string;
  appearance: {
    age: string;
    faceShape: string;
    facialFeatures: string;
    hair: string;
    body: string;
    skin: string;
    temperament: string;
  };
  clothingLogic: string;
  forbidden: string;
  references: CharacterReference[];
  versionLog: CharacterVersionEntry[];
  updatedAt: string;
}

export type ProviderId = "yunwu" | "custom";

export interface ProviderConfig {
  providerId: ProviderId;
  textModel: string;
  imageModel: string;
}

export type StylePreset =
  | "cinematic"
  | "anime"
  | "flat_illustration"
  | "documentary"
  | "storybook"
  | "custom";

export interface StyleConfig {
  stylePreset: StylePreset;
  styleNote: string;
  negativeStyles: string;
}

export interface Scene {
  id: string;
  index: number;
  scriptRange: { start: number; end: number };
  scriptText: string;
  prompt: string;
  image: {
    status: ImageJobStatus;
    url?: string;
    error?: string;
    jobId?: string;
    updatedAt?: string;
  };
}

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  script: string;
  characterIds: string[];
  style: StyleConfig;
  provider: ProviderConfig;
  scenes: Scene[];
  createdAt: string;
  updatedAt: string;
  lastExportAt?: string;
}

export interface BusyState {
  savingProjectId?: string;
  generatingStoryboardId?: string;
  batchGeneratingId?: string;
  regeneratingPromptSceneId?: string;
  generatingImageSceneIds: string[];
}
