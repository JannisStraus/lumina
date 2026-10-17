import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./ThemePanel.css";
import * as React from "react";
import { Button as ButtonBase } from "../Button";
import { ColorPicker as ColorPickerBase } from "../ColorPicker";
import { Icon } from "../Icon";
import { Input as InputBase } from "../Input";
import { RadioGroup as RadioGroupBase } from "../Radio";
import { Slider as SliderBase } from "../Slider";
import { Switch as SwitchBase } from "../Switch";
import {
  withComponentTheme,
  withInternalComponentThemePart
} from "../Theme/ComponentTheme";
import type { ComponentThemeOverrides } from "../Theme/componentThemeTypes";
import {
  ACCENT_PRESETS,
  useTheme,
  type DensityMode,
  type FontKey,
  type ThemeConfig,
  type ThemePreset
} from "../Theme/Theme";
import { mergeComponentThemeOverrides } from "../Theme/themeRuntime";
import type {
  AccentKey,
  AccentPalette,
  ThemeBaseMode,
} from "../Theme/themeTypes";
import { renderAdvancedEditor } from "./ThemeAdvancedEditor";
import { accentFromPreset, AccentPaletteKey, AdvancedFontMode, createAccentPalette, createDraftAccentPalette, createDraftSurfaceTokens, createSaveAsLabel, createThemeKey, cssColorToHex, DEFAULT_MODE_OPTIONS, DEFAULT_SECTIONS, DEFAULT_SURFACE_BY_BASE, defaultBaseTokens, DENSITY_OPTIONS, DRAFT_THEME_MODE, fallbackPresetLabel, FONT_OPTIONS, fontToStack, formatScaleToken, mergeBaseTokens, nodeToText, parseScaleToken, readCssVar, readCurrentAccentPalette, readCurrentThemeTokens, ShadowTokenKey, THEME_CREATE_MODE_OPTIONS, THEME_PANEL_DEFAULT_PRESET_OPTIONS, THEME_PANEL_DEFAULT_THEME_PRESETS, THEME_PANEL_RANGES, ThemeCreateMode, ThemePanelCreatedThemeMeta, ThemePanelPresetOption, ThemePanelProps, ThemeTokenKey, toFontKey } from "./themePanelModel";
import { ThemeSpacingEditor } from "./ThemeSpacingEditor";
export { THEME_PANEL_DEFAULT_PRESET_OPTIONS, THEME_PANEL_DEFAULT_THEME_PRESETS } from "./themePanelModel";
export type { ThemePanelCreatedThemeMeta, ThemePanelCreateThemePayload, ThemePanelDeleteThemePayload, ThemePanelModeOption, ThemePanelPresetOption, ThemePanelProps, ThemePanelSection, ThemePanelUpdateThemePayload } from "./themePanelModel";

// ThemePanel 是封闭复合控件，这些别名只标记它自己渲染的公共子控件。
const Button = withInternalComponentThemePart(ButtonBase, "Button");
const ColorPicker = withInternalComponentThemePart(ColorPickerBase, "ColorPicker");
const Input = withInternalComponentThemePart(InputBase, "Input");
const RadioGroup = withInternalComponentThemePart(RadioGroupBase, ["RadioGroup", "Radio"]);
const Slider = withInternalComponentThemePart(SliderBase, "Slider");
const Switch = withInternalComponentThemePart(SwitchBase, "Switch");

/**
 * `ThemePanel` — ready-made controls for quickly editing and saving the nearest Lumina theme.
 *
 * @example
 * ```tsx
 * <ThemeProvider>
 *   <ThemePanel />
 *   <App />
 * </ThemeProvider>
 * ```
 */
