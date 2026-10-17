import * as React from "react";
import {
  type ComponentThemeProps
} from "../Theme/ComponentTheme";

/** 文字组件支持的语义色。 */
/* ============================================================================
 * Shared types
 * ========================================================================== */

export type TypographyType = "secondary" | "success" | "warning" | "danger";

/** 复制行为、提示与成功失败回调。 */
export interface CopyableConfig {
  /** Text to copy. Defaults to the rendered children string. */
  text?: string;
  /** Fired after a successful copy. */
  onCopy?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** 复制失败时触发，接收浏览器抛出的错误。 */
  onCopyError?: (error: unknown) => void;
  /** Custom icons `[default, copied]`. */
  icon?: [React.ReactNode, React.ReactNode];
  /** Custom tooltip text `[default, copied]`. Pass `false` to disable. */
  tooltips?: [React.ReactNode, React.ReactNode] | false;
  /** 写入剪贴板时使用的文本格式。 */
  format?: "text/plain" | "text/html";
}

/** 编辑器行为和受控编辑状态。 */
export interface EditableConfig {
  /** Controlled editing flag. Omit for uncontrolled (click icon to start). */
  editing?: boolean;
  /** Text shown in the editor; falls back to `children` string. */
  text?: string;
  /** Fired with the new value when the user confirms. */
  onChange?: (value: string) => void;
  /** Fired when the user cancels (Escape or blur without confirm). */
  onCancel?: () => void;
  /** Fired when editing starts. */
  onStart?: () => void;
  /** Fired when editing ends (regardless of save/cancel). */
  onEnd?: () => void;
  /** Maximum input length. */
  maxLength?: number;
  /** Auto resize textarea. `true` = autosize; or pass row bounds. */
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  /** What triggers entering edit mode. Defaults to `["icon"]`. */
  triggerType?: Array<"icon" | "text">;
  /** Override the edit icon. */
  icon?: React.ReactNode;
  /** Tooltip text on the trigger icon. Pass `false` to disable. */
  tooltip?: React.ReactNode | false;
  /** 单行编辑器的确认按钮内容；默认使用勾选图标，传入 `null` 可隐藏。 */
  enterIcon?: React.ReactNode;
}

/** 省略行数、展开按钮和提示配置。 */
export interface EllipsisConfig {
  /** Number of rows to clamp at. Defaults to 1. */
  rows?: number;
  /** Show an "Expand" affordance after clamping. */
  expandable?: boolean;
  /** Custom expand-button label. */
  symbol?: React.ReactNode;
  /** Fired on expand. */
  onExpand?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Show full text in a tooltip when truncated. */
  tooltip?: boolean | React.ReactNode;
  /** Optional suffix that should always remain visible (e.g. an em-dash author). */
  suffix?: string;
}

/** 排版组件共享的样式和交互属性。 */
export interface BaseTypographyProps extends ComponentThemeProps {
  /** Semantic color. */
  /** 语义文字颜色；优先于兼容属性 type。 */
  tone?: TypographyType;
  /** @deprecated 请使用 tone。 */
  type?: TypographyType;
  /** Render disabled (muted + not selectable). */
  disabled?: boolean;
  /** Highlight with mark background. */
  mark?: boolean;
  /** Render as inline `<code>`. */
  code?: boolean;
  /** Render as keyboard key `<kbd>`. */
  keyboard?: boolean;
  /** Underline. */
  underline?: boolean;
  /** Strikethrough. */
  delete?: boolean;
  /** Bold. */
  strong?: boolean;
  /** Italic. */
  italic?: boolean;
  /** Add a copy button. Pass an object to customize. */
  copyable?: boolean | CopyableConfig;
  /** Add an edit button. Pass an object to customize. */
  editable?: boolean | EditableConfig;
  /** Truncate to N rows with optional expand affordance. */
  ellipsis?: boolean | EllipsisConfig;
  /** Extra class names. */
  className?: string;
  /** Inline style. */
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** 内部排版正文渲染所需的配置。 */
/* ============================================================================
 * Hook: shared rendering body
 * ========================================================================== */

export interface RenderableProps extends BaseTypographyProps {
  ellipsisRows?: number;
  multilineEdit?: boolean;
  /** 是否在正文内部渲染文本编辑触发器；Link 会自行复用锚点。 */
  renderTextTrigger?: boolean;
}
