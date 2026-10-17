import type { ThemePreset } from "./themeConfigTypes";
import type { AccentKey, AccentPalette, ThemeBaseMode, ThemeTokens } from "./themeTypes";

/** Built-in accent palettes (light-mode values). */
export const ACCENT_PRESETS: Record<AccentKey, AccentPalette> = {
  sky: { accent: "oklch(68% 0.14 235)", ink: "oklch(42% 0.12 235)", soft: "oklch(92% 0.04 235)", glow: "oklch(68% 0.14 235 / 0.35)" },
  coral: { accent: "oklch(72% 0.16 35)", ink: "oklch(48% 0.14 35)", soft: "oklch(94% 0.04 35)", glow: "oklch(72% 0.16 35 / 0.35)" },
  mint: { accent: "oklch(72% 0.13 165)", ink: "oklch(46% 0.11 165)", soft: "oklch(93% 0.04 165)", glow: "oklch(72% 0.13 165 / 0.35)" },
  violet: { accent: "oklch(66% 0.16 290)", ink: "oklch(44% 0.14 290)", soft: "oklch(93% 0.04 290)", glow: "oklch(66% 0.16 290 / 0.35)" },
  amber: { accent: "oklch(76% 0.14 75)", ink: "oklch(50% 0.12 75)", soft: "oklch(94% 0.05 75)", glow: "oklch(76% 0.14 75 / 0.35)" },
  rose: { accent: "oklch(68% 0.17 10)", ink: "oklch(46% 0.15 10)", soft: "oklch(93% 0.04 10)", glow: "oklch(68% 0.17 10 / 0.35)" },
};

/** Dark-mode overrides — ink/soft shift, and glow alpha is halved so the outer
 *  button bloom doesn't read as a bright ring on dark surfaces. */
export const ACCENT_PRESETS_DARK: Record<AccentKey, Pick<AccentPalette, "ink" | "soft" | "glow">> = {
  sky: { soft: "oklch(35% 0.08 235)", ink: "oklch(82% 0.10 235)", glow: "oklch(68% 0.14 235 / 0.18)" },
  coral: { soft: "oklch(38% 0.09 35)", ink: "oklch(84% 0.10 35)", glow: "oklch(72% 0.16 35 / 0.18)" },
  mint: { soft: "oklch(36% 0.08 165)", ink: "oklch(83% 0.10 165)", glow: "oklch(72% 0.13 165 / 0.18)" },
  violet: { soft: "oklch(36% 0.09 290)", ink: "oklch(82% 0.11 290)", glow: "oklch(66% 0.16 290 / 0.18)" },
  amber: { soft: "oklch(38% 0.08 75)", ink: "oklch(85% 0.10 75)", glow: "oklch(76% 0.14 75 / 0.18)" },
  rose: { soft: "oklch(38% 0.09 10)", ink: "oklch(84% 0.11 10)", glow: "oklch(68% 0.17 10 / 0.18)" },
};


/** Lumina 内置主题预设名称。 */
export type BuiltInLuminaThemePresetKey =
  | "light"
  | "dark"
  | "porcelain"
  | "graphite"
  | "ember"
  | "assistant"
  | "assistantDark";

/** 单个内置主题必须包含基底与完整 token。 */
type BuiltInLuminaThemePreset = ThemePreset & {
  base: ThemeBaseMode;
  tokens: ThemeTokens;
};

/** 内置主题名称到预设内容的映射。 */
type BuiltInLuminaThemePresetMap = Record<BuiltInLuminaThemePresetKey, BuiltInLuminaThemePreset>;

