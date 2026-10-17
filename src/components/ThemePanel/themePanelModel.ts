import * as React from "react";
import {
  type ComponentThemeProps
} from "../Theme/ComponentTheme";
import { pickLuminaThemePresets } from "../Theme/presets";
import { readSpacingTokens } from "../Theme/spacing";
import {
  ACCENT_PRESETS,
  FONT_STACKS,
  type FontConfig,
  type FontKey,
  type ThemeMode,
  type ThemePreset
} from "../Theme/Theme";
import type {
  AccentPalette,
  ThemeBaseMode
} from "../Theme/themeTypes";


/** 主题面板允许显示的设置分区。 */
/** 主题管理器可以显示的设置分区，spacing 管理通用留白和组件内边距。 */
export type ThemePanelSection =
  | "mode"
  | "presets"
  | "accent"
  | "shadow"
  | "intensity"
  | "radius"
  | "font"
  | "density"
  | "spacing"
  | "advanced";

/** 命名主题选项的展示信息。 */
export interface ThemePanelPresetOption {
  /** Mode key. If it exists in `theme.themes`, the registered preset is used. */
  key: ThemeMode;
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Optional preset to apply and register on click. */
  preset?: ThemePreset;
}

/** 基础模式选项。 */
export interface ThemePanelModeOption {
  key: ThemeMode;
  label: React.ReactNode;
}

/** 用户创建主题的管理元数据。 */
export interface ThemePanelCreatedThemeMeta {
  key: ThemeMode;
  label: string;
  description: string;
}

/** 新建主题回调的数据。 */
export interface ThemePanelCreateThemePayload extends ThemePanelCreatedThemeMeta {
  preset: ThemePreset;
  /** Ready-to-append preset option for callers that control `presetOptions`. */
  presetOption: ThemePanelPresetOption;
}

/** 删除主题回调的数据。 */
export interface ThemePanelDeleteThemePayload extends ThemePanelCreatedThemeMeta {
  preset?: ThemePreset;
}

/** 更新主题回调的数据。 */
export interface ThemePanelUpdateThemePayload extends ThemePanelCreatedThemeMeta {
  preset: ThemePreset;
  previousPreset?: ThemePreset;
  /** Ready-to-sync preset option for callers that control `presetOptions`. */
  presetOption: ThemePanelPresetOption;
}

/** 面板默认展示的预设名称。 */
export type ThemePanelDefaultPresetKey = "light" | "dark" | "porcelain" | "assistant" | "assistantDark";

/** 面板默认预设的完整结构。 */
export type ThemePanelDefaultPreset = ThemePreset & {
  base: ThemeBaseMode;
  tokens: NonNullable<ThemePreset["tokens"]>;
};

/** 从库内唯一预设来源克隆面板默认主题。 */
export const THEME_PANEL_DEFAULT_THEME_PRESETS: Record<ThemePanelDefaultPresetKey, ThemePanelDefaultPreset> =
  pickLuminaThemePresets(["light", "dark", "porcelain", "assistant", "assistantDark"]);

/** 面板默认主题选项。 */
export const THEME_PANEL_DEFAULT_PRESET_OPTIONS: ThemePanelPresetOption[] = [
  { key: "light", label: "浅色", description: "默认", preset: THEME_PANEL_DEFAULT_THEME_PRESETS.light },
  { key: "dark", label: "深色", description: "默认", preset: THEME_PANEL_DEFAULT_THEME_PRESETS.dark },
  { key: "porcelain", label: "瓷白", description: "清亮", preset: THEME_PANEL_DEFAULT_THEME_PRESETS.porcelain },
  { key: "assistant", label: "助手", description: "Soft", preset: THEME_PANEL_DEFAULT_THEME_PRESETS.assistant },
  { key: "assistantDark", label: "助手暗", description: "Soft", preset: THEME_PANEL_DEFAULT_THEME_PRESETS.assistantDark },
];

