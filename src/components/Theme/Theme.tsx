import "../../styles/tokens.css";
import * as React from "react";
import { PortalScopeProvider, usePortalContainer } from "../../utils/portal";
import { hasAccentColorOverride, normalizeAccentInput, resolveVisualThemeSnapshot } from "./themeColors";
import { applyExplicitThemeProps, applyThemePreset, clearActiveThemePreset, createThemeConfigFromProps, DEFAULT_CONFIG, getThemePreset, isBrowser, isBuiltInThemeMode, isThemeBaseMode, mergeThemeConfigs, patchThemeConfig, resolvedThemeConfigToDataAttributes, resolvedThemeConfigToStyle, resolveThemeConfig } from "./themeConfig";
import { ResolvedThemeMode, ThemeConfig, ThemeMode, ThemeProviderConfig, ThemeValue } from "./themeConfigTypes";
import { applyProviderThemeToRoot, applyTheme, createRootThemeMutationState, restoreRootThemeMutationState, RootThemeMutationState } from "./themeDom";
import {
  ComponentOverridesProvider,
  useVisualThemeSnapshot,
  VisualThemeProvider
} from "./themeRuntime";
import { loadPersisted, persist } from "./themeStorage";
import type {
  ThemeBaseMode
} from "./themeTypes";
export { componentTokensToStyle, DEFAULT_THEME_COLORS, deriveThemeColors, normalizeAccentInput, resolveThemeColors, resolveVisualThemeSnapshot, themeColorsToStyle, themeTokenToKebabCase, visualThemeToStyle } from "./themeColors";
export { FONT_STACKS, resolveThemeColorScheme, resolveThemeMode } from "./themeConfig";
export type { BuiltInThemeMode, DensityMode, FontConfig, FontKey, ResolvedThemeMode, ThemeConfig, ThemeMode, ThemePreset, ThemePresets, ThemeProviderConfig, ThemeValue } from "./themeConfigTypes";
export { applyTheme } from "./themeDom";

/* --------------------------- Built-in presets --------------------------- */

export { ACCENT_PRESETS, ACCENT_PRESETS_DARK } from "./presets";
/** 浏览器使用布局副作用，服务端回退为普通副作用以避免 SSR 警告。 */
const useIsomorphicLayoutEffect = isBrowser ? React.useLayoutEffect : React.useEffect;

/* ----------------------------- Context ---------------------------------- */

const ThemeCtx = React.createContext<ThemeValue | null>(null);
/** ThemeProvider 内部继承原始主题语义，避免把派生色误当成子级显式配置。 */
const ThemeInheritanceCtx = React.createContext<ThemeConfig | undefined>(undefined);

/** Read/write access to the nearest `<ThemeProvider>`. */
export function useTheme(): ThemeValue {
  const ctx = React.useContext(ThemeCtx);
  if (!ctx) {
    throw new Error(
      "useTheme() must be used inside <ThemeProvider>. Wrap your app (or a subtree) with <ThemeProvider>."
    );
  }
  return ctx;
}

/** Read theme value without throwing — returns `null` outside of a provider. */
export function useThemeOptional(): ThemeValue | null {
  return React.useContext(ThemeCtx);
}

/* --------------------------- ThemeProvider ------------------------------ */

export interface ThemeProviderProps extends ThemeProviderConfig {
  children?: React.ReactNode;
  /** 是否启用当前 Provider；关闭时保持 Context 拓扑但完整继承外层主题。 */
  enabled?: boolean;
  /**
   * Where to apply the theme.
   * - `"root"` (default): on `<html>` — affects the whole document.
   * - `"scope"`: on a local wrapper element — scoped to descendants.
   */
  target?: "root" | "scope";
  /** Tag for scope mode. Default `"div"`. */
  as?: keyof JSX.IntrinsicElements;
  /** scope 模式直接把主题应用到唯一子元素，避免增加额外 DOM 包装。 */
  asChild?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** 使用带版本号的结构持久化主题，并同步同源窗口。 */
  storageKey?: string;
  /** Called whenever the resolved theme value changes. */
  onChange?: (value: ThemeValue) => void;
}

