import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./Segmented.css";
import * as React from "react";
import type { SegmentedOption, SegmentedProps } from "./Segmented";

/** Radio 与 Tabs 共用的内部呈现契约，业务只使用 SegmentedProps。 */
interface SegmentedControlProps<T extends string | number = string> extends SegmentedProps<T> {
  mode?: "radio" | "tabs";
  cssPrefix?: string;
  direction?: "horizontal" | "vertical";
  itemAttributes?: (option: SegmentedOption<T>, index: number) => React.HTMLAttributes<HTMLElement>;
}

/** 渲染共享分段控件，保留不同调用方需要的原生单选或标签页语义。 */
function SegmentedControlInner<T extends string | number>(
  { options, value, defaultValue, onChange, size = "md", disabled = false, invalid = false,
    block = false, name, required, form, mode = "radio", cssPrefix = "segmented", direction = "horizontal",
    itemAttributes, className = "", style, onKeyDown, theme: _theme, ...rest }: SegmentedControlProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
  const [inner, setInner] = React.useState(defaultValue);
  const generatedName = React.useId();
  const refs = React.useRef(new Map<T, HTMLInputElement | HTMLButtonElement>());
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const enabled = options.filter(option => !disabled && !option.disabled);
  const focusValue = enabled.some(option => option.value === current) ? current : enabled[0]?.value;

  /** 选择时仅更新非受控状态，并向外报告新值。 */
  const select = (next: T) => {
    if (disabled || options.find(option => option.value === next)?.disabled) return;
    if (!controlled) setInner(next);
    onChange?.(next);
  };

  /** 根据当前焦点移动，受控父组件未接受值时也能继续导航。 */
  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = event => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !enabled.length) return;
    const index = enabled.findIndex(option => refs.current.get(option.value) === event.target);
    if (index < 0) return;
    const previous = event.key === "ArrowLeft" || (mode === "radio" && event.key === "ArrowUp");
    const next = event.key === "ArrowRight" || (mode === "radio" && event.key === "ArrowDown");
    const target = previous ? enabled[(index - 1 + enabled.length) % enabled.length]
      : next ? enabled[(index + 1) % enabled.length]
        : event.key === "Home" ? enabled[0] : event.key === "End" ? enabled[enabled.length - 1] : undefined;
    if (!target) return;
    event.preventDefault();
    refs.current.get(target.value)?.focus();
    select(target.value);
  };

  const variables = Object.fromEntries([
    "bg", "fg", "fg-muted", "accent", "accent-ink", "disabled-bg", "disabled-fg", "danger",
    "neu-shadow-inset", "neu-shadow-control", "focus-ring", "spacing-scale", "padding-scale", "gap-scale",
  ].map(key => [`--segment-${key}`, `var(--lmn-${cssPrefix}-${key}, var(--${key}))`])) as React.CSSProperties;

  return <div ref={ref} {...rest} role={mode === "tabs" ? "tablist" : "radiogroup"}
    aria-invalid={rest["aria-invalid"] ?? (invalid || undefined)} onKeyDown={handleKeyDown}
    className={["lmn-segmented", size, block && "block", direction, invalid && "invalid", className].filter(Boolean).join(" ")}
    style={{ ...variables, ...style }}>
    {options.map((option, index) => {
      const selected = current === option.value;
      const inactive = disabled || option.disabled;
      const attributes = itemAttributes?.(option, index);
      const cls = ["segment", selected && "selected", inactive && "disabled"].filter(Boolean).join(" ");
      if (mode === "tabs") return <button key={option.value} {...attributes} type="button" role="tab"
        ref={node => { if (node) refs.current.set(option.value, node); else refs.current.delete(option.value); }}
        className={cls} aria-label={option.ariaLabel} aria-selected={selected} disabled={inactive}
        tabIndex={focusValue === option.value ? 0 : -1} onClick={() => select(option.value)}>{option.label}</button>;
      return <label key={option.value} className={cls}>
        <input type="radio" className="segment-native"
          ref={node => { if (node) refs.current.set(option.value, node); else refs.current.delete(option.value); }}
          name={name ?? `lumina-segmented-${generatedName}`} form={form} required={required} value={option.value}
          checked={selected} disabled={inactive} aria-label={option.ariaLabel}
          aria-invalid={rest["aria-invalid"] ?? (invalid || undefined)}
          tabIndex={focusValue === option.value ? 0 : -1} onChange={() => select(option.value)} />
        <span className="segment-label">{option.label}</span>
      </label>;
    })}
  </div>;
}

/** 内部分段组件泛型签名，不从公共入口导出。 */
type SegmentedControlComponent = <T extends string | number = string>(
  props: SegmentedControlProps<T> & React.RefAttributes<HTMLDivElement>
) => React.ReactElement | null;

export const SegmentedControl = React.forwardRef(SegmentedControlInner) as SegmentedControlComponent;