/** 主题管理面板的公开属性。 */
export interface ThemePanelProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
  ComponentThemeProps {
  /** Header title. Pass `null` to hide the title text while keeping the panel layout. */
  title?: React.ReactNode;
  /** Secondary header text. */
  description?: React.ReactNode;
  /** Sections to render, in order. */
  sections?: ThemePanelSection[];
  /** Built-in mode buttons. */
  modeOptions?: ThemePanelModeOption[];
  /** Named theme preset cards. Defaults to Lumina presets plus registered `theme.themes`. */
  presetOptions?: ThemePanelPresetOption[];
  /** Initial color used by the custom accent picker. */
  defaultCustomAccent?: string;
  /** Show the inline create-theme flow in the preset section. */
  allowCreateTheme?: boolean;
  /** Default name for a newly created theme. */
  defaultCreateThemeName?: string;
  /** Prefix used when generating a mode key for a created theme. */
  createThemeKeyPrefix?: string;
  /** Called after a custom theme is saved into the nearest ThemeProvider. */
  onCreateTheme?: (payload: ThemePanelCreateThemePayload) => void;
  /** Show delete actions for non-default named themes. */
  allowDeleteTheme?: boolean;
  /** Called after a non-default theme is removed from the nearest ThemeProvider. */
  onDeleteTheme?: (payload: ThemePanelDeleteThemePayload) => void;
  /** Show the save action for non-default named themes in the advanced editor. */
  allowUpdateTheme?: boolean;
  /** Called after a non-default theme is saved from the advanced editor. */
  onUpdateTheme?: (payload: ThemePanelUpdateThemePayload) => void;
  /** Show the reset button. */
  showReset?: boolean;
  /** Compact typography and spacing. */
  compact?: boolean;
}

/** 新建主题预览使用的临时模式名。 */
export const DRAFT_THEME_MODE = "__theme_panel_draft__";

/** 深浅模式的默认表面色。 */
export const DEFAULT_SURFACE_BY_BASE = {
  light: THEME_PANEL_DEFAULT_THEME_PRESETS.light.tokens.bg,
  dark: THEME_PANEL_DEFAULT_THEME_PRESETS.dark.tokens.bg,
} satisfies Record<ThemeBaseMode, string>;

/** 表面颜色编辑字段。 */
export const SURFACE_TOKEN_KEYS = [
  "bg",
  "bg-raised",
  "bg-sunken",
  "fg",
  "fg-muted",
  "fg-subtle",
  "border",
  "divider",
] as const;

/** 阴影编辑字段。 */
export const SHADOW_TOKEN_KEYS = [
  "shadow-dark",
  "shadow-light",
  "shadow-scale",
  "shadow-float-scale",
] as const;

/** 面板管理的完整 token 集合。 */
export const THEME_TOKEN_KEYS = [...SURFACE_TOKEN_KEYS, ...SHADOW_TOKEN_KEYS] as const;

/** 表面颜色字段名。 */
export type SurfaceTokenKey = (typeof SURFACE_TOKEN_KEYS)[number];

/** 阴影字段名。 */
export type ShadowTokenKey = (typeof SHADOW_TOKEN_KEYS)[number];

/** 面板可编辑的 token 名。 */
export type ThemeTokenKey = (typeof THEME_TOKEN_KEYS)[number];

/** 强调色色板的槽位。 */
export type AccentPaletteKey = keyof AccentPalette;

/** 新建主题编辑器模式。 */
export type ThemeCreateMode = "simple" | "advanced";

/** 字体选择或自定义输入模式。 */
export type AdvancedFontMode = "preset" | "custom";

/** 数值编辑器的上下界与步进。 */
export type NumericRange = { min: number; max: number; step: number };

/** 默认显示的设置分区。 */
export const DEFAULT_SECTIONS: ThemePanelSection[] = [
  "mode",
  "presets",
  "accent",
  "shadow",
  "radius",
  "font",
  "density",
  "spacing",
  "advanced",
];

