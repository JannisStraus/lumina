import * as React from "react";
import { ACCENT_PRESETS, ACCENT_PRESETS_DARK, LUMINA_THEME_PRESETS } from "./presets";
import { resolveSpacingTokens } from "./spacing";
import { ThemeConfig } from "./themeConfigTypes";
import {
  type VisualThemeSnapshot
} from "./themeRuntime";
import type {
  AccentKey,
  AccentPalette,
  CustomAccentInput,
  ResolvedThemeColors,
  ThemeBaseMode,
  ThemeColorOverrides,
  ThemeSurfacePalette,
  ThemeTokens,
} from "./themeTypes";

/** 补齐自定义强调色的文字、浅底和焦点颜色。 */
/** Fill missing slots of a custom accent via color-mix. */
export function normalizeAccentInput(
  input: AccentKey | CustomAccentInput,
  colorScheme: ThemeBaseMode
): { key: AccentKey | "custom"; palette: AccentPalette } {
  // Preset key?
  if (typeof input === "string" && input in ACCENT_PRESETS) {
    const key = input as AccentKey;
    const base = ACCENT_PRESETS[key];
    if (colorScheme === "dark") {
      return { key, palette: { ...base, ...ACCENT_PRESETS_DARK[key] } };
    }
    return { key, palette: base };
  }
  // Custom — either a raw color string or a partial palette object.
  const raw = typeof input === "string" ? { accent: input } : input;
  const { accent } = raw;
  const ink = raw.ink ?? `color-mix(in oklch, ${accent} 65%, black)`;
  const soft =
    raw.soft ??
    (colorScheme === "dark"
      ? `color-mix(in oklch, ${accent} 30%, black)`
      : `color-mix(in oklch, ${accent} 15%, white)`);
  // Dark-mode glow is halved so it doesn't wash into a white halo on dark surfaces.
  const glow =
    raw.glow ??
    (colorScheme === "dark"
      ? `color-mix(in oklch, ${accent} 18%, transparent)`
      : `color-mix(in oklch, ${accent} 35%, transparent)`);
  return { key: "custom", palette: { accent, ink, soft, glow } };
}

/** 从唯一预设来源构造运行时默认色板。 */
/** Lumina 当前浅色与深色主题的基础颜色，保持未启用多色主题时视觉不变。 */
export const DEFAULT_THEME_COLORS = Object.fromEntries(
  (["light", "dark"] as const).map((mode) => {
    const tokens = LUMINA_THEME_PRESETS[mode].tokens;
    const accent = { ...ACCENT_PRESETS.sky, ...(mode === "dark" ? ACCENT_PRESETS_DARK.sky : {}) };
    return [mode, {
      bg: tokens.bg, bgRaised: tokens["bg-raised"], bgSunken: tokens["bg-sunken"],
      fg: tokens.fg, fgMuted: tokens["fg-muted"], fgSubtle: tokens["fg-subtle"],
      border: tokens.border, divider: tokens.divider,
      shadowDark: tokens["shadow-dark"], shadowLight: tokens["shadow-light"],
      accent: accent.accent, accentInk: accent.ink, accentSoft: accent.soft, accentGlow: accent.glow,
      info: tokens.info, success: tokens.success, warning: tokens.warning, danger: tokens.danger,
    }];
  })
) as Record<ThemeBaseMode, ResolvedThemeColors>;

/** 把颜色值与黑白端点稳定混合，避免无彩端点让 OKLCH 色相退化为 none。 */
export function mixColor(value: string, percent: number, other: "black" | "white"): string {
  return `color-mix(in srgb, ${value} ${percent}%, ${other})`;
}

/** 给颜色增加可控透明度，返回浏览器直接解析的 CSS 表达式。 */
export function fadeColor(value: string, percent: number): string {
  return `color-mix(in srgb, ${value} ${percent}%, transparent)`;
}

/**
 * 从基色生成差异明显的拟态表面色板。
 *
 * @example
 * ```ts
 * const palette = deriveThemeColors("#ffe8df", { colorScheme: "light" });
 * ```
 */