/** 可由 ThemeProvider 合并属性的主题作用域子元素属性。 */
interface ThemeScopeChildProps {
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HTMLElement>;
}

/** 带可合并 ref 的主题作用域唯一子元素。 */
type ThemeScopeChildElement = React.ReactElement<ThemeScopeChildProps> & {
  ref?: React.Ref<HTMLElement>;
};

/** 合并 ThemeProvider 内部 ref 与唯一子元素已有 ref。 */
function mergeThemeScopeRefs(
  internalRef: React.MutableRefObject<HTMLElement | null>,
  childRef: React.Ref<HTMLElement> | undefined
): React.RefCallback<HTMLElement> {
  return (node) => {
    internalRef.current = node;
    if (typeof childRef === "function") childRef(node);
    else if (childRef) {
      (childRef as React.MutableRefObject<HTMLElement | null>).current = node;
    }
  };
}

/**
 * `<ThemeProvider>` — manage theme state and apply CSS variables.
 *
 * @example
 * ```tsx
 * <ThemeProvider mode="system" accent="violet" storageKey="app:theme">
 *   <App />
 * </ThemeProvider>
 * ```
 *
 * @example Custom accent
 * ```tsx
 * <ThemeProvider accent={{ accent: "oklch(70% 0.2 180)" }} />
 * // or just
 * <ThemeProvider accent="oklch(70% 0.2 180)" />
 * ```
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = (props) => {
  const {
    children,
    enabled = true,
    target = "root",
    as: Tag = "div",
    asChild = false,
    className,
    style,
    storageKey,
    onChange,
    ...configProps
  } = props;
  const inheritedConfig = React.useContext(ThemeInheritanceCtx);
  const inheritedThemeValue = React.useContext(ThemeCtx);
  const inheritedVisualSnapshot = useVisualThemeSnapshot();
  const inheritedPortalContainer = usePortalContainer();
  const hasInheritedTheme = inheritedConfig !== undefined;

  // Build the initial config: defaults ← props ← custom preset ← persisted (if any)
  const initialConfig = React.useMemo<ThemeConfig>(() => {
    const fromProps = createThemeConfigFromProps(configProps, !hasInheritedTheme);
    const persisted = loadPersisted(storageKey);
    const withExplicitProps = fromProps;
    if (!persisted) return withExplicitProps;

    let persistedForMerge = persisted;
    if (configProps.themes !== undefined) {
      const { themes: _persistedThemes, ...rest } = persisted;
      persistedForMerge = rest;
    }

    const persistedMode = persistedForMerge.mode ?? withExplicitProps.mode;
    const presetBase =
      persistedMode === undefined
        ? withExplicitProps
        : applyThemePreset(
          { ...withExplicitProps, mode: persistedMode },
          persistedMode
        );
    const withPersisted: ThemeConfig = {
      ...presetBase,
      ...persistedForMerge,
      ...(configProps.themes !== undefined ? { themes: configProps.themes } : null),
    };
    const withControlledThemePreset =
      configProps.themes !== undefined &&
        persistedMode !== undefined &&
        !isBuiltInThemeMode(persistedMode)
        ? applyThemePreset(withPersisted, persistedMode)
        : withPersisted;
    return applyExplicitThemeProps(withControlledThemePreset, configProps);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [config, setConfig] = React.useState<ThemeConfig>(initialConfig);
  const previousPropsRef = React.useRef<ThemeConfig>({
    mode: configProps.mode,
    colorScheme: configProps.colorScheme,
    baseColor: configProps.baseColor,
    accent: configProps.accent,
    density: configProps.density,
    intensity: configProps.intensity,
    radius: configProps.radius,
    font: configProps.font,
    colors: configProps.colors,
    tokens: configProps.tokens,
    components: configProps.components,
    themes: configProps.themes,
  });

  // Sync external prop changes into state — so callers can drive the provider
  // "controlled-style" (e.g. <ThemeProvider accent={reactState} />).
  // `setMode`/`setAccent`/etc. still work; they just get overridden if the
  // parent later changes the prop.
  React.useEffect(() => {
    const previous = previousPropsRef.current;
    const changedProps: Partial<ThemeConfig> = {};
    const assignIfChanged = <K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K] | undefined) => {
      if (value !== previous[key]) changedProps[key] = value;
    };

    assignIfChanged("mode", configProps.mode);
    assignIfChanged("colorScheme", configProps.colorScheme);
    assignIfChanged("baseColor", configProps.baseColor);
    assignIfChanged("accent", configProps.accent);
    assignIfChanged("density", configProps.density);
    assignIfChanged("intensity", configProps.intensity);
    assignIfChanged("radius", configProps.radius);
    assignIfChanged("font", configProps.font);
    assignIfChanged("colors", configProps.colors);
    assignIfChanged("tokens", configProps.tokens);
    assignIfChanged("components", configProps.components);
    assignIfChanged("themes", configProps.themes);

    previousPropsRef.current = {
      mode: configProps.mode,
      colorScheme: configProps.colorScheme,
      baseColor: configProps.baseColor,
      accent: configProps.accent,
      density: configProps.density,
      intensity: configProps.intensity,
      radius: configProps.radius,
      font: configProps.font,
      colors: configProps.colors,
      tokens: configProps.tokens,
      components: configProps.components,
      themes: configProps.themes,
    };

    if (Object.keys(changedProps).length === 0) return;

    setConfig((c) => {
      const currentBase = Object.prototype.hasOwnProperty.call(changedProps, "themes")
        ? clearActiveThemePreset(c)
        : c;
      const base: ThemeConfig = {
        ...currentBase,
        ...(Object.prototype.hasOwnProperty.call(changedProps, "themes")
          ? { themes: configProps.themes ?? DEFAULT_CONFIG.themes }
          : null),
      };
      const fallbackMode = hasInheritedTheme ? undefined : DEFAULT_CONFIG.mode;
      const mode =
        Object.prototype.hasOwnProperty.call(changedProps, "mode")
          ? (configProps.mode ?? fallbackMode)
          : (c.mode ?? fallbackMode);
      const shouldApplyPreset =
        mode !== undefined &&
        (
          Object.prototype.hasOwnProperty.call(changedProps, "mode") ||
          (Object.prototype.hasOwnProperty.call(changedProps, "themes") &&
            !isBuiltInThemeMode(mode))
        );
      const shouldUseProp = <K extends keyof ThemeConfig>(key: K) =>
        Object.prototype.hasOwnProperty.call(changedProps, key) || configProps[key] !== undefined;
      const nextFromMode = shouldApplyPreset
        ? applyThemePreset(base, mode as ThemeMode)
        : base;
      const next: ThemeConfig = {
        ...nextFromMode,
        mode,
        ...(shouldUseProp("colorScheme")
          ? { colorScheme: configProps.colorScheme }
          : null),
        ...(shouldUseProp("baseColor") ? { baseColor: configProps.baseColor } : null),
        ...(shouldUseProp("accent") ? { accent: configProps.accent } : null),
        ...(shouldUseProp("density") ? { density: configProps.density } : null),
        ...(shouldUseProp("intensity")
          ? { intensity: configProps.intensity }
          : null),
        ...(shouldUseProp("radius") ? { radius: configProps.radius } : null),
        ...(shouldUseProp("font") ? { font: configProps.font } : null),
        ...(shouldUseProp("colors") ? { colors: configProps.colors } : null),
        ...(shouldUseProp("tokens") ? { tokens: configProps.tokens } : null),
        ...(shouldUseProp("components") ? { components: configProps.components } : null),
      };
      if (
        next.mode === c.mode &&
        next.colorScheme === c.colorScheme &&
        next.baseColor === c.baseColor &&
        next.accent === c.accent &&
        next.density === c.density &&
        next.intensity === c.intensity &&
        next.radius === c.radius &&
        next.font === c.font &&
        next.colors === c.colors &&
        next.tokens === c.tokens &&
        next.components === c.components &&
        next.themes === c.themes
      ) {
        return c;
      }
      return next;
    });
  }, [
    configProps.mode,
    configProps.colorScheme,
    configProps.baseColor,
    configProps.accent,
    configProps.density,
    configProps.intensity,
    configProps.radius,
    configProps.font,
    configProps.colors,
    configProps.tokens,
    configProps.components,
    configProps.themes,
    hasInheritedTheme,
  ]);

  // 同源的其他窗口更新主题时，同步当前非受控状态。
  React.useEffect(() => {
    if (!storageKey || !isBrowser) return;

    /** 合并跨窗口主题数据，并保留调用方显式控制的字段。 */
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey && event.key !== null) return;
      if (event.newValue === null) {
        setConfig(createThemeConfigFromProps(configProps, !hasInheritedTheme));
        return;
      }

      const persisted = loadPersisted(storageKey);
      if (!persisted) return;
      setConfig((current) => {
        const persistedForMerge = { ...persisted };
        if (configProps.themes !== undefined) delete persistedForMerge.themes;
        const mode =
          configProps.mode ??
          persistedForMerge.mode ??
          current.mode ??
          (hasInheritedTheme ? undefined : DEFAULT_CONFIG.mode);
        const persistedConfig = {
          ...current,
          ...persistedForMerge,
          ...(configProps.themes !== undefined ? { themes: configProps.themes } : null),
        };
        const merged =
          mode === undefined
            ? persistedConfig
            : applyThemePreset(persistedConfig, mode);
        return applyExplicitThemeProps({
          ...merged,
          ...(mode !== undefined ? { mode } : null),
        }, configProps);
      });
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [
    configProps.mode,
    configProps.colorScheme,
    configProps.baseColor,
    configProps.accent,
    configProps.density,
    configProps.intensity,
    configProps.radius,
    configProps.font,
    configProps.colors,
    configProps.tokens,
    configProps.components,
    configProps.themes,
    hasInheritedTheme,
    storageKey,
  ]);

  // Listen for system preference changes when mode === "system".
  const [systemDark, setSystemDark] = React.useState<boolean>(() =>
    isBrowser && window.matchMedia("(prefers-color-scheme: dark)").matches
  );
  React.useEffect(() => {
    if (!isBrowser) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mql.addEventListener?.("change", handler);
    return () => mql.removeEventListener?.("change", handler);
  }, []);

  const effectiveConfig = React.useMemo(
    () => resolveThemeConfig(mergeThemeConfigs(inheritedConfig, config)),
    [config, inheritedConfig]
  );
  const activeTheme = React.useMemo(
    () => getThemePreset(effectiveConfig.themes, effectiveConfig.mode) ?? null,
    [effectiveConfig.mode, effectiveConfig.themes]
  );
  const colorScheme: ThemeBaseMode =
    effectiveConfig.mode === "system"
      ? (systemDark ? "dark" : "light")
      : isThemeBaseMode(effectiveConfig.mode)
        ? effectiveConfig.mode
        : effectiveConfig.colorScheme ?? activeTheme?.base ?? DEFAULT_CONFIG.colorScheme;
  const resolvedMode: ResolvedThemeMode =
    effectiveConfig.mode === "system" ? colorScheme : (effectiveConfig.mode as ResolvedThemeMode);

  const visualSnapshot = React.useMemo(
    () =>
      resolveVisualThemeSnapshot({
        baseColor: effectiveConfig.baseColor,
        colorScheme,
        accent: effectiveConfig.accentExplicit ? effectiveConfig.accent : undefined,
        intensity: effectiveConfig.intensity,
        colors: effectiveConfig.colors,
        tokens: effectiveConfig.tokens,
      }),
    [
      effectiveConfig.baseColor,
      effectiveConfig.accent,
      effectiveConfig.accentExplicit,
      effectiveConfig.intensity,
      effectiveConfig.colors,
      effectiveConfig.tokens,
      colorScheme,
    ]
  );

  const { key: accentKey, palette: accentPalette } = React.useMemo(() => {
    if (
      (effectiveConfig.baseColor && !effectiveConfig.accentExplicit) ||
      hasAccentColorOverride(effectiveConfig)
    ) {
      return {
        key: "custom" as const,
        palette: {
          accent: visualSnapshot.colors.accent,
          ink: visualSnapshot.colors.accentInk,
          soft: visualSnapshot.colors.accentSoft,
          glow: visualSnapshot.colors.accentGlow,
        },
      };
    }
    return normalizeAccentInput(effectiveConfig.accent, colorScheme);
  }, [
    effectiveConfig.baseColor,
    effectiveConfig.accent,
    effectiveConfig.accentExplicit,
    colorScheme,
    visualSnapshot.colors,
  ]);

  const scopeRef = React.useRef<HTMLElement | null>(null);
  const scopeChild =
    target === "scope" && asChild
      ? (React.Children.only(children) as ThemeScopeChildElement)
      : null;
  const scopeChildRef = scopeChild?.ref;
  const mergedScopeRef = React.useMemo(
    () => mergeThemeScopeRefs(scopeRef, scopeChildRef),
    [scopeChildRef]
  );
  const [portalContainer, setPortalContainer] = React.useState<HTMLElement | null>(null);
  const rootThemeMutationRef = React.useRef<RootThemeMutationState | null>(null);

  // scope 模式的浮层仍挂到 body，但通过独立容器继承同一套主题变量。
  useIsomorphicLayoutEffect(() => {
    if (!isBrowser || !enabled || target !== "scope") {
      setPortalContainer(null);
      return;
    }

    const container = document.createElement("div");
    container.dataset.luminaPortalScope = "";
    container.style.display = "contents";
    document.body.appendChild(container);
    setPortalContainer(container);

    return () => {
      container.remove();
    };
  }, [enabled, target]);

  // 根主题层关闭、切换目标或卸载时恢复接管前的 document 根节点状态。
  useIsomorphicLayoutEffect(() => {
    if (!isBrowser || !enabled || target !== "root") return;
    const state = createRootThemeMutationState(document.documentElement);
    rootThemeMutationRef.current = state;
    return () => {
      if (rootThemeMutationRef.current !== state) return;
      restoreRootThemeMutationState(state);
      rootThemeMutationRef.current = null;
    };
  }, [enabled, target]);

  // Apply theme whenever config/resolvedMode changes.
  useIsomorphicLayoutEffect(() => {
    if (!isBrowser || !enabled) return;
    const targets = (
      target === "root"
        ? [document.documentElement]
        : [portalContainer]
    ).filter((element): element is HTMLElement => element != null);
    if (targets.length === 0) return;
    for (const el of targets) {
      const resolvedConfig = {
        ...effectiveConfig,
        accent: effectiveConfig.accentExplicit ? effectiveConfig.accent : undefined,
        colorScheme,
      };
      if (target === "root" && rootThemeMutationRef.current?.target === el) {
        applyProviderThemeToRoot(
          rootThemeMutationRef.current,
          resolvedConfig,
          resolvedThemeConfigToStyle(effectiveConfig, visualSnapshot)
        );
      } else {
        applyTheme(el, resolvedConfig);
      }
    }
    persist(storageKey, config);
  }, [
    colorScheme,
    config,
    effectiveConfig,
    enabled,
    portalContainer,
    storageKey,
    target,
  ]);

  const value: ThemeValue = React.useMemo(() => {
    const patch = (p: Partial<ThemeProviderConfig>) => setConfig((c) => patchThemeConfig(c, p));
    return {
      mode: effectiveConfig.mode,
      resolvedMode,
      colorScheme,
      baseColor: effectiveConfig.baseColor,
      accent: accentKey,
      accentPalette,
      density: effectiveConfig.density,
      intensity: effectiveConfig.intensity,
      radius: effectiveConfig.radius,
      font: effectiveConfig.font,
      colors: effectiveConfig.colors,
      tokens: effectiveConfig.tokens,
      themes: effectiveConfig.themes,
      components: effectiveConfig.components,
      activeTheme,
      setMode: (m) => patch({ mode: m }),
      toggleMode: () =>
        setConfig((currentConfig) => {
          const currentMode = currentConfig.mode ?? effectiveConfig.mode;
          return patchThemeConfig(currentConfig, {
            mode: (currentMode === "dark" ? "light" : "dark") as ThemeMode,
          });
        }),
      setBaseColor: (baseColor) => patch({ baseColor }),
      setAccent: (a) => patch({ accent: a }),
      setDensity: (d) => patch({ density: d }),
      setIntensity: (n) => patch({ intensity: n }),
      setRadius: (n) => patch({ radius: n }),
      setFont: (f) => patch({ font: f }),
      setColors: (colors) => patch({ colors }),
      setTokens: (t) => patch({ tokens: t }),
      setThemes: (t) => patch({ themes: t }),
      setComponents: (components) => patch({ components }),
      update: patch,
      reset: () => setConfig(initialConfig),
    };
  }, [effectiveConfig, resolvedMode, colorScheme, accentKey, accentPalette, activeTheme, initialConfig]);

  /** 向嵌套 Provider 传递可继承配置；隐式强调色保持未指定状态以便按子级模式重新派生。 */
  const inheritanceConfig = React.useMemo<ThemeConfig>(() => ({
    mode: effectiveConfig.mode,
    colorScheme,
    baseColor: effectiveConfig.baseColor,
    ...(effectiveConfig.accentExplicit ? { accent: effectiveConfig.accent } : null),
    density: effectiveConfig.density,
    intensity: effectiveConfig.intensity,
    radius: effectiveConfig.radius,
    font: effectiveConfig.font,
    colors: effectiveConfig.colors,
    tokens: effectiveConfig.tokens,
    components: effectiveConfig.components,
    themes: effectiveConfig.themes,
  }), [effectiveConfig, colorScheme]);

  // onChange callback.
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  React.useEffect(() => {
    if (!enabled) return;
    onChangeRef.current?.(value);
  }, [enabled, value]);

  const activePortalContainer = enabled
    ? (target === "scope" ? portalContainer : null)
    : inheritedPortalContainer;
  const activeVisualSnapshot = enabled ? visualSnapshot : inheritedVisualSnapshot;
  const activeComponentOverrides = enabled ? effectiveConfig.components : undefined;
  const activeInheritanceConfig = enabled ? inheritanceConfig : inheritedConfig;
  const activeThemeValue = enabled ? value : inheritedThemeValue;

  if (target === "scope") {
    const Component = Tag as React.ElementType;
    const scopeThemeStyle = enabled
      ? {
        color: "var(--fg)",
        fontFamily: "var(--font-sans)",
        ...resolvedThemeConfigToStyle(effectiveConfig, visualSnapshot),
      }
      : {};
    const scopeDataAttributes = enabled
      ? resolvedThemeConfigToDataAttributes(effectiveConfig, colorScheme)
      : {};
    const scopeNode = asChild && scopeChild
      ? React.cloneElement(scopeChild, {
        ...scopeDataAttributes,
        ref: mergedScopeRef,
        className: [className, scopeChild.props.className]
          .filter(Boolean)
          .join(" ") || undefined,
        style: {
          ...scopeThemeStyle,
          ...style,
          ...scopeChild.props.style,
        },
      })
      : (
        <Component
          ref={scopeRef as React.Ref<never>}
          className={className}
          {...scopeDataAttributes}
          style={{
            ...scopeThemeStyle,
            ...style,
          }}
        >
          {children}
        </Component>
      );
    return (
      <PortalScopeProvider container={activePortalContainer}>
        <VisualThemeProvider value={activeVisualSnapshot}>
          <ComponentOverridesProvider value={activeComponentOverrides}>
            <ThemeInheritanceCtx.Provider value={activeInheritanceConfig}>
              <ThemeCtx.Provider value={activeThemeValue}>
                {scopeNode}
              </ThemeCtx.Provider>
            </ThemeInheritanceCtx.Provider>
          </ComponentOverridesProvider>
        </VisualThemeProvider>
      </PortalScopeProvider>
    );
  }

  return (
    <PortalScopeProvider container={activePortalContainer}>
      <VisualThemeProvider value={activeVisualSnapshot}>
        <ComponentOverridesProvider value={activeComponentOverrides}>
          <ThemeInheritanceCtx.Provider value={activeInheritanceConfig}>
            <ThemeCtx.Provider value={activeThemeValue}>{children}</ThemeCtx.Provider>
          </ThemeInheritanceCtx.Provider>
        </ComponentOverridesProvider>
      </VisualThemeProvider>
    </PortalScopeProvider>
  );
};