/** 默认深浅与系统模式选项。 */
export const DEFAULT_MODE_OPTIONS: ThemePanelModeOption[] = [
  { key: "light", label: "浅色" },
  { key: "dark", label: "深色" },
  { key: "system", label: "系统" },
];

/** 三种密度的界面选项。 */
export const DENSITY_OPTIONS = [
  { value: "compact", label: "紧凑" },
  { value: "comfortable", label: "舒适" },
  { value: "spacious", label: "宽松" },
] as const;

/** 内置字体的界面选项。 */
export const FONT_OPTIONS = [
  { value: "system", label: "系统" },
  { value: "sf", label: "SF Pro" },
  { value: "serif", label: "衬线" },
  { value: "mono", label: "等宽" },
] as const;

/** 基础与高级创建模式选项。 */
export const THEME_CREATE_MODE_OPTIONS = [
  { value: "simple", label: "简洁" },
  { value: "advanced", label: "深度" },
] as const;

/** 预设与自定义字体选项。 */
export const ADVANCED_FONT_MODE_OPTIONS = [
  { value: "preset", label: "预设字体" },
  { value: "custom", label: "自定义栈" },
] as const;

/** 表面字段的中文标签。 */
export const SURFACE_TOKEN_FIELDS: { key: SurfaceTokenKey; label: string }[] = [
  { key: "bg", label: "背景" },
  { key: "bg-raised", label: "凸起面" },
  { key: "bg-sunken", label: "凹陷面" },
  { key: "fg", label: "正文" },
  { key: "fg-muted", label: "次级文字" },
  { key: "fg-subtle", label: "弱文字" },
  { key: "border", label: "描边" },
  { key: "divider", label: "分割线" },
];

/** 阴影字段的编辑类型与标签。 */
export const SHADOW_TOKEN_FIELDS: { key: ShadowTokenKey; label: string; kind: "color" | "scale" }[] = [
  { key: "shadow-dark", label: "暗阴影", kind: "color" },
  { key: "shadow-light", label: "亮阴影", kind: "color" },
  { key: "shadow-scale", label: "阴影扩散", kind: "scale" },
  { key: "shadow-float-scale", label: "浮层深度", kind: "scale" },
];

/** 强调色槽位的中文标签。 */
export const ACCENT_PALETTE_FIELDS: { key: AccentPaletteKey; label: string }[] = [
  { key: "accent", label: "主色" },
  { key: "ink", label: "文字色" },
  { key: "soft", label: "柔和底" },
  { key: "glow", label: "光晕" },
];

/** 强度、圆角与阴影缩放的合法范围。 */
export const THEME_PANEL_RANGES: Record<"intensity" | "radius" | "shadowScale" | "shadowFloatScale", NumericRange> = {
  intensity: { min: 0, max: 20, step: 1 },
  radius: { min: 0, max: 64, step: 2 },
  shadowScale: { min: 0.2, max: 3, step: 0.05 },
  shadowFloatScale: { min: 0.2, max: 4, step: 0.05 },
};

/** 获取对应阴影缩放项的数值范围。 */
export const getShadowScaleRange = (key: ShadowTokenKey) =>
  key === "shadow-float-scale" ? THEME_PANEL_RANGES.shadowFloatScale : THEME_PANEL_RANGES.shadowScale;

/** 读取预设用于缩略展示的强调色。 */
export function accentFromPreset(preset: ThemePreset | undefined): string {
  const accent = preset?.accent ?? "sky";
  if (typeof accent === "string") {
    return (ACCENT_PRESETS as Record<string, { accent: string } | undefined>)[accent]?.accent ?? accent;
  }
  return accent.accent;
}