/** 可直接传给 ThemeProvider themes 的内置主题集合。 */
export const LUMINA_THEME_PRESETS: BuiltInLuminaThemePresetMap = {
  light: {
    base: "light",
    accent: "sky",
    density: "comfortable",
    intensity: 5,
    radius: 20,
    font: "sf",
    tokens: {
      bg: "#e8eef5",
      info: "oklch(68% 0.14 235)",
      success: "oklch(68% 0.14 150)",
      warning: "oklch(75% 0.14 75)",
      danger: "oklch(64% 0.18 25)",
      "bg-raised": "#edf2f8",
      "bg-sunken": "#dde4ed",
      fg: "#3a4558",
      "fg-muted": "#596579",
      "fg-subtle": "#7a8597",
      border: "rgba(130, 148, 175, 0.14)",
      divider: "rgba(130, 148, 175, 0.18)",
      "shadow-dark": "rgba(163, 177, 198, 0.55)",
      "shadow-light": "rgba(255, 255, 255, 0.95)",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    },
  },
  dark: {
    base: "dark",
    accent: "sky",
    density: "comfortable",
    intensity: 5,
    radius: 20,
    font: "sf",
    tokens: {
      bg: "#1b2030",
      info: "oklch(78% 0.12 235)",
      success: "oklch(78% 0.14 150)",
      warning: "oklch(82% 0.14 75)",
      danger: "oklch(76% 0.16 25)",
      "bg-raised": "#242a3c",
      "bg-sunken": "#151a27",
      fg: "#d8deeb",
      "fg-muted": "#8b94ab",
      "fg-subtle": "#78839a",
      border: "rgba(0, 0, 0, 0.35)",
      divider: "rgba(255, 255, 255, 0.06)",
      "shadow-dark": "rgba(0, 0, 0, 0.55)",
      "shadow-light": "rgba(130, 145, 180, 0.06)",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    },
  },
  porcelain: {
    base: "light",
    accent: {
      accent: "oklch(66% 0.14 175)",
      ink: "oklch(39% 0.11 175)",
      soft: "oklch(92% 0.04 175)",
      glow: "oklch(66% 0.14 175 / 0.32)",
    },
    density: "comfortable",
    intensity: 6,
    radius: 24,
    font: "sf",
    tokens: {
      bg: "#edf3f1",
      "bg-raised": "#f5faf8",
      "bg-sunken": "#dfe8e5",
      fg: "#33434a",
      "fg-muted": "#52656b",
      "fg-subtle": "#77878c",
      border: "rgba(101, 134, 139, 0.13)",
      divider: "rgba(101, 134, 139, 0.18)",
      "shadow-dark": "rgba(143, 163, 168, 0.45)",
      "shadow-light": "rgba(255, 255, 255, 0.96)",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    },
  },
  graphite: {
    base: "dark",
    accent: {
      accent: "oklch(72% 0.13 190)",
      ink: "oklch(85% 0.1 190)",
      soft: "oklch(31% 0.05 190)",
      glow: "oklch(72% 0.13 190 / 0.18)",
    },
    intensity: 4,
    radius: 18,
    tokens: {
      bg: "#181b22",
      "bg-raised": "#20242d",
      "bg-sunken": "#11141a",
      fg: "#edf1f7",
      "fg-muted": "#a3adbd",
      "fg-subtle": "#7b879a",
      border: "rgba(255, 255, 255, 0.07)",
      divider: "rgba(255, 255, 255, 0.08)",
      "shadow-dark": "rgba(0, 0, 0, 0.58)",
      "shadow-light": "rgba(128, 146, 166, 0.07)",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    },
  },
  ember: {
    base: "dark",
    accent: {
      accent: "oklch(76% 0.15 62)",
      ink: "oklch(86% 0.11 62)",
      soft: "oklch(34% 0.07 62)",
      glow: "oklch(76% 0.15 62 / 0.18)",
    },
    intensity: 5,
    radius: 16,
    tokens: {
      bg: "#201a18",
      "bg-raised": "#2a221f",
      "bg-sunken": "#171211",
      fg: "#f0e7df",
      "fg-muted": "#b09f93",
      "fg-subtle": "#978476",
      border: "rgba(255, 233, 212, 0.08)",
      divider: "rgba(255, 233, 212, 0.09)",
      "shadow-dark": "rgba(0, 0, 0, 0.54)",
      "shadow-light": "rgba(232, 172, 118, 0.07)",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    },
  },
  assistant: {
    base: "light",
    accent: {
      accent: "#646cff",
      ink: "#4f56d8",
      soft: "rgba(100, 108, 255, 0.12)",
      glow: "rgba(100, 108, 255, 0.26)",
    },
    density: "comfortable",
    intensity: 4,
    radius: 16,
    font: "system",
    tokens: {
      bg: "#e6eaf4",
      "bg-raised": "#f9f9f9",
      "bg-sunken": "#d7dce8",
      fg: "#213547",
      "fg-muted": "#57647a",
      "fg-subtle": "#7a8597",
      border: "rgba(240, 247, 255, 0.72)",
      divider: "rgba(33, 53, 71, 0.12)",
      "shadow-dark": "#d1d5de",
      "shadow-light": "#fbffff",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    },
  },
  assistantDark: {
    base: "dark",
    accent: {
      accent: "#818cf8",
      ink: "#c4c9ff",
      soft: "rgba(129, 140, 248, 0.17)",
      glow: "rgba(129, 140, 248, 0.18)",
    },
    density: "comfortable",
    intensity: 4,
    radius: 16,
    font: "system",
    tokens: {
      bg: "#2a2a36",
      "bg-raised": "#33333f",
      "bg-sunken": "#20202b",
      fg: "#d4d7e0",
      "fg-muted": "#9ca1b0",
      "fg-subtle": "#82899b",
      border: "#3e4455",
      divider: "rgba(255, 255, 255, 0.08)",
      "shadow-dark": "#1a1a24",
      "shadow-light": "#3a3a46",
      "shadow-scale": "1",
      "shadow-float-scale": "1",
    },
  },
};

/**
 * 克隆一份内置主题，避免调用方修改共享预设对象。
 *
 * @example
 * const graphite = cloneLuminaThemePreset("graphite");
 * graphite.tokens.bg = "#202028";
 */
export function cloneLuminaThemePreset<K extends BuiltInLuminaThemePresetKey>(
  key: K
): BuiltInLuminaThemePresetMap[K] {
  const preset = LUMINA_THEME_PRESETS[key];
  const components = preset.components
    ? Object.fromEntries(
      Object.entries(preset.components).map(([name, override]) => [
        name,
        override
          ? {
            ...override,
            colors: override.colors ? { ...override.colors } : undefined,
            tokens: override.tokens ? { ...override.tokens } : undefined,
            styles: override.styles
              ? Object.fromEntries(
                Object.entries(override.styles).map(([slot, style]) => [
                  slot,
                  style ? { ...style } : style,
                ])
              )
              : undefined,
          }
          : override,
      ])
    )
    : undefined;
  return {
    ...preset,
    accent: typeof preset.accent === "object" ? { ...preset.accent } : preset.accent,
    colors: preset.colors ? { ...preset.colors } : undefined,
    tokens: { ...preset.tokens },
    components,
  };
}

/**
 * 按名称挑选并克隆多份内置主题。
 *
 * @example
 * const themes = pickLuminaThemePresets(["light", "dark"] as const);
 * <ThemeProvider themes={themes} mode="dark">...</ThemeProvider>
 */
export function pickLuminaThemePresets<K extends BuiltInLuminaThemePresetKey>(
  keys: readonly K[]
): Pick<BuiltInLuminaThemePresetMap, K> {
  return Object.fromEntries(keys.map((key) => [key, cloneLuminaThemePreset(key)])) as Pick<
    BuiltInLuminaThemePresetMap,
    K
  >;
}
