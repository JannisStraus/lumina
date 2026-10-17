import * as React from "react";
import { Button as ButtonBase } from "../Button";
import { Input as InputBase } from "../Input";
import { Select as SelectBase } from "../Select";
import { Slider as SliderBase } from "../Slider";
import { withInternalComponentThemePart } from "../Theme/ComponentTheme";
import type { ComponentThemeName, ComponentThemeOverrides } from "../Theme/componentThemeTypes";
import type { ThemeTokens } from "../Theme/themeTypes";

const Button = withInternalComponentThemePart(ButtonBase, "Button");
const Input = withInternalComponentThemePart(InputBase, "Input");
const Select = withInternalComponentThemePart(SelectBase, "Select");
const Slider = withInternalComponentThemePart(SliderBase, "Slider");

/** 间距编辑器写回当前主题或新主题草稿，复用已有的持久化结构。 */
interface ThemeSpacingEditorProps {
  tokens: ThemeTokens;
  components: ComponentThemeOverrides;
  onTokensChange: (tokens: ThemeTokens) => void;
  onComponentsChange: (components: ComponentThemeOverrides) => void;
}

/** 长度字段的变量名和面向用户的说明。 */
type SpacingField = readonly [key: string, label: string];

/** 可精调的组件范围；其他组件同样支持通用倍率和组件 tokens。 */
const COMPONENT_SCOPES = [
  { value: "Button", label: "按钮", prefix: "button" },
  { value: "Input", label: "输入框", prefix: "input" },
  { value: "Select", label: "下拉选择", prefix: "select" },
  { value: "Card", label: "卡片", prefix: "card" },
  { value: "Surface", label: "背景面", prefix: "surface" },
  { value: "Table", label: "表格", prefix: "table" },
  { value: "Tabs", label: "选项卡", prefix: "tabs" },
  { value: "Form", label: "表单", prefix: "form" },
  { value: "List", label: "列表", prefix: "list" },
  { value: "Modal", label: "对话框", prefix: "modal" },
  { value: "Drawer", label: "抽屉", prefix: "drawer" },
] as const;

/** 四种相互独立的留白倍率。 */
const SCALE_FIELDS: SpacingField[] = [
  ["spacing-scale", "整体留白"], ["padding-scale", "内边距"],
  ["gap-scale", "内容间隔"], ["margin-scale", "内容外间距"],
];

/** 全局控件内边距基值，空值保留密度预设与原有默认值。 */
const GLOBAL_LENGTH_FIELDS: SpacingField[] = [
  ["ctrl-pad-x", "控件水平内边距"], ["ctrl-pad-x-sm", "小控件水平内边距"],
  ["ctrl-pad-x-lg", "大控件水平内边距"], ["ctrl-pad-y", "按钮垂直内边距"],
  ["overlay-body-padding", "浮层正文安全区"],
];

/** 按组件使用统一的根节点、内容项和正文插槽命名。 */
function getLengthFields(scope: string): SpacingField[] {
  if (scope === "global") return GLOBAL_LENGTH_FIELDS;
  if (scope === "Form") return [["gap", "表单项间隔"], ["item-gap", "标签与控件间隔"]];
  const item = scope === "Table" || scope === "Tabs";
  const fields: SpacingField[] = [
    [`${item ? "item-" : ""}padding-x`, item ? "内容项水平内边距" : "水平内边距"],
    [`${item ? "item-" : ""}padding-y`, item ? "内容项垂直内边距" : "垂直内边距"],
  ];
  if (scope !== "Table" && scope !== "Surface") fields.push(["gap", "内容间隔"]);
  if (scope === "Select" || scope === "List") fields.push(["item-padding-x", "选项水平内边距"], ["item-padding-y", "选项垂直内边距"]);
  if (scope === "Modal" || scope === "Drawer") fields.push(["body-padding", "正文安全区"]);
  return fields;
}

/** 兼容短变量、camelCase 和完整变量名；写回时清除同一字段的旧别名。 */
function tokenAliases(key: string, prefix?: string): string[] {
  return [key, key.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()), `--${prefix ? `lmn-${prefix}-` : ""}${key}`];
}

/** 为主题管理器提供全局与组件类型的留白编辑，精确长度覆盖倍率结果。 */
export function ThemeSpacingEditor({ tokens, components, onTokensChange, onComponentsChange }: ThemeSpacingEditorProps) {
  const [scope, setScope] = React.useState("global");
  const selected = COMPONENT_SCOPES.find((item) => item.value === scope);
  const componentName = selected?.value as ComponentThemeName | undefined;
  const current = componentName ? components[componentName]?.tokens ?? {} : tokens;
  const fields = getLengthFields(scope);

  /** 读取当前范围的显式值，未配置时显示默认占位。 */
  const readValue = (key: string): string => tokenAliases(key, selected?.prefix)
    .map((alias) => current[alias]).find((value) => value !== undefined) ?? "";

  /** 只更新当前范围，保留配色、插槽样式和其他组件配置。 */
  const writeTokens = (next: ThemeTokens): void => {
    if (componentName) onComponentsChange({ ...components, [componentName]: { ...components[componentName], tokens: next } });
    else onTokensChange(next);
  };

  /** 空值表示恢复继承；数字长度自动补 px，其他 CSS 长度原样保留。 */
  const changeValue = (key: string, value: string, length = false): void => {
    const next = { ...current };
    tokenAliases(key, selected?.prefix).forEach((alias) => delete next[alias]);
    const trimmed = value.trim();
    if (trimmed) next[key] = length && /^\d+(?:\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed;
    writeTokens(next);
  };

  /** 仅恢复本面板管理的留白字段，不清空其他主题设置。 */
  const resetSpacing = (): void => {
    const next = { ...current };
    [...SCALE_FIELDS, ...fields].forEach(([key]) => tokenAliases(key, selected?.prefix).forEach((alias) => delete next[alias]));
    writeTokens(next);
  };

  return (
    <div className="theme-panel-spacing">
      <Select aria-label="间距配置范围" value={scope} onChange={(value) => setScope(value ?? "global")}
        options={[{ value: "global", label: "全局组件" }, ...COMPONENT_SCOPES]} size="sm" />
      <div className="theme-panel-spacing-hint">总倍率与分类倍率相乘；精确长度可填写 px、rem 等，留空恢复默认。</div>
      {SCALE_FIELDS.map(([key, label]) => {
        const raw = readValue(key);
        const inherited = componentName ? tokens[key] ?? tokens[`--${key}`] : undefined;
        const parsed = Number(raw || inherited || 1);
        const value = Number.isFinite(parsed) ? Math.min(2, Math.max(0, parsed)) : 1;
        return (
          <div className="theme-panel-spacing-scale" key={key}>
            <div className="theme-panel-label"><span>{label}</span><span>{value.toFixed(2)}×</span></div>
            <Slider ariaLabel={`${label}倍率`} min={0} max={2} step={0.05} value={value} onChange={(next) => changeValue(key, String(Number(next.toFixed(2))))} />
          </div>
        );
      })}
      <div className="theme-panel-spacing-lengths">
        {fields.map(([key, label]) => (
          <label className="theme-panel-spacing-field" key={key}>
            <span>{label}</span>
            <Input aria-label={label} size="sm" value={readValue(key)} placeholder="默认"
              onValueChange={(value) => changeValue(key, value)}
              onBlur={(event) => changeValue(key, event.currentTarget.value, true)} />
          </label>
        ))}
      </div>
      <Button size="sm" variant="ghost" onClick={resetSpacing}>恢复当前范围的间距</Button>
    </div>
  );
}