export function deriveThemeColors(
  baseColor: string,
  options: {
    colorScheme?: ThemeBaseMode;
    accent?: AccentKey | CustomAccentInput;
  } = {}
): ThemeSurfacePalette {
  const colorScheme = options.colorScheme ?? "light";
  const dark = colorScheme === "dark";
  const derivedAccent = dark
    ? mixColor(baseColor, 68, "white")
    : mixColor(baseColor, 62, "black");
  const explicitAccent = options.accent
    ? normalizeAccentInput(options.accent, colorScheme).palette
    : null;
  const accent = explicitAccent?.accent ?? derivedAccent;

  return {
    bg: baseColor,
    bgRaised: mixColor(baseColor, dark ? 86 : 82, "white"),
    bgSunken: mixColor(baseColor, dark ? 80 : 86, "black"),
    fg: mixColor(baseColor, 18, dark ? "white" : "black"),
    fgMuted: mixColor(baseColor, 38, dark ? "white" : "black"),
    fgSubtle: mixColor(baseColor, 55, dark ? "white" : "black"),
    border: mixColor(baseColor, 82, dark ? "white" : "black"),
    divider: mixColor(baseColor, 88, dark ? "white" : "black"),
    shadowDark: fadeColor(
      mixColor(baseColor, dark ? 40 : 58, "black"),
      dark ? 65 : 55
    ),
    shadowLight: fadeColor(
      mixColor(baseColor, dark ? 82 : 28, "white"),
      dark ? 22 : 88
    ),
    accent,
    accentInk:
      explicitAccent?.ink ?? mixColor(accent, 65, dark ? "white" : "black"),
    accentSoft:
      explicitAccent?.soft ?? mixColor(accent, dark ? 30 : 15, dark ? "black" : "white"),
    accentGlow: explicitAccent?.glow ?? fadeColor(accent, dark ? 25 : 40),
  };
}

/** 类型化颜色字段到 CSS token 的映射。 */
export const COLOR_TOKEN_KEYS: Record<keyof ResolvedThemeColors, string> = {
  bg: "bg",
  bgRaised: "bg-raised",
  bgSunken: "bg-sunken",
  fg: "fg",
  fgMuted: "fg-muted",
  fgSubtle: "fg-subtle",
  border: "border",
  divider: "divider",
  shadowDark: "shadow-dark",
  shadowLight: "shadow-light",
  accent: "accent",
  accentInk: "accent-ink",
  accentSoft: "accent-soft",
  accentGlow: "accent-glow",
  info: "info",
  success: "success",
  warning: "warning",
  danger: "danger",
};

/** 判断精确颜色或 token 是否改写了最终强调色色板。 */
export function hasAccentColorOverride(
  config: Pick<ThemeConfig, "colors" | "tokens">
): boolean {
  return ["accent", "accentInk", "accentSoft", "accentGlow"].some((key) => {
    const tokenKey = COLOR_TOKEN_KEYS[key as keyof ResolvedThemeColors];
    return config.colors?.[key as keyof ThemeColorOverrides] !== undefined ||
      config.tokens?.[tokenKey] !== undefined ||
      config.tokens?.[`--${tokenKey}`] !== undefined;
  });
}

/** 从主题配置解析完整颜色，供 ThemeProvider、组件作用域和 Portal 共用。 */
export function resolveThemeColors(
  config: Pick<ThemeConfig, "baseColor" | "accent" | "colors" | "tokens">,
  colorScheme: ThemeBaseMode,
  inherited?: ResolvedThemeColors
): ResolvedThemeColors {
  const fallback = inherited ?? DEFAULT_THEME_COLORS[colorScheme];
  const surface = config.baseColor
    ? deriveThemeColors(config.baseColor, { colorScheme, accent: config.accent })
    : { ...fallback };

  if (!config.baseColor && config.accent) {
    const palette = normalizeAccentInput(config.accent, colorScheme).palette;
    surface.accent = palette.accent;
    surface.accentInk = palette.ink;
    surface.accentSoft = palette.soft;
    surface.accentGlow = palette.glow;
  }

  const resolved: ResolvedThemeColors = {
    ...fallback,
    ...surface,
    ...(config.colors ?? {}),
  };

  for (const [colorKey, tokenKey] of Object.entries(COLOR_TOKEN_KEYS) as Array<
    [keyof ResolvedThemeColors, string]
  >) {
    const value = config.tokens?.[tokenKey] ?? config.tokens?.[`--${tokenKey}`];
    if (value !== undefined) resolved[colorKey] = value;
  }
  return resolved;
}