/** 为没有标签的预设生成名称。 */
export function fallbackPresetLabel(key: string): string {
  return key
    .replace(/^user-/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** 提取可显示的文本标签。 */
export function nodeToText(node: React.ReactNode, fallback: string): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  return fallback;
}

/** 为用户主题生成不冲突的名称。 */
export function createThemeKey(label: string, themes: Record<string, ThemePreset>, prefix: string): ThemeMode {
  const normalizedPrefix = prefix.trim().replace(/[^a-z0-9-]+/gi, "-").replace(/^-+|-+$/g, "") || "user";
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const base = `${normalizedPrefix}-${slug || "custom-theme"}`;
  let key = base;
  let i = 2;
  while (key in themes || key in THEME_PANEL_DEFAULT_THEME_PRESETS || key === DRAFT_THEME_MODE) {
    key = `${base}-${i}`;
    i += 1;
  }
  return key as ThemeMode;
}

/** 构造主题另存为名称。 */
export function createSaveAsLabel(label: string, fallback: string): string {
  const base = label.trim() || fallback.trim() || "自定义主题";
  return `${base} 副本`;
}

/** 把颜色通道限制在零到一之间。 */
export const clampColor = (value: number): number => Math.min(1, Math.max(0, value));

/** 将十六进制颜色归一为六位格式。 */
export function normalizeHexColor(input: string): string | null {
  const value = input.trim().replace(/^#/, "");
  if (!/^([\da-f]{3}|[\da-f]{6})$/i.test(value)) return null;
  const hex = value.length === 3 ? value.split("").map((part) => part + part).join("") : value;
  return `#${hex.toLowerCase()}`;
}

/** 将十六进制颜色拆为 RGB 通道。 */
export function hexToRgbColor(hex: string): [number, number, number] | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return null;
  const value = Number.parseInt(normalized.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** 将 RGB 通道编码为十六进制颜色。 */
export function rgbToHexColor(red: number, green: number, blue: number): string {
  const toHex = (value: number) =>
    Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, "0");
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

/** 解析 RGB 或 RGBA 的前三个通道。 */
export function parseRgbColor(value: string): string | null {
  const match = value.trim().match(/^rgba?\((.+)\)$/i);
  if (!match) return null;
  const parts = match[1]
    .replace(/\s*\/\s*[\d.]+%?$/, "")
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 3);
  if (parts.length < 3) return null;
  const channels = parts.map((part) => {
    const numeric = Number.parseFloat(part);
    return part.endsWith("%") ? (numeric / 100) * 255 : numeric;
  });
  return channels.every(Number.isFinite) ? rgbToHexColor(channels[0], channels[1], channels[2]) : null;
}

/** 将 OKLCH 颜色转换为色板编辑器需要的 RGB。 */
export function parseOklchColor(value: string): string | null {
  const match = value
    .trim()
    .match(/^oklch\(\s*([+-]?\d*\.?\d+)(%)?\s+([+-]?\d*\.?\d+)\s+([+-]?\d*\.?\d+)(deg|rad|turn)?(?:\s*\/\s*[^)]+)?\s*\)$/i);
  if (!match) return null;
  const lightness = Number.parseFloat(match[1]);
  const chroma = Number.parseFloat(match[3]);
  const hueValue = Number.parseFloat(match[4]);
  if (![lightness, chroma, hueValue].every(Number.isFinite)) return null;
  const hue =
    match[5] === "rad"
      ? (hueValue * 180) / Math.PI
      : match[5] === "turn"
        ? hueValue * 360
        : hueValue;
  const l = match[2] ? lightness / 100 : lightness;
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const lmsL = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const lmsM = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const lmsS = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linearR = 4.0767416621 * lmsL - 3.3077115913 * lmsM + 0.2309699292 * lmsS;
  const linearG = -1.2684380046 * lmsL + 2.6097574011 * lmsM - 0.3413193965 * lmsS;
  const linearB = -0.0041960863 * lmsL - 0.7034186147 * lmsM + 1.707614701 * lmsS;
  const encode = (channel: number) => {
    const c = clampColor(channel);
    return c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  };
  return rgbToHexColor(encode(linearR) * 255, encode(linearG) * 255, encode(linearB) * 255);
}

/** 解析编辑器支持的 CSS 颜色并提供回退值。 */
export function cssColorToHex(value: string, fallback: string): string {
  return normalizeHexColor(value) ?? parseRgbColor(value) ?? parseOklchColor(value) ?? fallback;
}

/** 比较归一化后的两个颜色。 */
export function sameHexColor(a: string, b: string): boolean {
  const left = normalizeHexColor(a);
  const right = normalizeHexColor(b);
  return !!left && left === right;
}

/** 按通道偏移派生表面颜色。 */
export function shiftHexColor(value: string | undefined, delta: [number, number, number]): string | undefined {
  if (!value) return undefined;
  const rgb = hexToRgbColor(value);
  if (!rgb) return value;
  return rgbToHexColor(rgb[0] + delta[0], rgb[1] + delta[1], rgb[2] + delta[2]);
}

/** 为新建主题构造强调色色板。 */
export function createAccentPalette(accent: string, base: ThemeBaseMode): AccentPalette {
  return {
    accent,
    ink: base === "dark" ? `color-mix(in oklch, ${accent} 68%, white)` : `color-mix(in oklch, ${accent} 65%, black)`,
    soft: base === "dark" ? `color-mix(in oklch, ${accent} 28%, black)` : `color-mix(in oklch, ${accent} 15%, white)`,
    glow: base === "dark" ? `color-mix(in oklch, ${accent} 18%, transparent)` : `color-mix(in oklch, ${accent} 35%, transparent)`,
  };
}

/** 根据表面基色构造可编辑 token。 */
export function createSurfaceTokens(surface: string, base: ThemeBaseMode): NonNullable<ThemePreset["tokens"]> {
  return base === "dark"
    ? {
      bg: surface,
      "bg-raised": `color-mix(in oklch, ${surface} 88%, white)`,
      "bg-sunken": `color-mix(in oklch, ${surface} 84%, black)`,
      fg: `color-mix(in oklch, ${surface} 18%, white)`,
      "fg-muted": `color-mix(in oklch, ${surface} 48%, white)`,
      "fg-subtle": `color-mix(in oklch, ${surface} 66%, white)`,
      border: "rgba(255, 255, 255, 0.08)",
      divider: "rgba(255, 255, 255, 0.08)",
      "shadow-dark": "rgba(0, 0, 0, 0.56)",
      "shadow-light": "rgba(130, 145, 180, 0.06)",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    }
    : {
      bg: surface,
      "bg-raised": `color-mix(in oklch, ${surface} 82%, white)`,
      "bg-sunken": `color-mix(in oklch, ${surface} 88%, black)`,
      fg: `color-mix(in oklch, ${surface} 24%, black)`,
      "fg-muted": `color-mix(in oklch, ${surface} 48%, black)`,
      "fg-subtle": `color-mix(in oklch, ${surface} 66%, black)`,
      border: "rgba(110, 130, 150, 0.14)",
      divider: "rgba(110, 130, 150, 0.18)",
      "shadow-dark": `color-mix(in oklch, ${surface} 68%, black)`,
      "shadow-light": "rgba(255, 255, 255, 0.96)",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    };
}

/** 克隆对应深浅模式的默认 token。 */
export function defaultBaseTokens(base: ThemeBaseMode): NonNullable<ThemePreset["tokens"]> {
  const tokens = THEME_PANEL_DEFAULT_THEME_PRESETS[base].tokens;
  return { ...tokens };
}

/** 合并默认与已有的编辑 token。 */
export function mergeBaseTokens(
  base: ThemeBaseMode,
  tokens: ThemePreset["tokens"]
): NonNullable<ThemePreset["tokens"]> {
  return {
    ...defaultBaseTokens(base),
    ...(tokens ?? {}),
  };
}

/** 在保留自定义槽位的前提下更新草稿基色。 */
export function createDraftSurfaceTokens(
  surface: string,
  base: ThemeBaseMode,
  sourceSurface: string,
  sourceTokens: NonNullable<ThemePreset["tokens"]>
): NonNullable<ThemePreset["tokens"]> {
  if (sameHexColor(surface, sourceSurface)) return { ...sourceTokens };
  const current = hexToRgbColor(surface);
  const source = hexToRgbColor(sourceSurface);
  if (!current || !source) return createSurfaceTokens(surface, base);
  const delta: [number, number, number] = [
    current[0] - source[0],
    current[1] - source[1],
    current[2] - source[2],
  ];
  return {
    ...sourceTokens,
    bg: normalizeHexColor(surface) ?? surface,
    "bg-raised": shiftHexColor(sourceTokens["bg-raised"], delta) ?? sourceTokens["bg-raised"],
    "bg-sunken": shiftHexColor(sourceTokens["bg-sunken"], delta) ?? sourceTokens["bg-sunken"],
  };
}

/** 更新草稿强调色并保留已有槽位差异。 */
export function createDraftAccentPalette(
  accent: string,
  base: ThemeBaseMode,
  sourceAccent: string,
  sourcePalette: AccentPalette
): AccentPalette {
  return sameHexColor(accent, sourceAccent) ? { ...sourcePalette } : createAccentPalette(accent, base);
}

/** 读取节点计算后的 CSS 变量。 */
export function readCssVar(element: HTMLElement | null, name: string, fallback: string): string {
  if (!element || typeof window === "undefined") return fallback;
  return getComputedStyle(element).getPropertyValue(name).trim() || fallback;
}

/** 读取当前主题的可编辑 token。 */
/** 新建主题时捕获实际生效的配色与留白，包括静态作用域变量。 */
export function readCurrentThemeTokens(
  element: HTMLElement | null,
  base: ThemeBaseMode
): NonNullable<ThemePreset["tokens"]> {
  const fallbackTokens = defaultBaseTokens(base);
  return {
    ...Object.fromEntries(
      THEME_TOKEN_KEYS.map((key) => [
        key,
        readCssVar(element, `--${key}`, fallbackTokens[key] ?? DEFAULT_SURFACE_BY_BASE[base]),
      ])
    ), ...(element && typeof window !== "undefined" ? readSpacingTokens(getComputedStyle(element)) : {})
  };
}

/** 读取当前强调色色板。 */
export function readCurrentAccentPalette(element: HTMLElement | null, fallback: AccentPalette): AccentPalette {
  return {
    accent: readCssVar(element, "--accent", fallback.accent),
    ink: readCssVar(element, "--accent-ink", fallback.ink),
    soft: readCssVar(element, "--accent-soft", fallback.soft),
    glow: readCssVar(element, "--accent-glow", fallback.glow),
  };
}

/** 将字体配置匹配到内置名称。 */
export function toFontKey(font: FontConfig): FontKey {
  return typeof font === "string" && FONT_OPTIONS.some((option) => option.value === font)
    ? (font as FontKey)
    : "system";
}

/** 把字体配置转换成输入框文本。 */
export function fontConfigToText(font: FontConfig): string {
  return typeof font === "string" ? font : JSON.stringify(font);
}

/** 解析实际字体栈。 */
export function fontToStack(font: FontConfig): string {
  if (typeof font === "string") return FONT_STACKS[font as FontKey] ?? font;
  return font.sans ?? font.display ?? FONT_STACKS.system;
}

/** 为颜色选择器生成可解析的值。 */
export function tokenPickerValue(value: string | undefined, fallback: string): string {
  return cssColorToHex(value ?? fallback, fallback);
}

/** 解析并限制阴影缩放值。 */
export function parseScaleToken(
  value: string | undefined,
  fallback = 1,
  range = THEME_PANEL_RANGES.shadowScale
): number {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) ? Math.min(range.max, Math.max(range.min, parsed)) : fallback;
}

/** 格式化缩放值并去掉末尾零。 */
export function formatScaleToken(value: number): string {
  return value.toFixed(2).replace(/\.?0+$/, "");
}
