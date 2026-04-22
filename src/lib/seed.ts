import type { Character, Project } from "./types";

const now = () => new Date().toISOString();

export const seedCharacters: Character[] = [
  {
    id: "char_lin",
    name: "林予安",
    shortDescription: "25 岁女主播 · 知性利落",
    appearance: {
      age: "25 岁",
      faceShape: "椭圆脸",
      facialFeatures: "大眼双眼皮，鼻梁挺直，薄唇",
      hair: "深棕色长直发，齐眉刘海",
      body: "身高 170，身形纤瘦",
      skin: "冷白皮",
      temperament: "知性、冷静、略带锋利",
    },
    clothingLogic: "黑白为主，衬衫 / 西装 / 针织，不穿鲜艳色",
    forbidden: "不要改变发型长度；不要出现浓妆；不要换成暖色调",
    references: [],
    versionLog: [{ id: "v1", note: "初版", createdAt: now() }],
    updatedAt: now(),
  },
  {
    id: "char_zhou",
    name: "周岱",
    shortDescription: "30 岁男记者 · 风尘感",
    appearance: {
      age: "30 岁",
      faceShape: "方脸、下颌清晰",
      facialFeatures: "浓眉、单眼皮、眼神锐利",
      hair: "黑色短发，略带凌乱",
      body: "身高 182，肩宽体型",
      skin: "自然肤色，略偏暖",
      temperament: "沉稳、压迫感、偶尔自嘲",
    },
    clothingLogic: "风衣 / 灰色西装 / 白衬衫，偶尔领口解开一颗",
    forbidden: "不要出现商务笑容；不要改成清爽学生风",
    references: [],
    versionLog: [{ id: "v1", note: "初版", createdAt: now() }],
    updatedAt: now(),
  },
];

export const seedProjects: Project[] = [
  {
    id: "proj_demo",
    name: "Ep01 · 失踪的演播室",
    status: "draft",
    script:
      "凌晨三点，林予安推开演播室的门，灯没有开。她伸手摸向墙上的开关——开关是松的。\n\n走廊尽头，周岱抱着外套等她，眉头紧锁。",
    characterIds: ["char_lin", "char_zhou"],
    style: {
      stylePreset: "cinematic",
      styleNote: "低饱和、冷色主导、胶片颗粒",
      negativeStyles: "不要卡通、不要高饱和、不要鱼眼",
    },
    provider: {
      providerId: "yunwu",
      textModel: "gpt-4.1-mini",
      imageModel: "flux-dev",
    },
    scenes: [],
    createdAt: now(),
    updatedAt: now(),
  },
];
