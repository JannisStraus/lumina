import * as React from "react";
import { COLOR_TOKEN_KEYS, hasAccentColorOverride, normalizeAccentInput, visualThemeToStyle } from "./themeColors";
import { BuiltInThemeMode, FontKey, ResolvedThemeConfig, ResolvedThemeMode, ThemeConfig, ThemeMode, ThemePreset, ThemePresets, ThemeProviderConfig } from "./themeConfigTypes";
import {
  mergeComponentThemeOverrides,
  type VisualThemeSnapshot
} from "./themeRuntime";
import type {
  ResolvedThemeColors,
  ThemeBaseMode
} from "./themeTypes";

/** 内置字体栈。 */
/** Built-in font family stacks. */
export const FONT_STACKS: Record<FontKey, string> = {
  system: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
  sf: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
  serif: 'Cambria, Georgia, "Songti SC", "STSong", serif',
  mono: 'ui-monospace, "SF Mono", "JetBrains Mono", Consolas, monospace',
};

/** Provider 的默认设置，颜色由预设统一解析。 */
export const DEFAULT_CONFIG: ResolvedThemeConfig = {
  mode: "light",
  colorScheme: "light",
  baseColor: undefined,
  accent: "sky",
  density: "comfortable",
  intensity: 5,
  radius: 20,
  font: "sf",
  colors: {},
  tokens: {},
  components: {},
  themes: {},
  accentExplicit: false,
};

/** 当前环境是否支持 DOM。 */
/* ------------------------------ Helpers --------------------------------- */

export const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";

/** 判断是否为基础深浅模式。 */
export function isThemeBaseMode(mode: ThemeMode | undefined): mode is ThemeBaseMode {
  return mode === "light" || mode === "dark";
}

/** 判断是否为内置模式。 */
export function isBuiltInThemeMode(mode: ThemeMode | undefined): mode is BuiltInThemeMode {
  return mode === "light" || mode === "dark" || mode === "system";
}

/** 禁止写入持久化存储的临时预览模式。 */
export const TRANSIENT_THEME_MODES = new Set<ThemeMode>(["__theme_panel_draft__"]);

/** 判断模式是否仅用于当前预览。 */
export function isTransientThemeMode(mode: ThemeMode | undefined): boolean {
  return mode != null && TRANSIENT_THEME_MODES.has(mode);
}

/** 获取自定义名称对应的主题预设。 */
export function getThemePreset(themes: ThemePresets | undefined, mode: ThemeMode | undefined): ThemePreset | undefined {
  if (!mode || isBuiltInThemeMode(mode)) return undefined;
  return themes?.[mode];
}

/** 比较当前配置是否仍等于命名预设写入的值。 */
export function isThemePresetValueEqual(current: unknown, preset: unknown): boolean {
  if (current === preset) return true;
  if (current == null || preset == null || typeof current !== "object" || typeof preset !== "object") {
    return false;
  }
  return JSON.stringify(current) === JSON.stringify(preset);
}

/** 移除上一命名预设仍未被调用方改写的字段，避免切换模式后残留旧色板。 */
export function clearActiveThemePreset(config: ThemeConfig): ThemeConfig {
  const preset = getThemePreset(config.themes, config.mode);
  if (!preset) return config;

  const next: ThemeConfig = { ...config };
  const presetFields: Array<[keyof ThemeConfig, unknown]> = [
    ["colorScheme", preset.base],
    ["baseColor", preset.baseColor],
    ["accent", preset.accent],
    ["density", preset.density],
    ["intensity", preset.intensity],
    ["radius", preset.radius],
    ["font", preset.font],
    ["colors", preset.colors],
    ["tokens", preset.tokens],
    [
      "components",
      preset.components
        ? mergeComponentThemeOverrides(undefined, preset.components)
        : undefined,
    ],
  ];

  for (const [key, presetValue] of presetFields) {
    if (presetValue !== undefined && isThemePresetValueEqual(next[key], presetValue)) {
      delete next[key];
    }
  }
  return next;
}

