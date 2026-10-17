import type { ThemeTokens } from "./themeTypes";

/** 需要随局部主题和 Portal 一起传递的通用留白变量。 */
export const SPACING_TOKEN_KEYS = [
  "spacing-scale", "padding-scale", "gap-scale", "margin-scale",
  "gap-1", "gap-2", "gap-3", "gap-4", "gap-5", "gap-6", "gap-8", "gap-10",
  "ctrl-pad-x", "ctrl-pad-x-xs", "ctrl-pad-x-sm", "ctrl-pad-x-lg", "ctrl-pad-y", "overlay-body-padding",
] as const;

/** 提取留白变量，统一完整变量名，未提供的字段继续继承。 */
export function resolveSpacingTokens(tokens?: ThemeTokens, inherited?: ThemeTokens): ThemeTokens {
  const result = { ...inherited };
  for (const key of SPACING_TOKEN_KEYS) {
    const value = tokens?.[`--${key}`] ?? tokens?.[key];
    if (value !== undefined) result[key] = value;
  }
  return result;
}

/** 从静态或命令式主题作用域读取留白，避免 Portal 回退到页面默认值。 */
export function readSpacingTokens(style: CSSStyleDeclaration): ThemeTokens {
  const result: ThemeTokens = {};
  for (const key of SPACING_TOKEN_KEYS) {
    const value = style.getPropertyValue(`--${key}`).trim();
    if (value) result[key] = value;
  }
  return result;
}