const ThemePanelBase = React.forwardRef<HTMLDivElement, ThemePanelProps>(
  (
    {
      title = "主题",
      description = "快速调整当前 Lumina 主题",
      sections = DEFAULT_SECTIONS,
      modeOptions = DEFAULT_MODE_OPTIONS,
      presetOptions,
      defaultCustomAccent = "#845ef7",
      allowCreateTheme = true,
      defaultCreateThemeName = "我的主题",
      createThemeKeyPrefix = "user",
      onCreateTheme,
      allowDeleteTheme = true,
      onDeleteTheme,
      allowUpdateTheme = true,
      onUpdateTheme,
      showReset = true,
      compact,
      className = "",
      ...rest
    },
    ref
  ) => {
    const theme = useTheme();
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const previewSnapshotRef = React.useRef<ThemeConfig | null>(null);
    const updateThemeRef = React.useRef(theme.update);
    updateThemeRef.current = theme.update;
    const [customAccent, setCustomAccent] = React.useState(defaultCustomAccent);
    const [createdThemeMeta, setCreatedThemeMeta] = React.useState<Record<string, ThemePanelCreatedThemeMeta>>({});
    const [advancedOpen, setAdvancedOpen] = React.useState(false);
    const [saveAsName, setSaveAsName] = React.useState("");
    const [saveAsDescription, setSaveAsDescription] = React.useState("");
    const [isCreatingTheme, setIsCreatingTheme] = React.useState(false);
    const [previewDraft, setPreviewDraft] = React.useState(true);
    const [draftName, setDraftName] = React.useState(defaultCreateThemeName);
    const [draftBase, setDraftBase] = React.useState<ThemeBaseMode>("light");
    const [draftSurface, setDraftSurface] = React.useState(DEFAULT_SURFACE_BY_BASE.light);
    const [draftAccent, setDraftAccent] = React.useState(defaultCustomAccent);
    const [draftTokens, setDraftTokens] = React.useState<NonNullable<ThemePreset["tokens"]>>(() =>
      defaultBaseTokens("light")
    );
    const [draftSourceSurface, setDraftSourceSurface] = React.useState(DEFAULT_SURFACE_BY_BASE.light);
    const [draftSourceTokens, setDraftSourceTokens] = React.useState<NonNullable<ThemePreset["tokens"]>>(() =>
      defaultBaseTokens("light")
    );
    const [draftAccentPalette, setDraftAccentPalette] = React.useState<AccentPalette>(() =>
      createAccentPalette(defaultCustomAccent, "light")
    );
    const [draftSourceAccent, setDraftSourceAccent] = React.useState(defaultCustomAccent);
    const [draftSourceAccentPalette, setDraftSourceAccentPalette] = React.useState<AccentPalette>(() =>
      createAccentPalette(defaultCustomAccent, "light")
    );
    const [draftDensity, setDraftDensity] = React.useState<DensityMode>("comfortable");
    const [draftIntensity, setDraftIntensity] = React.useState(5);
    const [draftRadius, setDraftRadius] = React.useState(20);
    const [draftFont, setDraftFont] = React.useState<NonNullable<ThemeConfig["font"]>>("sf");
    const [draftComponents, setDraftComponents] = React.useState<ComponentThemeOverrides>({});
    const [createMode, setCreateMode] = React.useState<ThemeCreateMode>("simple");
    const [advancedFontMode, setAdvancedFontMode] = React.useState<AdvancedFontMode>("preset");
    const [liveAdvancedFontMode, setLiveAdvancedFontMode] = React.useState<AdvancedFontMode>("preset");
    const [draftBasePresets, setDraftBasePresets] = React.useState<Record<ThemeBaseMode, ThemePreset>>(() => ({
      light: THEME_PANEL_DEFAULT_THEME_PRESETS.light,
      dark: THEME_PANEL_DEFAULT_THEME_PRESETS.dark,
    }));
    const modeValue = String(theme.mode);
    const protectedPresetKeys = React.useMemo(
      () => new Set(["system", ...THEME_PANEL_DEFAULT_PRESET_OPTIONS.map((option) => String(option.key))]),
      []
    );

    React.useEffect(() => {
      setLiveAdvancedFontMode(toFontKey(theme.font) === theme.font ? "preset" : "custom");
    }, [theme.font]);

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    const draftPreset = React.useMemo<ThemePreset>(
      () => ({
        base: draftBase,
        accent: draftAccentPalette,
        density: draftDensity,
        intensity: draftIntensity,
        radius: draftRadius,
        font: draftFont,
        tokens: draftTokens,
        components: draftComponents,
      }),
      [
        draftAccentPalette,
        draftBase,
        draftDensity,
        draftFont,
        draftIntensity,
        draftRadius,
        draftTokens,
        draftComponents,
      ]
    );

    const resolvedPresetOptions = React.useMemo<ThemePanelPresetOption[]>(() => {
      if (presetOptions) return presetOptions;
      const defaultKeys = new Set(THEME_PANEL_DEFAULT_PRESET_OPTIONS.map((option) => String(option.key)));
      const builtIns = THEME_PANEL_DEFAULT_PRESET_OPTIONS.map((option) => {
        const key = String(option.key);
        return {
          ...option,
          preset: theme.themes[key] ?? option.preset,
        };
      });
      const customOptions = Object.entries(theme.themes)
        .filter(([key]) => !defaultKeys.has(key))
        .map(([key, preset]) => ({
          key,
          label: createdThemeMeta[key]?.label ?? preset.label ?? fallbackPresetLabel(key),
          description:
            createdThemeMeta[key]?.description ?? preset.description ?? (preset.base === "dark" ? "深色" : "浅色"),
          preset,
        }));
      return [...builtIns, ...customOptions];
    }, [createdThemeMeta, presetOptions, theme.themes]);

    const activePresetOption = React.useMemo(
      () => resolvedPresetOptions.find((option) => String(option.key) === modeValue),
      [modeValue, resolvedPresetOptions]
    );

    const liveAdvancedTokens = React.useMemo(
      () => mergeBaseTokens(theme.colorScheme, theme.tokens),
      [theme.colorScheme, theme.tokens]
    );

    const isCurrentSavedTheme =
      !protectedPresetKeys.has(modeValue) && Object.prototype.hasOwnProperty.call(theme.themes, modeValue);
    const canUpdateCurrentTheme =
      allowUpdateTheme && isCurrentSavedTheme;
    const canSaveCurrentThemeAsNew = allowCreateTheme;

    React.useEffect(() => {
      if (!isCreatingTheme || !previewDraft) return;
      updateThemeRef.current({
        mode: DRAFT_THEME_MODE,
        colorScheme: draftPreset.base,
        baseColor: draftPreset.baseColor,
        accent: draftPreset.accent,
        density: draftPreset.density,
        intensity: draftPreset.intensity,
        radius: draftPreset.radius,
        font: draftPreset.font,
        colors: draftPreset.colors ?? {},
        tokens: draftPreset.tokens,
        components: draftPreset.components ?? {},
      });
    }, [draftPreset, isCreatingTheme, previewDraft]);

    const clearCreateState = () => {
      previewSnapshotRef.current = null;
      setIsCreatingTheme(false);
      setPreviewDraft(true);
    };

    const restorePreviewSnapshot = () => {
      const snapshot = previewSnapshotRef.current;
      if (!snapshot) return;
      updateThemeRef.current({
        ...snapshot,
        mode: snapshot.mode === DRAFT_THEME_MODE ? snapshot.colorScheme ?? "light" : snapshot.mode,
      });
    };

    React.useEffect(() => {
      return () => {
        restorePreviewSnapshot();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const applyMode = (mode: string) => {
      clearCreateState();
      if (mode === "light" || mode === "dark" || mode === "system") {
        theme.update({
          mode,
          colorScheme: mode === "system" ? theme.colorScheme : mode,
          baseColor: undefined,
          colors: {},
          tokens: {},
          components: {},
        });
        return;
      }
      theme.setMode(mode);
    };

    const applyPreset = (option: ThemePanelPresetOption) => {
      clearCreateState();
      const key = String(option.key);
      const preset = option.preset ?? theme.themes[key];
      if (!preset) {
        theme.setMode(option.key);
        return;
      }
      const isBuiltInMode = key === "light" || key === "dark" || key === "system";
      const fallbackAccent = theme.accent === "custom" ? theme.accentPalette : theme.accent;
      theme.update({
        ...(!isBuiltInMode ? { themes: { ...theme.themes, [key]: preset } } : null),
        mode: option.key,
        colorScheme: preset.base ?? theme.colorScheme,
        baseColor: preset.baseColor,
        accent: preset.accent ?? fallbackAccent,
        density: preset.density ?? theme.density,
        intensity: preset.intensity ?? theme.intensity,
        radius: preset.radius ?? theme.radius,
        font: preset.font ?? theme.font,
        colors: { ...(preset.colors ?? {}) },
        tokens: preset.tokens ?? {},
        components: mergeComponentThemeOverrides(undefined, preset.components),
      });
    };

    const deletePreset = (option: ThemePanelPresetOption) => {
      clearCreateState();
      const key = String(option.key);
      if (protectedPresetKeys.has(key) || !(key in theme.themes)) return;

      const preset = option.preset ?? theme.themes[key];
      const { [key]: _removed, ...nextThemes } = theme.themes;
      const active = modeValue === key;
      const nextBase = theme.colorScheme === "dark" ? "dark" : "light";
      const fallbackPreset = THEME_PANEL_DEFAULT_THEME_PRESETS[nextBase];
      const nextConfig: Partial<ThemeConfig> = active
        ? {
          mode: nextBase,
          colorScheme: fallbackPreset.base,
          baseColor: fallbackPreset.baseColor,
          accent: fallbackPreset.accent,
          density: fallbackPreset.density,
          intensity: fallbackPreset.intensity,
          radius: fallbackPreset.radius,
          font: fallbackPreset.font,
          colors: { ...(fallbackPreset.colors ?? {}) },
          tokens: fallbackPreset.tokens,
          components: mergeComponentThemeOverrides(undefined, fallbackPreset.components),
        }
        : {};

      theme.update({
        ...nextConfig,
        themes: nextThemes,
      });
      setCreatedThemeMeta((current) => {
        if (!(key in current)) return current;
        const { [key]: _meta, ...next } = current;
        return next;
      });
      onDeleteTheme?.({
        key,
        label: nodeToText(option.label, preset?.label ?? fallbackPresetLabel(key)),
        description: nodeToText(
          option.description,
          preset?.description ?? (preset?.base === "dark" ? "深色" : "浅色")
        ),
        preset,
      });
    };

    const getActiveThemeMeta = (): ThemePanelCreatedThemeMeta => {
      const preset = theme.themes[modeValue] ?? theme.activeTheme ?? activePresetOption?.preset;
      const fallbackLabel = preset?.label ?? fallbackPresetLabel(modeValue);
      const fallbackDescription = preset?.description ?? (theme.colorScheme === "dark" ? "深色" : "浅色");
      return {
        key: modeValue,
        label: nodeToText(activePresetOption?.label, fallbackLabel),
        description: nodeToText(activePresetOption?.description, fallbackDescription),
      };
    };

    const getAdvancedThemeName = () => {
      const label = getActiveThemeMeta().label;
      return isCurrentSavedTheme ? label || defaultCreateThemeName : createSaveAsLabel(label, defaultCreateThemeName);
    };

    const getAdvancedThemeDescription = () => {
      const description = getActiveThemeMeta().description;
      if (isCurrentSavedTheme) return description;
      return theme.colorScheme === "dark" ? "另存暗" : "另存亮";
    };

    const suggestedSaveAsName = getAdvancedThemeName();
    const suggestedSaveAsDescription = getAdvancedThemeDescription();

    React.useEffect(() => {
      if (!advancedOpen) return;
      setSaveAsName(getAdvancedThemeName());
      setSaveAsDescription(getAdvancedThemeDescription());
    }, [
      activePresetOption,
      advancedOpen,
      defaultCreateThemeName,
      isCurrentSavedTheme,
      modeValue,
      theme.activeTheme,
      theme.colorScheme,
      theme.themes,
    ]);

    const createPresetFromCurrentTheme = (
      meta: ThemePanelCreatedThemeMeta,
      basePreset?: ThemePreset,
      tokens = theme.tokens
    ): ThemePreset => ({
      ...basePreset,
      label: meta.label,
      description: meta.description,
      base: theme.colorScheme,
      baseColor: theme.baseColor,
      accent: theme.accent === "custom" ? { ...theme.accentPalette } : theme.accent,
      density: theme.density,
      intensity: theme.intensity,
      radius: theme.radius,
      font: theme.font,
      colors: { ...theme.colors },
      tokens: { ...tokens },
      components: mergeComponentThemeOverrides(undefined, theme.components),
    });

    const updateLiveBase = (base: ThemeBaseMode) => {
      clearCreateState();
      if (theme.mode === "light" || theme.mode === "dark") {
        applyMode(base);
        return;
      }
      theme.update({ colorScheme: base });
    };

    const updateLiveToken = (key: ThemeTokenKey, value: string) => {
      clearCreateState();
      theme.setTokens({ ...theme.tokens, [key]: value });
    };

    const updateLiveAccentSlot = (key: AccentPaletteKey, value: string) => {
      clearCreateState();
      const nextPalette = { ...theme.accentPalette, [key]: value };
      theme.setAccent(nextPalette);
      if (key === "accent") setCustomAccent(cssColorToHex(value, customAccent));
    };

    const saveCurrentThemeUpdate = () => {
      if (!canUpdateCurrentTheme) return;
      const key = modeValue;
      const previousPreset = theme.themes[key];
      const currentMeta = getActiveThemeMeta();
      const meta = {
        ...currentMeta,
        label: saveAsName.trim() || currentMeta.label || defaultCreateThemeName || fallbackPresetLabel(key),
        description: saveAsDescription.trim(),
      };
      const preset = createPresetFromCurrentTheme(meta, previousPreset);
      const presetOption: ThemePanelPresetOption = { key, label: meta.label, description: meta.description, preset };
      const nextThemes = { ...theme.themes, [key]: preset };
      theme.update({
        themes: nextThemes,
        mode: key,
        colorScheme: preset.base,
        baseColor: preset.baseColor,
        accent: preset.accent,
        density: preset.density,
        intensity: preset.intensity,
        radius: preset.radius,
        font: preset.font,
        colors: preset.colors ?? {},
        tokens: preset.tokens,
        components: preset.components ?? {},
      });
      setCreatedThemeMeta((current) => ({ ...current, [key]: meta }));
      onUpdateTheme?.({ ...meta, preset, previousPreset, presetOption });
    };

    const saveCurrentThemeAsNew = () => {
      if (!canSaveCurrentThemeAsNew) return;
      clearCreateState();
      const sourceMeta = getActiveThemeMeta();
      const label =
        saveAsName.trim() ||
        (isCurrentSavedTheme ? sourceMeta.label || defaultCreateThemeName : createSaveAsLabel(sourceMeta.label, defaultCreateThemeName));
      const description = saveAsDescription.trim();
      const key = createThemeKey(label, theme.themes, createThemeKeyPrefix);
      const meta = { key, label, description };
      const preset = createPresetFromCurrentTheme(meta, undefined, liveAdvancedTokens);
      const presetOption: ThemePanelPresetOption = { key, label, description, preset };
      const nextThemes = { ...theme.themes, [String(key)]: preset };
      setCreatedThemeMeta((current) => ({ ...current, [String(key)]: meta }));
      theme.update({
        themes: nextThemes,
        mode: key,
        colorScheme: preset.base,
        baseColor: preset.baseColor,
        accent: preset.accent,
        density: preset.density,
        intensity: preset.intensity,
        radius: preset.radius,
        font: preset.font,
        colors: preset.colors ?? {},
        tokens: preset.tokens,
        components: preset.components ?? {},
      });
      onCreateTheme?.({ ...meta, preset, presetOption });
    };

    const beginCreateTheme = () => {
      const root = rootRef.current;
      const base = theme.colorScheme;
      const surface = cssColorToHex(
        readCssVar(root, "--bg", DEFAULT_SURFACE_BY_BASE[base]),
        DEFAULT_SURFACE_BY_BASE[base]
      );
      const accentPalette = readCurrentAccentPalette(root, theme.accentPalette);
      const accent = cssColorToHex(accentPalette.accent, defaultCustomAccent);
      const currentTokens = { ...theme.tokens, ...readCurrentThemeTokens(root, base) };
      const currentPreset: ThemePreset = {
        base,
        baseColor: theme.baseColor,
        accent: accentPalette,
        density: theme.density,
        intensity: theme.intensity,
        radius: theme.radius,
        font: theme.font,
        colors: { ...theme.colors },
        tokens: currentTokens,
        components: mergeComponentThemeOverrides(undefined, theme.components),
      };
      const basePresets: Record<ThemeBaseMode, ThemePreset> = {
        light: base === "light" ? currentPreset : THEME_PANEL_DEFAULT_THEME_PRESETS.light,
        dark: base === "dark" ? currentPreset : THEME_PANEL_DEFAULT_THEME_PRESETS.dark,
      };

      previewSnapshotRef.current = {
        mode: theme.mode,
        colorScheme: theme.colorScheme,
        baseColor: theme.baseColor,
        accent: theme.accent === "custom" ? theme.accentPalette : theme.accent,
        density: theme.density,
        intensity: theme.intensity,
        radius: theme.radius,
        font: theme.font,
        colors: theme.colors,
        tokens: theme.tokens,
        components: theme.components,
        themes: theme.themes,
      };
      setDraftBasePresets(basePresets);
      setDraftName(defaultCreateThemeName);
      setDraftBase(base);
      setDraftSurface(cssColorToHex(currentTokens.bg ?? surface, surface));
      setDraftTokens(currentTokens);
      setDraftSourceSurface(cssColorToHex(currentTokens.bg ?? surface, surface));
      setDraftSourceTokens(currentTokens);
      setDraftAccent(accent);
      setDraftAccentPalette(accentPalette);
      setDraftSourceAccent(accent);
      setDraftSourceAccentPalette(accentPalette);
      setDraftDensity(theme.density);
      setDraftIntensity(theme.intensity);
      setDraftRadius(theme.radius);
      setDraftFont(theme.font ?? "sf");
      setDraftComponents(mergeComponentThemeOverrides(undefined, theme.components));
      setAdvancedFontMode(toFontKey(theme.font) === theme.font ? "preset" : "custom");
      setCreateMode("simple");
      setCustomAccent(accent);
      setPreviewDraft(true);
      setAdvancedOpen(false);
      setIsCreatingTheme(true);
    };

    const cancelCreateTheme = () => {
      restorePreviewSnapshot();
      clearCreateState();
    };

    const toggleDraftPreview = (checked: boolean) => {
      setPreviewDraft(checked);
      if (!checked) restorePreviewSnapshot();
    };

    const updateDraftBase = (base: ThemeBaseMode) => {
      const preset = draftBasePresets[base] ?? THEME_PANEL_DEFAULT_THEME_PRESETS[base];
      const tokens = { ...(preset.tokens ?? defaultBaseTokens(base)) };
      const surface = cssColorToHex(tokens.bg ?? DEFAULT_SURFACE_BY_BASE[base], DEFAULT_SURFACE_BY_BASE[base]);
      setDraftBase(base);
      setDraftSurface(surface);
      setDraftTokens(tokens);
      setDraftSourceSurface(surface);
      setDraftSourceTokens(tokens);
      const nextAccent = cssColorToHex(draftAccent, defaultCustomAccent);
      const accentPalette = createAccentPalette(nextAccent, base);
      setDraftAccent(nextAccent);
      setDraftAccentPalette(accentPalette);
      setDraftSourceAccent(nextAccent);
      setDraftSourceAccentPalette(accentPalette);
    };

    const updateDraftSurface = (surface: string) => {
      setDraftSurface(surface);
      setDraftTokens(createDraftSurfaceTokens(surface, draftBase, draftSourceSurface, draftSourceTokens));
    };

    const updateDraftToken = (key: ThemeTokenKey, value: string) => {
      setDraftTokens((current) => ({ ...current, [key]: value }));
      if (key === "bg") setDraftSurface(cssColorToHex(value, draftSurface));
    };

    const updateDraftAccent = (accent: string) => {
      setDraftAccent(accent);
      setDraftAccentPalette(createDraftAccentPalette(accent, draftBase, draftSourceAccent, draftSourceAccentPalette));
      if (previewDraft) setCustomAccent(accent);
    };

    const updateDraftAccentSlot = (key: AccentPaletteKey, value: string) => {
      setDraftAccentPalette((current) => ({ ...current, [key]: value }));
      if (key === "accent") {
        const accent = cssColorToHex(value, draftAccent);
        setDraftAccent(accent);
        if (previewDraft) setCustomAccent(accent);
      }
    };

    const saveCustomTheme = () => {
      const label = draftName.trim() || defaultCreateThemeName || "自定义主题";
      const key = createThemeKey(label, theme.themes, createThemeKeyPrefix);
      const description = draftBase === "dark" ? "自建暗" : "自建亮";
      const preset: ThemePreset = { ...draftPreset, label, description };
      const presetOption: ThemePanelPresetOption = { key, label, description, preset };
      const nextThemes = { ...theme.themes, [String(key)]: preset };
      const meta = { key, label, description };
      setCreatedThemeMeta((current) => ({ ...current, [String(key)]: meta }));
      theme.update({
        themes: nextThemes,
        mode: key,
        colorScheme: preset.base,
        baseColor: preset.baseColor,
        accent: preset.accent,
        density: preset.density,
        intensity: preset.intensity,
        radius: preset.radius,
        font: preset.font,
        colors: preset.colors ?? {},
        tokens: preset.tokens,
        components: preset.components ?? {},
      });
      setCustomAccent(draftAccent);
      onCreateTheme?.({ ...meta, preset, presetOption });
      clearCreateState();
    };

    const resetTheme = () => {
      clearCreateState();
      theme.reset();
    };

    const rootClass = ["theme-panel", compact && "compact", className]
      .filter(Boolean)
      .join(" ");
    const shadowScale = parseScaleToken(
      theme.tokens["shadow-scale"] ?? readCssVar(rootRef.current, "--shadow-scale", "1"),
      1,
      THEME_PANEL_RANGES.shadowScale
    );
    const shadowFloatScale = parseScaleToken(
      theme.tokens["shadow-float-scale"] ?? readCssVar(rootRef.current, "--shadow-float-scale", "1"),
      1,
      THEME_PANEL_RANGES.shadowFloatScale
    );
    const updateThemeToken = (key: ShadowTokenKey, value: string) => {
      theme.setTokens({ ...theme.tokens, [key]: value });
    };


    return (
      <div ref={setRootRef} className={rootClass} {...rest}>
        {(title || description) && (
          <div className="theme-panel-head">
            <div className="theme-panel-title">
              <Icon name="sliders" size={14} />
              {title && <span>{title}</span>}
            </div>
            {description && <div className="theme-panel-desc">{description}</div>}
          </div>
        )}

        {sections.includes("mode") && (
          <div className="theme-panel-row">
            <div className="theme-panel-label">
              <span>模式</span>
              <span>{theme.colorScheme}</span>
            </div>
            <RadioGroup
              variant="segmented"
              size="sm"
              value={modeValue}
              options={modeOptions.map((option) => ({
                value: String(option.key),
                label: option.label,
              }))}
              onChange={applyMode}
            />
          </div>
        )}

        {sections.includes("presets") && (resolvedPresetOptions.length > 0 || allowCreateTheme) && (
          <div className="theme-panel-row">
            <div className="theme-panel-label">
              <span>主题预设</span>
              <span>{modeValue}</span>
            </div>
            {resolvedPresetOptions.length > 0 && (
              <div className="theme-panel-presets">
                {resolvedPresetOptions.map((option) => {
                  const key = String(option.key);
                  const preset = option.preset ?? theme.themes[key];
                  const active = modeValue === key;
                  const deletable = allowDeleteTheme && !protectedPresetKeys.has(key) && key in theme.themes;
                  return (
                    <div key={key} className={`theme-panel-preset-shell ${deletable ? "deletable" : ""}`}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={`theme-panel-preset ${active ? "active" : ""}`}
                        onClick={() => applyPreset(option)}
                      >
                        <span className="theme-panel-preset-ink" aria-hidden>
                          <span style={{ background: preset?.tokens?.bg ?? "var(--lmn-theme-panel-bg, var(--bg))" }} />
                          <span style={{ background: preset?.tokens?.["bg-raised"] ?? "var(--lmn-theme-panel-bg-raised, var(--bg-raised))" }} />
                          <span style={{ background: accentFromPreset(preset) }} />
                        </span>
                        <span className="theme-panel-preset-copy">
                          <span>{option.label}</span>
                          {option.description && <small>{option.description}</small>}
                        </span>
                      </Button>
                      {deletable && (
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          icon="trash"
                          iconOnly
                          tip={`删除 ${nodeToText(option.label, fallbackPresetLabel(key))}`}
                          className="theme-panel-preset-delete"
                          onClick={() => deletePreset(option)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {allowCreateTheme && !isCreatingTheme && (
              <Button type="button" variant="primary" size="sm" icon="plus" block onClick={beginCreateTheme}>
                新建主题
              </Button>
            )}

            {allowCreateTheme && isCreatingTheme && (
              <div className="theme-panel-create">
                <div className="theme-panel-create-head">
                  <div>
                    <span>新建主题</span>
                    <small>{previewDraft ? "实时预览中" : "预览已暂停"}</small>
                  </div>
                  <Switch
                    size="sm"
                    checked={previewDraft}
                    onChange={toggleDraftPreview}
                    checkedChildren="预览"
                    unCheckedChildren="停"
                  />
                </div>
                <Input
                  size="sm"
                  value={draftName}
                  onValueChange={setDraftName}
                  placeholder="输入主题名称"
                  leadingIcon="palette"
                  allowClear
                />
                <RadioGroup
                  className="theme-panel-create-mode"
                  variant="segmented"
                  size="sm"
                  value={createMode}
                  options={THEME_CREATE_MODE_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  onChange={setCreateMode}
                />
                <div className="theme-panel-create-field">
                  <span>基底</span>
                  <RadioGroup
                    variant="segmented"
                    size="sm"
                    value={draftBase}
                    options={[
                      { value: "light", label: "浅" },
                      { value: "dark", label: "深" },
                    ]}
                    onChange={updateDraftBase}
                  />
                </div>
                {createMode === "simple" && (
                  <div className="theme-panel-create-grid">
                    <div className="theme-panel-create-field">
                      <span>表面</span>
                      <ColorPicker size="sm" value={draftSurface} onChange={updateDraftSurface} />
                    </div>
                    <div className="theme-panel-create-field">
                      <span>强调</span>
                      <ColorPicker size="sm" value={draftAccent} onChange={updateDraftAccent} />
                    </div>
                  </div>
                )}
                <div className="theme-panel-create-sliders">
                  <div className="theme-panel-label">
                    <span>阴影强度</span>
                    <span>{draftIntensity}</span>
                  </div>
                  <Slider
                    value={draftIntensity}
                    onChange={setDraftIntensity}
                    min={THEME_PANEL_RANGES.intensity.min}
                    max={THEME_PANEL_RANGES.intensity.max}
                    step={THEME_PANEL_RANGES.intensity.step}
                  />
                  <div className="theme-panel-label">
                    <span>圆角</span>
                    <span>{draftRadius}px</span>
                  </div>
                  <Slider
                    value={draftRadius}
                    onChange={setDraftRadius}
                    min={THEME_PANEL_RANGES.radius.min}
                    max={THEME_PANEL_RANGES.radius.max}
                    step={THEME_PANEL_RANGES.radius.step}
                  />
                </div>
                <div className="theme-panel-create-field">
                  <span>密度</span>
                  <RadioGroup
                    variant="segmented"
                    size="sm"
                    value={draftDensity}
                    options={DENSITY_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
                    onChange={setDraftDensity}
                  />
                </div>
                <div className="theme-panel-create-field">
                  <span>字体</span>
                  <RadioGroup
                    variant="segmented"
                    size="sm"
                    value={toFontKey(draftFont)}
                    options={FONT_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
                    onChange={(value) => setDraftFont(value as FontKey)}
                  />
                </div>
                {createMode === "advanced" &&
                  renderAdvancedEditor({
                    font: draftFont,
                    fontMode: advancedFontMode,
                    tokens: draftTokens,
                    accentPalette: draftAccentPalette,
                    surfaceFallback: draftSurface,
                    accentFallback: draftAccent,
                    onFontModeChange: setAdvancedFontMode,
                    onFontChange: setDraftFont,
                    onTokenChange: updateDraftToken,
                    onAccentSlotChange: updateDraftAccentSlot,
                  })}
                {sections.includes("spacing") && (
                  <ThemeSpacingEditor
                    tokens={draftTokens}
                    components={draftComponents}
                    onTokensChange={setDraftTokens}
                    onComponentsChange={setDraftComponents}
                  />
                )}
                <div
                  className="theme-panel-create-preview"
                  style={{
                    "--preview-bg": draftTokens.bg,
                    "--preview-fg": draftTokens.fg,
                    "--preview-accent": draftAccentPalette.accent,
                    "--preview-radius": `${draftRadius}px`,
                    "--preview-shadow-dark": draftTokens["shadow-dark"],
                    "--preview-shadow-light": draftTokens["shadow-light"],
                    "--preview-shadow-scale": draftTokens["shadow-scale"] ?? "1",
                    "--preview-accent-glow": draftAccentPalette.glow,
                    "--preview-font": fontToStack(draftFont),
                  } as React.CSSProperties}
                >
                  <span className="theme-panel-create-preview-label">
                    <Icon name="palette" size={13} />
                    <span>{draftName.trim() || "自定义主题"}</span>
                  </span>
                  <i aria-hidden />
                </div>
                <div className="theme-panel-create-actions">
                  <Button type="button" variant="ghost" size="sm" icon="x" onClick={cancelCreateTheme}>
                    取消
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    icon="check"
                    onClick={saveCustomTheme}
                    disabled={!draftName.trim()}
                  >
                    保存主题
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {sections.includes("accent") && (
          <div className="theme-panel-row">
            <div className="theme-panel-label">
              <span>强调色</span>
              <span>{theme.accent === "custom" ? customAccent : theme.accent}</span>
            </div>
            <div className="theme-panel-swatches">
              {(Object.keys(ACCENT_PRESETS) as AccentKey[]).map((key) => (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  aria-label={key}
                  className={`theme-panel-swatch ${theme.accent === key ? "active" : ""}`}
                  style={{ background: ACCENT_PRESETS[key].accent }}
                  onClick={() => theme.setAccent(key)}
                />
              ))}
              <ColorPicker
                size="sm"
                value={customAccent}
                onChange={(value) => {
                  setCustomAccent(value);
                  theme.setAccent(value);
                }}
              />
            </div>
          </div>
        )}

        {sections.includes("shadow") && (
          <div className="theme-panel-row theme-panel-shadow">
            <div className="theme-panel-label">
              <span>阴影强度</span>
              <span>{theme.intensity}</span>
            </div>
            <Slider
              value={theme.intensity}
              onChange={theme.setIntensity}
              min={THEME_PANEL_RANGES.intensity.min}
              max={THEME_PANEL_RANGES.intensity.max}
              step={THEME_PANEL_RANGES.intensity.step}
            />
            <div className="theme-panel-label">
              <span>阴影扩散</span>
              <span>{formatScaleToken(shadowScale)}x</span>
            </div>
            <Slider
              value={shadowScale}
              onChange={(value) => updateThemeToken("shadow-scale", formatScaleToken(value))}
              min={THEME_PANEL_RANGES.shadowScale.min}
              max={THEME_PANEL_RANGES.shadowScale.max}
              step={THEME_PANEL_RANGES.shadowScale.step}
            />
            <div className="theme-panel-label">
              <span>浮层深度</span>
              <span>{formatScaleToken(shadowFloatScale)}x</span>
            </div>
            <Slider
              value={shadowFloatScale}
              onChange={(value) => updateThemeToken("shadow-float-scale", formatScaleToken(value))}
              min={THEME_PANEL_RANGES.shadowFloatScale.min}
              max={THEME_PANEL_RANGES.shadowFloatScale.max}
              step={THEME_PANEL_RANGES.shadowFloatScale.step}
            />
          </div>
        )}

        {sections.includes("intensity") && !sections.includes("shadow") && (
          <div className="theme-panel-row">
            <div className="theme-panel-label">
              <span>阴影</span>
              <span>{theme.intensity}</span>
            </div>
            <Slider
              value={theme.intensity}
              onChange={theme.setIntensity}
              min={THEME_PANEL_RANGES.intensity.min}
              max={THEME_PANEL_RANGES.intensity.max}
              step={THEME_PANEL_RANGES.intensity.step}
            />
          </div>
        )}

        {sections.includes("radius") && (
          <div className="theme-panel-row">
            <div className="theme-panel-label">
              <span>圆角</span>
              <span>{theme.radius}px</span>
            </div>
            <Slider
              value={theme.radius}
              onChange={theme.setRadius}
              min={THEME_PANEL_RANGES.radius.min}
              max={THEME_PANEL_RANGES.radius.max}
              step={THEME_PANEL_RANGES.radius.step}
            />
          </div>
        )}

        {sections.includes("font") && (
          <div className="theme-panel-row">
            <div className="theme-panel-label">
              <span>字体</span>
            </div>
            <RadioGroup
              variant="segmented"
              size="sm"
              value={typeof theme.font === "string" ? theme.font : "system"}
              options={FONT_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
              onChange={(value) => theme.setFont(value as FontKey)}
            />
          </div>
        )}

        {sections.includes("density") && (
          <div className="theme-panel-row">
            <div className="theme-panel-label">
              <span>密度</span>
            </div>
            <RadioGroup
              variant="segmented"
              size="sm"
              value={theme.density}
              options={DENSITY_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
              onChange={theme.setDensity}
            />
          </div>
        )}

        {sections.includes("spacing") && !isCreatingTheme && (
          <div className="theme-panel-row">
            <div className="theme-panel-label"><span>间距与内边距</span></div>
            <ThemeSpacingEditor
              tokens={theme.tokens}
              components={theme.components}
              onTokensChange={theme.setTokens}
              onComponentsChange={theme.setComponents}
            />
          </div>
        )}

        {sections.includes("advanced") && !isCreatingTheme && (
          <div className="theme-panel-row theme-panel-advanced-row">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon="sliders"
              trailingIcon={advancedOpen ? "chevUp" : "chevDown"}
              block
              className="theme-panel-advanced-toggle"
              onClick={() => setAdvancedOpen((open) => !open)}
              aria-expanded={advancedOpen}
            >
              高级调整
            </Button>
            {advancedOpen && (
              <div className="theme-panel-live-advanced">
                <div className="theme-panel-create-field">
                  <span>基底</span>
                  <RadioGroup
                    variant="segmented"
                    size="sm"
                    value={theme.colorScheme}
                    options={[
                      { value: "light", label: "浅" },
                      { value: "dark", label: "深" },
                    ]}
                    onChange={updateLiveBase}
                  />
                </div>
                {renderAdvancedEditor({
                  font: theme.font,
                  fontMode: liveAdvancedFontMode,
                  tokens: liveAdvancedTokens,
                  accentPalette: theme.accentPalette,
                  surfaceFallback: cssColorToHex(
                    liveAdvancedTokens.bg ?? DEFAULT_SURFACE_BY_BASE[theme.colorScheme],
                    DEFAULT_SURFACE_BY_BASE[theme.colorScheme]
                  ),
                  accentFallback: cssColorToHex(theme.accentPalette.accent, customAccent),
                  onFontModeChange: setLiveAdvancedFontMode,
                  onFontChange: (font) => theme.setFont(font),
                  onTokenChange: updateLiveToken,
                  onAccentSlotChange: updateLiveAccentSlot,
                })}
                <div className="theme-panel-advanced-actions">
                  {canSaveCurrentThemeAsNew && (
                    <div className="theme-panel-save-as-field">
                      <span>{isCurrentSavedTheme ? "主题名" : "新主题名"}</span>
                      <Input
                        size="sm"
                        value={saveAsName}
                        onValueChange={setSaveAsName}
                        placeholder={suggestedSaveAsName}
                        leadingIcon="palette"
                        allowClear
                      />
                    </div>
                  )}
                  {canSaveCurrentThemeAsNew && (
                    <div className="theme-panel-save-as-field">
                      <span>副标题</span>
                      <Input
                        size="sm"
                        value={saveAsDescription}
                        onValueChange={setSaveAsDescription}
                        placeholder={suggestedSaveAsDescription}
                        leadingIcon="edit"
                        allowClear
                      />
                    </div>
                  )}
                  <div className="theme-panel-advanced-footer">
                    <span>
                      {isCurrentSavedTheme
                        ? `当前预设: ${getActiveThemeMeta().label}`
                        : canSaveCurrentThemeAsNew
                          ? "默认预设会保存为新主题"
                          : "当前调整仅运行时生效"}
                    </span>
                    <div className="theme-panel-advanced-buttons">
                      {canUpdateCurrentTheme && (
                        <Button type="button" variant="primary" size="sm" icon="check" onClick={saveCurrentThemeUpdate}>
                          保存修改
                        </Button>
                      )}
                      {canSaveCurrentThemeAsNew && (
                        <Button
                          type="button"
                          variant={canUpdateCurrentTheme ? "ghost" : "primary"}
                          size="sm"
                          icon="copy"
                          onClick={saveCurrentThemeAsNew}
                        >
                          {isCurrentSavedTheme ? "另存为" : "保存为新主题"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {showReset && (
          <Button type="button" variant="ghost" size="sm" icon="reload" block onClick={resetTheme}>
            重置主题
          </Button>
        )}
      </div>
    );
  }
);
ThemePanelBase.displayName = "ThemePanel";

export const ThemePanel = withComponentTheme(
  ThemePanelBase,
  "ThemePanel",
  ["theme-panel", "button", "color-picker", "input", "radio", "slider", "switch"]
);