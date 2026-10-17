/** 主题使用的浅色或深色基础模式。 */
export type ThemeBaseMode = "light" | "dark";

/** 内置强调色名称。 */
export type AccentKey = "sky" | "coral" | "mint" | "violet" | "amber" | "rose";

/** 由基色或现有主题 token 解析出的完整拟态表面色板。 */
export interface ThemeSurfacePalette {
  bg: string;
  bgRaised: string;
  bgSunken: string;
  fg: string;
  fgMuted: string;
  fgSubtle: string;
  border: string;
  divider: string;
  shadowDark: string;
  shadowLight: string;
  accent: string;
  accentInk: string;
  accentSoft: string;
  accentGlow: string;
}

/** 默认继承、可以在任意主题作用域中精确覆盖的语义颜色。 */
export interface ThemeSemanticColors {
  info: string;
  success: string;
  warning: string;
  danger: string;
}

/** 主题颜色的最终精确覆盖；未提供的字段继续继承或使用派生值。 */
export type ThemeColorOverrides = Partial<ThemeSurfacePalette & ThemeSemanticColors>;

/** 组件和 Portal 运行时消费的完整解析色板。 */
export type ResolvedThemeColors = ThemeSurfacePalette & ThemeSemanticColors;

/** 完整强调色色板。 */
export interface AccentPalette {
  accent: string;
  ink: string;
  soft: string;
  glow: string;
}

/** 自定义强调色可以是颜色字符串或带主色的部分色板。 */
export type CustomAccentInput = string | Partial<AccentPalette> & { accent: string };

/** 通用留白变量；倍率作用于库内布局，具体长度可通过组件 tokens 精确覆盖。
 * @example
 * const spacing: ThemeSpacingTokens = { "spacing-scale": "0.8", "ctrl-pad-x": "12px" };
 */
export interface ThemeSpacingTokens {
  /** 所有可缩放留白的总倍率，默认 1。 */
  "spacing-scale"?: string;
  /** 内边距倍率，与总倍率相乘，默认 1。 */
  "padding-scale"?: string;
  /** flex / grid 间隔倍率，与总倍率相乘，默认 1。 */
  "gap-scale"?: string;
  /** 内容外间距倍率，与总倍率相乘，默认 1。 */
  "margin-scale"?: string;
  /** 普通控件的水平内边距基值，继续受密度与留白倍率控制。 */
  "ctrl-pad-x"?: string;
  /** 行内超小控件的水平内边距基值。 */
  "ctrl-pad-x-xs"?: string;
  /** 小型控件的水平内边距基值。 */
  "ctrl-pad-x-sm"?: string;
  /** 大型控件的水平内边距基值。 */
  "ctrl-pad-x-lg"?: string;
  /** 按钮的垂直内边距基值，默认 0px，控件高度仍由 size / density 控制。 */
  "ctrl-pad-y"?: string;
  /** 弹窗和抽屉正文的精确安全区；未设置时按阴影参数计算。 */
  "overlay-body-padding"?: string;
}

/** 任意 CSS 变量覆盖，键可使用短名称或完整变量名。 */
export type ThemeTokens = ThemeSpacingTokens & Record<string, string>;