/** 切换模式时先清理上一命名预设，再写入新预设的完整配置。 */
export function applyThemePreset(config: ThemeConfig, mode: ThemeMode): ThemeConfig {
  const base = clearActiveThemePreset(config);
  const preset = getThemePreset(base.themes, mode);
  if (!preset) {
    return {
      ...base,
      mode,
      colorScheme: isThemeBaseMode(mode) ? mode : base.colorScheme,
    };
  }
  return {
    ...base,
    mode,
    colorScheme: preset.base ?? base.colorScheme ?? DEFAULT_CONFIG.colorScheme,
    baseColor: preset.baseColor ?? base.baseColor,
    accent: preset.accent ?? base.accent,
    density: preset.density ?? base.density,
    intensity: preset.intensity ?? base.intensity,
    radius: preset.radius ?? base.radius,
    font: preset.font ?? base.font,
    colors: preset.colors ? { ...preset.colors } : base.colors,
    tokens: preset.tokens ? { ...preset.tokens } : base.tokens,
    components: preset.components
      ? mergeComponentThemeOverrides(undefined, preset.components)
      : base.components,
  };
}

/** 合并运行时主题更新；mode 或 themes 变化时同步替换命名预设层。 */
export function patchThemeConfig(
  current: ThemeConfig,
  patch: Partial<ThemeProviderConfig>
): ThemeConfig {
  const themesChanged = Object.prototype.hasOwnProperty.call(patch, "themes");
  const modeChanged = Object.prototype.hasOwnProperty.call(patch, "mode");
  let base = themesChanged ? clearActiveThemePreset(current) : current;
  if (themesChanged) {
    base = { ...base, themes: patch.themes };
  }

  const mode = modeChanged ? patch.mode : base.mode;
  const withMode = (modeChanged || themesChanged) && mode !== undefined
    ? applyThemePreset(base, mode)
    : base;
  return { ...withMode, ...patch };
}

/** 合并默认值、命名预设和显式字段。 */
export function resolveThemeConfig(config: ThemeConfig): ResolvedThemeConfig {
  const mode = config.mode ?? DEFAULT_CONFIG.mode;
  const themes = config.themes ?? DEFAULT_CONFIG.themes;
  const preset = getThemePreset(themes, mode);
  const accentExplicit = config.accent !== undefined || preset?.accent !== undefined;
  const presetConfig = preset
    ? {
      ...(preset.base ? { colorScheme: preset.base } : null),
      ...(preset.baseColor ? { baseColor: preset.baseColor } : null),
      ...(preset.accent ? { accent: preset.accent } : null),
      ...(preset.density ? { density: preset.density } : null),
      ...(preset.intensity != null ? { intensity: preset.intensity } : null),
      ...(preset.radius != null ? { radius: preset.radius } : null),
      ...(preset.font ? { font: preset.font } : null),
    }
    : {};
  const merged = {
    ...DEFAULT_CONFIG,
    ...presetConfig,
    ...config,
    mode,
    themes,
    colors: {
      ...(preset?.colors ?? {}),
      ...(config.colors ?? {}),
    },
    components: mergeComponentThemeOverrides(preset?.components, config.components),
    tokens: {
      ...(preset?.tokens ?? {}),
      ...(config.tokens ?? {}),
    },
  };
  return {
    ...merged,
    colorScheme: merged.colorScheme ?? preset?.base ?? DEFAULT_CONFIG.colorScheme,
    baseColor: merged.baseColor ?? preset?.baseColor,
    accent: merged.accent ?? preset?.accent ?? DEFAULT_CONFIG.accent,
    density: merged.density ?? preset?.density ?? DEFAULT_CONFIG.density,
    intensity: merged.intensity ?? preset?.intensity ?? DEFAULT_CONFIG.intensity,
    radius: merged.radius ?? preset?.radius ?? DEFAULT_CONFIG.radius,
    font: merged.font ?? preset?.font ?? DEFAULT_CONFIG.font,
    accentExplicit,
  };
}

