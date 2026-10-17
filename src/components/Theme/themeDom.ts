import * as React from "react";
import { resolveVisualThemeSnapshot } from "./themeColors";
import { resolvedThemeConfigToDataAttributes, resolvedThemeConfigToStyle, resolveThemeColorScheme, resolveThemeConfig } from "./themeConfig";
import { ThemeConfig } from "./themeConfigTypes";
import {
  notifyImperativeThemeChange
} from "./themeRuntime";

/** 记录命令式主题当前拥有的内联变量。 */
export const imperativeThemeStyleKeys = new WeakMap<HTMLElement, Set<string>>();

/** ThemeProvider 接管根节点前单个内联样式属性的快照。 */
export interface RootThemeStyleSnapshot {
  value: string;
  priority: string;
}

/** ThemeProvider 对 document 根节点的可恢复写入状态。 */
export interface RootThemeMutationState {
  target: HTMLElement;
  attributes: Map<string, string | null>;
  styles: Map<string, RootThemeStyleSnapshot>;
  activeStyleKeys: Set<string>;
  previousImperativeStyleKeys?: Set<string>;
}

/** 根主题接管和恢复时需要处理的数据属性。 */
export const ROOT_THEME_ATTRIBUTES = [
  "data-theme",
  "data-theme-mode",
  "data-density",
  "data-accent",
] as const;

/** 记录 ThemeProvider 接管 document 根节点前的主题属性与命令式所有权。 */
export function createRootThemeMutationState(target: HTMLElement): RootThemeMutationState {
  const previousImperativeStyleKeys = imperativeThemeStyleKeys.get(target);
  const styles = new Map<string, RootThemeStyleSnapshot>();
  previousImperativeStyleKeys?.forEach((property) => {
    styles.set(property, {
      value: target.style.getPropertyValue(property),
      priority: target.style.getPropertyPriority(property),
    });
  });
  return {
    target,
    attributes: new Map(
      ROOT_THEME_ATTRIBUTES.map((attribute) => [attribute, target.getAttribute(attribute)])
    ),
    styles,
    activeStyleKeys: new Set(),
    previousImperativeStyleKeys: previousImperativeStyleKeys
      ? new Set(previousImperativeStyleKeys)
      : undefined,
  };
}

/** 恢复一个被 ThemeProvider 接管前的内联样式属性。 */
export function restoreRootThemeStyleProperty(
  state: RootThemeMutationState,
  property: string
): void {
  const snapshot = state.styles.get(property);
  if (!snapshot || snapshot.value === "") {
    state.target.style.removeProperty(property);
    return;
  }
  state.target.style.setProperty(property, snapshot.value, snapshot.priority);
}

/** 在保留原值的前提下把本次解析主题写入 document 根节点。 */
export function applyProviderThemeToRoot(
  state: RootThemeMutationState,
  config: ThemeConfig,
  style: React.CSSProperties
): void {
  const nextStyleKeys = new Set(Object.keys(style));
  for (const property of nextStyleKeys) {
    if (state.styles.has(property)) continue;
    state.styles.set(property, {
      value: state.target.style.getPropertyValue(property),
      priority: state.target.style.getPropertyPriority(property),
    });
  }

  const removedStyleKeys = [...state.activeStyleKeys].filter(
    (property) => !nextStyleKeys.has(property)
  );
  applyTheme(state.target, config);
  removedStyleKeys.forEach((property) => restoreRootThemeStyleProperty(state, property));
  state.activeStyleKeys = nextStyleKeys;
}

/** 关闭或卸载根主题层时恢复接管前的属性与命令式主题状态。 */
export function restoreRootThemeMutationState(state: RootThemeMutationState): void {
  state.styles.forEach((_snapshot, property) => {
    restoreRootThemeStyleProperty(state, property);
  });
  state.attributes.forEach((value, attribute) => {
    if (value === null) state.target.removeAttribute(attribute);
    else state.target.setAttribute(attribute, value);
  });
  if (state.previousImperativeStyleKeys) {
    imperativeThemeStyleKeys.set(state.target, state.previousImperativeStyleKeys);
  } else {
    imperativeThemeStyleKeys.delete(state.target);
  }
  notifyImperativeThemeChange(state.target);
}

/** Imperative theme application — writes CSS vars / data-attrs on a target. */
export function applyTheme(target: HTMLElement, config: ThemeConfig): void {
  const cfg = resolveThemeConfig(config);
  const colorScheme = resolveThemeColorScheme(cfg.mode, cfg.themes, cfg.colorScheme);
  const snapshot = resolveVisualThemeSnapshot({
    baseColor: cfg.baseColor,
    colorScheme,
    accent: cfg.accentExplicit ? cfg.accent : undefined,
    intensity: cfg.intensity,
    colors: cfg.colors,
    tokens: cfg.tokens,
  });
  const dataAttributes = resolvedThemeConfigToDataAttributes(cfg, colorScheme);
  for (const [attribute, value] of Object.entries(dataAttributes)) {
    if (value === undefined) target.removeAttribute(attribute);
    else target.setAttribute(attribute, value);
  }

  const style = resolvedThemeConfigToStyle(cfg, snapshot) as Record<string, string>;
  const nextStyleKeys = new Set(Object.keys(style));
  for (const property of imperativeThemeStyleKeys.get(target) ?? []) {
    if (!nextStyleKeys.has(property)) target.style.removeProperty(property);
  }
  for (const [property, value] of Object.entries(style)) {
    target.style.setProperty(property, value);
  }
  imperativeThemeStyleKeys.set(target, nextStyleKeys);
  notifyImperativeThemeChange(target);
}
