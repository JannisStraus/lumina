import { Button as ButtonBase } from "../Button";
import { ColorPicker as ColorPickerBase } from "../ColorPicker";
import { Input as InputBase } from "../Input";
import { RadioGroup as RadioGroupBase } from "../Radio";
import { Slider as SliderBase } from "../Slider";
import { Switch as SwitchBase } from "../Switch";
import {
  withInternalComponentThemePart
} from "../Theme/ComponentTheme";
import {
  type ThemeConfig,
  type ThemePreset
} from "../Theme/Theme";
import type {
  AccentPalette
} from "../Theme/themeTypes";
import { ACCENT_PALETTE_FIELDS, AccentPaletteKey, ADVANCED_FONT_MODE_OPTIONS, AdvancedFontMode, fontConfigToText, formatScaleToken, getShadowScaleRange, parseScaleToken, SHADOW_TOKEN_FIELDS, SURFACE_TOKEN_FIELDS, ThemeTokenKey, toFontKey, tokenPickerValue } from "./themePanelModel";


// ThemePanel 是封闭复合控件，这些别名只标记它自己渲染的公共子控件。
const Button = withInternalComponentThemePart(ButtonBase, "Button");

const ColorPicker = withInternalComponentThemePart(ColorPickerBase, "ColorPicker");

const Input = withInternalComponentThemePart(InputBase, "Input");

const RadioGroup = withInternalComponentThemePart(RadioGroupBase, ["RadioGroup", "Radio"]);

const Slider = withInternalComponentThemePart(SliderBase, "Slider");

const Switch = withInternalComponentThemePart(SwitchBase, "Switch");
/** 高级主题编辑表单；全部编辑状态由 ThemePanel 持有。 */
export const renderAdvancedEditor = ({
  font,
  fontMode,
  tokens,
  accentPalette,
  surfaceFallback,
  accentFallback,
  onFontModeChange,
  onFontChange,
  onTokenChange,
  onAccentSlotChange,
}: {
  font: NonNullable<ThemeConfig["font"]>;
  fontMode: AdvancedFontMode;
  tokens: NonNullable<ThemePreset["tokens"]>;
  accentPalette: AccentPalette;
  surfaceFallback: string;
  accentFallback: string;
  onFontModeChange: (mode: AdvancedFontMode) => void;
  onFontChange: (font: NonNullable<ThemeConfig["font"]>) => void;
  onTokenChange: (key: ThemeTokenKey, value: string) => void;
  onAccentSlotChange: (key: AccentPaletteKey, value: string) => void;
}) => (
  <div className="theme-panel-advanced">
    <div className="theme-panel-advanced-section compact">
      <div className="theme-panel-advanced-title">
        <span>字体</span>
        <small>{fontMode === "preset" ? "选择内置字体" : "填写 CSS font-family"}</small>
      </div>
      <RadioGroup
        className="theme-panel-create-mode"
        variant="segmented"
        size="sm"
        value={fontMode}
        options={ADVANCED_FONT_MODE_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        onChange={(value) => {
          onFontModeChange(value);
          if (value === "preset") onFontChange(toFontKey(font));
        }}
      />
      {fontMode === "custom" && (
        <div className="theme-panel-create-field">
          <span>字体栈</span>
          <Input
            size="sm"
            value={fontConfigToText(font)}
            onValueChange={(value) => onFontChange(value || "system")}
            placeholder="CSS font-family"
          />
        </div>
      )}
    </div>

    <div className="theme-panel-advanced-section">
      <div className="theme-panel-advanced-title">
        <span>表面 tokens</span>
        <small>完整覆写 --bg / --fg</small>
      </div>
      <div className="theme-panel-token-grid">
        {SURFACE_TOKEN_FIELDS.map((field) => (
          <div className="theme-panel-token-field" key={field.key}>
            <span className="theme-panel-token-label">
              <span>{field.label}</span>
              <code>--{field.key}</code>
            </span>
            <span className="theme-panel-token-input">
              <ColorPicker
                className="theme-panel-token-picker"
                value={tokenPickerValue(tokens[field.key], surfaceFallback)}
                onChange={(value) => onTokenChange(field.key, value)}
                placement="left"
                aria-label={`选择 ${field.label}`}
              >
                <span className="theme-panel-token-swatch" style={{ background: tokens[field.key] }} />
              </ColorPicker>
              <Input
                size="sm"
                value={tokens[field.key] ?? ""}
                onValueChange={(value) => onTokenChange(field.key, value)}
              />
            </span>
          </div>
        ))}
      </div>
    </div>

    <div className="theme-panel-advanced-section">
      <div className="theme-panel-advanced-title">
        <span>阴影系统</span>
        <small>暗/亮阴影与层级缩放</small>
      </div>
      <div className="theme-panel-token-grid">
        {SHADOW_TOKEN_FIELDS.map((field) =>
          field.kind === "color" ? (
            <div className="theme-panel-token-field" key={field.key}>
              <span className="theme-panel-token-label">
                <span>{field.label}</span>
                <code>--{field.key}</code>
              </span>
              <span className="theme-panel-token-input">
                <ColorPicker
                  className="theme-panel-token-picker"
                  value={tokenPickerValue(tokens[field.key], surfaceFallback)}
                  onChange={(value) => onTokenChange(field.key, value)}
                  placement="left"
                  aria-label={`选择 ${field.label}`}
                >
                  <span className="theme-panel-token-swatch" style={{ background: tokens[field.key] }} />
                </ColorPicker>
                <Input
                  size="sm"
                  value={tokens[field.key] ?? ""}
                  onValueChange={(value) => onTokenChange(field.key, value)}
                />
              </span>
            </div>
          ) : (
            <div className="theme-panel-token-field scale" key={field.key}>
              <span className="theme-panel-token-label">
                <span>{field.label}</span>
                <code>--{field.key}</code>
              </span>
              <span className="theme-panel-token-scale">
                <Input
                  size="sm"
                  value={tokens[field.key] ?? "1"}
                  onValueChange={(value) => onTokenChange(field.key, value || "1")}
                />
                <Slider
                  value={parseScaleToken(tokens[field.key], 1, getShadowScaleRange(field.key))}
                  onChange={(value) => onTokenChange(field.key, formatScaleToken(value))}
                  min={getShadowScaleRange(field.key).min}
                  max={getShadowScaleRange(field.key).max}
                  step={getShadowScaleRange(field.key).step}
                />
              </span>
            </div>
          )
        )}
      </div>
    </div>

    <div className="theme-panel-advanced-section">
      <div className="theme-panel-advanced-title">
        <span>强调 palette</span>
        <small>完整覆写 accent / ink / soft / glow</small>
      </div>
      <div className="theme-panel-token-grid">
        {ACCENT_PALETTE_FIELDS.map((field) => (
          <div className="theme-panel-token-field" key={field.key}>
            <span className="theme-panel-token-label">
              <span>{field.label}</span>
              <code>accent.{field.key}</code>
            </span>
            <span className="theme-panel-token-input">
              <ColorPicker
                className="theme-panel-token-picker"
                value={tokenPickerValue(accentPalette[field.key], accentFallback)}
                onChange={(value) => onAccentSlotChange(field.key, value)}
                placement="left"
                aria-label={`选择 ${field.label}`}
              >
                <span className="theme-panel-token-swatch" style={{ background: accentPalette[field.key] }} />
              </ColorPicker>
              <Input
                size="sm"
                value={accentPalette[field.key]}
                onValueChange={(value) => onAccentSlotChange(field.key, value)}
              />
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);