/** 将 system 解析为当前系统配色。 */
/** Resolve "system" mode against `prefers-color-scheme`; custom modes keep their name. */
export function resolveThemeMode(mode: ThemeMode): ResolvedThemeMode {
  if (mode !== "system") return mode;
  if (!isBrowser) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** 解析自定义主题所使用的深浅配色。 */
export function resolveThemeColorScheme(
  mode: ThemeMode,
  themes?: ThemePresets,
  fallback?: ThemeBaseMode
): ThemeBaseMode {
  if (mode === "system") return fallback ?? (resolveThemeMode(mode) as ThemeBaseMode);
  if (isThemeBaseMode(mode)) return mode;
  return getThemePreset(themes, mode)?.base ?? fallback ?? DEFAULT_CONFIG.colorScheme;
}

/** 将短 token 名转换为 CSS 变量名。 */
/** Normalize a token key to a CSS custom property name. */
export function toVar(key: string): string {
  return key.startsWith("--") ? key : `--${key}`;
}

/** 旧阴影 token 到语义名称的兼容映射。 */
export const LEGACY_SHADOW_TOKEN_ALIASES: Record<string, string> = {
  "--neu-flat": "--neu-shadow-subtle",
  "--neu-out-sm": "--neu-shadow-control",
  "--neu-out": "--neu-shadow-panel",
  "--neu-out-lg": "--neu-shadow-lift",
  "--neu-in-sm": "--neu-shadow-inset",
  "--neu-in": "--neu-shadow-inset-strong",
  "--neu-float": "--neu-shadow-float",
};

/** 把解析后的完整主题转换为作用域节点使用的 CSS 变量。 */
export function resolvedThemeConfigToStyle(
  config: ResolvedThemeConfig,
  snapshot: VisualThemeSnapshot
): React.CSSProperties {
  const style = { ...visualThemeToStyle(snapshot) } as Record<string, string>;
  const radius = config.radius ?? DEFAULT_CONFIG.radius;
  style["--r-xs"] = `${Math.max(4, radius - 16)}px`;
  style["--r-sm"] = `${Math.max(6, radius - 12)}px`;
  style["--r-md"] = `${Math.max(8, radius - 6)}px`;
  style["--r-lg"] = `${radius}px`;
  style["--r-xl"] = `${radius + 10}px`;

  const font = config.font ?? DEFAULT_CONFIG.font;
  if (typeof font === "string") {
    style["--font-sans"] = (FONT_STACKS as Record<string, string>)[font] ?? font;
    if (font === "mono") style["--font-display"] = FONT_STACKS.mono;
  } else {
    if (font.sans) style["--font-sans"] = font.sans;
    if (font.display) style["--font-display"] = font.display;
    if (font.mono) style["--font-mono"] = font.mono;
  }

  const tokenVars = new Set(Object.keys(config.tokens).map(toVar));
  for (const [key, value] of Object.entries(config.tokens)) {
    const variable = toVar(key);
    const semanticAlias = LEGACY_SHADOW_TOKEN_ALIASES[variable];
    if (semanticAlias && !tokenVars.has(semanticAlias)) {
      style[semanticAlias] = value;
    }
    style[variable] = value;
  }
  return style as React.CSSProperties;
}

/** 返回主题作用域需要写入的静态 data 属性。 */
export function resolvedThemeConfigToDataAttributes(
  config: ResolvedThemeConfig,
  colorScheme: ThemeBaseMode
): Record<string, string | undefined> {
  const accentResult = normalizeAccentInput(config.accent, colorScheme);
  const hidesAccent =
    (config.baseColor && !config.accentExplicit) ||
    accentResult.key === "custom" ||
    hasAccentColorOverride(config);
  return {
    "data-theme": colorScheme,
    "data-theme-mode": config.mode,
    "data-density": config.density,
    "data-accent": hidesAccent ? undefined : accentResult.key,
  };
}

/** 深合并父级与当前主题配置；当前选中的预设先覆盖父级，再由本地显式字段覆盖。 */
export function mergeThemeConfigs(
  inherited: ThemeConfig | undefined,
  local: ThemeConfig
): ThemeConfig {
  const merged: ThemeConfig = { ...(inherited ?? {}) };
  const themes = { ...(inherited?.themes ?? {}), ...(local.themes ?? {}) };
  const mode = local.mode ?? inherited?.mode;
  const localDefinesActivePreset =
    mode !== undefined &&
    local.themes !== undefined &&
    Object.prototype.hasOwnProperty.call(local.themes, mode);
  const preset =
    mode !== undefined && (local.mode !== undefined || localDefinesActivePreset)
      ? getThemePreset(themes, mode)
      : undefined;

  if (mode !== undefined) merged.mode = mode;
  if (local.mode !== undefined && isThemeBaseMode(mode)) {
    merged.colorScheme = mode;
  }
  if (preset) {
    if (preset.base !== undefined) merged.colorScheme = preset.base;
    if (preset.baseColor !== undefined) merged.baseColor = preset.baseColor;
    if (preset.accent !== undefined) merged.accent = preset.accent;
    if (preset.density !== undefined) merged.density = preset.density;
    if (preset.intensity !== undefined) merged.intensity = preset.intensity;
    if (preset.radius !== undefined) merged.radius = preset.radius;
    if (preset.font !== undefined) merged.font = preset.font;
  }

  const scalarKeys: Array<
    keyof Pick<
      ThemeConfig,
      | "mode"
      | "colorScheme"
      | "baseColor"
      | "accent"
      | "density"
      | "intensity"
      | "radius"
      | "font"
    >
  > = [
      "mode",
      "colorScheme",
      "baseColor",
      "accent",
      "density",
      "intensity",
      "radius",
      "font",
    ];

  for (const key of scalarKeys) {
    const value = local[key];
    if (value !== undefined) {
      (merged as Record<string, unknown>)[key] = value;
    }
  }

  if (
    (local.baseColor !== undefined || preset?.baseColor !== undefined) &&
    local.accent === undefined &&
    preset?.accent === undefined
  ) {
    delete merged.accent;
  }
  const inheritedColors = { ...(inherited?.colors ?? {}) };
  const inheritedTokens = { ...(inherited?.tokens ?? {}) };
  const resetColorKeys = new Set<keyof ResolvedThemeColors>();
  if (local.baseColor !== undefined || preset?.baseColor !== undefined) {
    for (const key of Object.keys(COLOR_TOKEN_KEYS) as Array<keyof ResolvedThemeColors>) {
      resetColorKeys.add(key);
    }
  } else {
    for (const key of [
      ...Object.keys(preset?.colors ?? {}),
      ...Object.keys(local.colors ?? {}),
    ] as Array<keyof ResolvedThemeColors>) {
      resetColorKeys.add(key);
    }
    if (local.accent !== undefined || preset?.accent !== undefined) {
      resetColorKeys.add("accent");
      resetColorKeys.add("accentInk");
      resetColorKeys.add("accentSoft");
      resetColorKeys.add("accentGlow");
    }
  }
  for (const key of resetColorKeys) {
    delete inheritedColors[key];
    const tokenKey = COLOR_TOKEN_KEYS[key];
    delete inheritedTokens[tokenKey];
    delete inheritedTokens[`--${tokenKey}`];
  }
  merged.colors = {
    ...inheritedColors,
    ...(preset?.colors ?? {}),
    ...(local.colors ?? {}),
  };
  merged.tokens = {
    ...inheritedTokens,
    ...(preset?.tokens ?? {}),
    ...(local.tokens ?? {}),
  };
  merged.components = mergeComponentThemeOverrides(
    inherited?.components,
    preset?.components,
    local.components
  );
  merged.themes = themes;
  return merged;
}

/** 把调用方显式传入的受控主题字段覆盖到基础配置上。 */
export function applyExplicitThemeProps(base: ThemeConfig, props: ThemeConfig): ThemeConfig {
  return {
    ...base,
    ...(props.mode !== undefined ? { mode: props.mode } : null),
    ...(props.colorScheme !== undefined ? { colorScheme: props.colorScheme } : null),
    ...(props.baseColor !== undefined ? { baseColor: props.baseColor } : null),
    ...(props.accent !== undefined ? { accent: props.accent } : null),
    ...(props.density !== undefined ? { density: props.density } : null),
    ...(props.intensity !== undefined ? { intensity: props.intensity } : null),
    ...(props.radius !== undefined ? { radius: props.radius } : null),
    ...(props.font !== undefined ? { font: props.font } : null),
    ...(props.colors !== undefined ? { colors: props.colors } : null),
    ...(props.tokens !== undefined ? { tokens: props.tokens } : null),
    ...(props.components !== undefined ? { components: props.components } : null),
    ...(props.themes !== undefined ? { themes: props.themes } : null),
  };
}

/** 只根据当前属性创建主题配置；顶层 Provider 同时补齐默认值。 */
export function createThemeConfigFromProps(
  props: ThemeConfig,
  includeDefaults = true
): ThemeConfig {
  if (!includeDefaults) {
    return applyExplicitThemeProps({}, props);
  }
  const mode = props.mode ?? DEFAULT_CONFIG.mode;
  const fromProps: ThemeConfig = {
    mode,
    colorScheme: props.colorScheme,
    baseColor: props.baseColor,
    accent: props.accent,
    density: props.density ?? DEFAULT_CONFIG.density,
    intensity: props.intensity ?? DEFAULT_CONFIG.intensity,
    radius: props.radius ?? DEFAULT_CONFIG.radius,
    font: props.font ?? DEFAULT_CONFIG.font,
    colors: props.colors ?? {},
    tokens: props.tokens ?? {},
    components: props.components ?? {},
    themes: props.themes ?? DEFAULT_CONFIG.themes,
  };
  return applyExplicitThemeProps(applyThemePreset(fromProps, mode), props);
}
