import type { ComponentThemeOverrides } from "./componentThemeTypes";
import type {
  AccentKey,
  AccentPalette,
  CustomAccentInput,
  ThemeBaseMode,
  ThemeColorOverrides,
  ThemeTokens
} from "./themeTypes";

/** 内置模式，system 跟随系统配色。 */
/* ============================================================================
 * Theme — full custom theming system for lumina
 *
 * - <ThemeProvider> manages theme state and applies CSS variables / data-attrs
 *   to either <html> (global) or a local scope.
 * - useTheme() exposes read/write access for descendants.
 * - Presets: accent palettes, font stacks, densities.
 * - Custom accent: pass a full palette or only a base color — missing slots
 *   are auto-derived via `color-mix`.
 * - Persistence: optional localStorage via `storageKey` prop, including custom
 *   named themes.
 * - "system" mode respects `prefers-color-scheme` via matchMedia.
 * - Arbitrary token overrides through the `tokens` prop.
 * ========================================================================== */

/* ------------------------------- Types ---------------------------------- */

export type BuiltInThemeMode = ThemeBaseMode | "system";

/** 支持内置模式与调用方命名预设的模式名。 */
export type ThemeMode = BuiltInThemeMode | (string & {});

/** 已解析系统设置的具体主题模式。 */
export type ResolvedThemeMode = ThemeBaseMode | (string & {});

/** 控制尺寸与布局间距的密度档位。 */
export type DensityMode = "compact" | "comfortable" | "spacious";

/** 内置字体栈名称。 */
export type FontKey = "system" | "sf" | "serif" | "mono";

/** 字体预设、CSS 字体栈或分槽字体配置。 */
/** Font config — either a preset key, a single sans string, or a granular object. */
export type FontConfig =
  | FontKey
  | string
  | { sans?: string; display?: string; mono?: string };

/** 可注册和切换的完整命名主题。 */
/** Named custom theme mode. `base` keeps dark/light specific component rules. */
export interface ThemePreset {
  /** Optional display name used by ThemePanel or other theme pickers. */
  label?: string;
  /** Optional helper text used by ThemePanel or other theme pickers. */
  description?: string;
  base?: ThemeBaseMode;
  /** 可选表面基色；存在时生成完整拟态色板。 */
  baseColor?: string;
  accent?: AccentKey | CustomAccentInput;
  density?: DensityMode;
  intensity?: number;
  radius?: number;
  font?: FontConfig;
  /** 对派生色板进行最终精确覆盖。 */
  colors?: ThemeColorOverrides;
  tokens?: ThemeTokens;
  /** React 组件树中按公开组件名称应用的覆盖。 */
  components?: ComponentThemeOverrides;
}

/** 主题名称到预设的映射。 */
export type ThemePresets = Record<string, ThemePreset>;

/** 命令式与 React 主题共享的配置字段。 */
export interface ThemeConfig {
  mode?: ThemeMode;
  /** Base light/dark color scheme used by custom modes. */
  colorScheme?: ThemeBaseMode;
  /** 生成完整表面色板的基色。 */
  baseColor?: string;
  accent?: AccentKey | CustomAccentInput;
  density?: DensityMode;
  /** Shadow strength. ThemePanel exposes 0..20, mapping to `--d` (0.4..2.8). */
  intensity?: number;
  /** Base radius in px — generates the full `--r-*` scale. */
  radius?: number;
  font?: FontConfig;
  /** 对派生色板进行最终精确覆盖。 */
  colors?: ThemeColorOverrides;
  tokens?: ThemeTokens;
  /** React 组件树消费的按组件名称覆盖；applyTheme 会忽略该字段。 */
  components?: ComponentThemeOverrides;
  /** Custom named modes addressable through `mode` / `setMode`. */
  themes?: ThemePresets;
}

/** Provider 接受的主题配置。 */
/** ThemeProvider 在普通主题配置上增加 React 组件类型覆盖。 */
export interface ThemeProviderConfig extends ThemeConfig { }

/** 主题上下文公开的当前值与更新方法。 */
export interface ThemeValue {
  /** Requested mode ("system" is preserved here). */
  mode: ThemeMode;
  /** Resolved concrete mode ("system" → "light" | "dark"; custom modes keep their name). */
  resolvedMode: ResolvedThemeMode;
  /** The light/dark base currently used for component-specific selectors. */
  colorScheme: ThemeBaseMode;
  /** 当前显式基色；未设置时为空。 */
  baseColor?: string;
  /** Accent key or "custom" if a palette was supplied. */
  accent: AccentKey | "custom";
  /** Resolved palette currently in effect. */
  accentPalette: AccentPalette;
  density: DensityMode;
  intensity: number;
  radius: number;
  font: FontConfig;
  colors: ThemeColorOverrides;
  tokens: ThemeTokens;
  themes: ThemePresets;
  components: ComponentThemeOverrides;
  activeTheme: ThemePreset | null;

  setMode: (m: ThemeMode) => void;
  toggleMode: () => void;
  setBaseColor: (color?: string) => void;
  setAccent: (a: AccentKey | CustomAccentInput) => void;
  setDensity: (d: DensityMode) => void;
  setIntensity: (n: number) => void;
  setRadius: (n: number) => void;
  setFont: (f: FontConfig) => void;
  setColors: (colors: ThemeColorOverrides) => void;
  setTokens: (t: ThemeTokens) => void;
  setThemes: (t: ThemePresets) => void;
  setComponents: (components: ComponentThemeOverrides) => void;
  /** Shallow-merge a partial config. */
  update: (cfg: Partial<ThemeProviderConfig>) => void;
  /** Reset to the initial props. */
  reset: () => void;
}

/** 补齐默认值后的主题配置。 */
/** 主题解析后的完整配置；基色仍允许为空以保持现有主题行为。 */
export type ResolvedThemeConfig = Required<Omit<ThemeConfig, "baseColor">> & {
  baseColor?: string;
  /** 内部标记：accent 是否来自调用方或 preset，而不是默认 sky。 */
  accentExplicit: boolean;
};