/** 把完整颜色表转换为可直接合并到 React style 的 CSS 变量。 */
export function themeColorsToStyle(
  colors: ResolvedThemeColors,
  prefix = ""
): React.CSSProperties {
  const style: Record<string, string> = {};
  for (const [colorKey, tokenKey] of Object.entries(COLOR_TOKEN_KEYS) as Array<
    [keyof ResolvedThemeColors, string]
  >) {
    style[`--${prefix}${tokenKey}`] = colors[colorKey];
  }
  return style as React.CSSProperties;
}

/** 把 camelCase token 名转换为 CSS 自定义属性使用的 kebab-case。 */
export function themeTokenToKebabCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase();
}

/** 根据完整主题快照生成全局或组件前缀 CSS 变量。 */
export function visualThemeToStyle(
  snapshot: VisualThemeSnapshot,
  prefix = ""
): React.CSSProperties {
  const style = themeColorsToStyle(snapshot.colors, prefix) as Record<string, string>;
  for (const [key, value] of Object.entries(snapshot.spacingTokens ?? {})) {
    style[`--${prefix}${key}`] = value;
  }
  const variable = (name: string) => `--${prefix}${name}`;
  const reference = (name: string) => `var(${variable(name)})`;
  /** 组件短 token 未设置时继续继承同名全局 token。 */
  const inheritedReference = (name: string) =>
    prefix ? `var(${variable(name)}, var(--${name}))` : `var(--${name})`;
  const d = 0.4 + snapshot.intensity * 0.12;
  const dark = snapshot.colorScheme === "dark";

  style[variable("d")] = String(d);
  style[variable("edge-raised")] = dark ? "inset 0 1px 0 rgb(255 255 255 / 0.05)" : "inset 0 0 0 transparent";
  style[variable("edge-inset")] = dark ? "inset 0 0 0 1px rgb(0 0 0 / 0.28)" : "inset 0 0 0 transparent";
  style[variable("focus-ring")] = `0 0 0 2px ${reference("bg")}, 0 0 0 4px ${reference("accent")}`;
  style[variable("disabled-fg")] = reference("fg-subtle");
  style[variable("disabled-bg")] = reference("bg-sunken");
  style[variable("disabled-shadow")] = reference("neu-shadow-subtle");
  style[variable("shadow-offset")] = `calc(${dark ? 3 : 5}px * ${reference("d")} * ${inheritedReference("shadow-scale")})`;
  style[variable("shadow-blur")] = `calc(${dark ? 8 : 12}px * ${reference("d")} * ${inheritedReference("shadow-scale")})`;
  style[variable("shadow-inset-offset")] = `calc(${dark ? 2 : 3}px * ${reference("d")} * ${inheritedReference("shadow-scale")})`;
  style[variable("shadow-inset-blur")] = `calc(${dark ? 5 : 8}px * ${reference("d")} * ${inheritedReference("shadow-scale")})`;
  style[variable("neu-shadow-panel")] =
    `${reference("shadow-offset")} ${reference("shadow-offset")} ${reference("shadow-blur")} ${reference("shadow-dark")}, ` +
    `calc(${reference("shadow-offset")} * -1) calc(${reference("shadow-offset")} * -1) ${reference("shadow-blur")} ${reference("shadow-light")}` + `, ${reference("edge-raised")}`;
  style[variable("neu-shadow-control")] =
    `calc(${reference("shadow-offset")} * .5) calc(${reference("shadow-offset")} * .5) calc(${reference("shadow-blur")} * .6) ${reference("shadow-dark")}, ` +
    `calc(${reference("shadow-offset")} * -.5) calc(${reference("shadow-offset")} * -.5) calc(${reference("shadow-blur")} * .6) ${reference("shadow-light")}` + `, ${reference("edge-raised")}`;
  style[variable("neu-shadow-lift")] =
    `calc(${reference("shadow-offset")} * 1.6) calc(${reference("shadow-offset")} * 1.6) calc(${reference("shadow-blur")} * 1.4) ${reference("shadow-dark")}, ` +
    `calc(${reference("shadow-offset")} * -1.6) calc(${reference("shadow-offset")} * -1.6) calc(${reference("shadow-blur")} * 1.4) ${reference("shadow-light")}` + `, ${reference("edge-raised")}`;
  style[variable("neu-shadow-inset-strong")] =
    `inset ${reference("shadow-inset-offset")} ${reference("shadow-inset-offset")} ${reference("shadow-inset-blur")} ${reference("shadow-dark")}, ` +
    `inset calc(${reference("shadow-inset-offset")} * -1) calc(${reference("shadow-inset-offset")} * -1) ${reference("shadow-inset-blur")} ${reference("shadow-light")}` + `, ${reference("edge-inset")}`;
  style[variable("neu-shadow-inset")] =
    `inset calc(${reference("shadow-inset-offset")} * .6) calc(${reference("shadow-inset-offset")} * .6) calc(${reference("shadow-inset-blur")} * .6) ${reference("shadow-dark")}, ` +
    `inset calc(${reference("shadow-inset-offset")} * -.6) calc(${reference("shadow-inset-offset")} * -.6) calc(${reference("shadow-inset-blur")} * .6) ${reference("shadow-light")}` + `, ${reference("edge-inset")}`;
  style[variable("neu-shadow-subtle")] =
    `.75px .75px 1.5px ${reference("shadow-dark")}, -.75px -.75px 1.5px ${reference("shadow-light")}` + `, ${reference("edge-raised")}`;
  style[variable("neu-shadow-float")] =
    `0 calc(${reference("shadow-offset")} * 1.8 * ${inheritedReference("shadow-float-scale")}) calc(${reference("shadow-blur")} * 2.2 * ${inheritedReference("shadow-float-scale")}) ${reference("shadow-dark")}, ` +
    `0 calc(${reference("shadow-offset")} * .4 * ${inheritedReference("shadow-float-scale")}) calc(${reference("shadow-blur")} * .7 * ${inheritedReference("shadow-float-scale")}) ${reference("shadow-dark")}`;
  style[variable("neu-out")] = reference("neu-shadow-panel");
  style[variable("neu-out-sm")] = reference("neu-shadow-control");
  style[variable("neu-out-lg")] = reference("neu-shadow-lift");
  style[variable("neu-in")] = reference("neu-shadow-inset-strong");
  style[variable("neu-in-sm")] = reference("neu-shadow-inset");
  style[variable("neu-flat")] = reference("neu-shadow-subtle");
  style[variable("neu-float")] = reference("neu-shadow-float");
  return style as React.CSSProperties;
}

/** 把组件短 token 映射到当前组件前缀；完整变量名作为高级逃生口原样保留。 */
export function componentTokensToStyle(
  tokens: ThemeTokens | undefined,
  prefix: string
): React.CSSProperties {
  if (!tokens) return {};
  const style: Record<string, string> = {};
  for (const [key, value] of Object.entries(tokens)) {
    const property = key.startsWith("--")
      ? key
      : `--${prefix}${themeTokenToKebabCase(key)}`;
    style[property] = value;
  }
  return style as React.CSSProperties;
}

/** 把主题输入与继承快照解析为组件和 Portal 共用的完整视觉快照。 */
export function resolveVisualThemeSnapshot(
  config: Pick<ThemeConfig, "baseColor" | "colorScheme" | "accent" | "intensity" | "colors" | "tokens">,
  inherited?: VisualThemeSnapshot
): VisualThemeSnapshot {
  const colorScheme = config.colorScheme ?? inherited?.colorScheme ?? "light";
  const inheritedColors =
    inherited?.colorScheme === colorScheme ? inherited.colors : DEFAULT_THEME_COLORS[colorScheme];
  return {
    colorScheme,
    intensity: config.intensity ?? inherited?.intensity ?? LUMINA_THEME_PRESETS.light.intensity!,
    colors: resolveThemeColors(config, colorScheme, inheritedColors),
    spacingTokens: resolveSpacingTokens(config.tokens, inherited?.spacingTokens),
  };
}
