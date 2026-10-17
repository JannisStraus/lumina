import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./Spin.css";
import * as React from "react";
import { warnDeprecated } from "../../utils/deprecation";
import { withComponentTheme, type ComponentThemeProps } from "../Theme/ComponentTheme";

/** 加载图标尺寸，旧名称仍可使用。 */
export type SpinSize = "sm" | "md" | "lg" | "small" | "default" | "large" | number;

export interface SpinProps extends React.HTMLAttributes<HTMLSpanElement>, ComponentThemeProps {
  size?: SpinSize;
  tone?: "accent" | "success" | "warning" | "danger" | "current";
  /** Text rendered next to the indicator. */
  tip?: React.ReactNode;
  /** Same as `tip`; useful when a `label` prop reads better at call sites. */
  label?: React.ReactNode;
  /** `ring` is the default border spinner; `dots` is a three-dot bounce. */
  variant?: "ring" | "dots";
  /** Hide the indicator while preserving wrapper rendering. */
  spinning?: boolean;
  className?: string;
}

const SIZE_PX: Record<Exclude<SpinSize, number>, number> = {
  sm: 14,
  md: 20,
  lg: 32,
  small: 14,
  default: 20,
  large: 32,
};

/** 将尺寸名称或像素数解析为图标边长。 */
const resolveSize = (size: SpinSize): number =>
  typeof size === "number" ? size : SIZE_PX[size];

type IndicatorProps = React.HTMLAttributes<HTMLSpanElement> & React.RefAttributes<HTMLSpanElement>;

/** `Spin` — loading indicator. */
const SpinBase = React.forwardRef<HTMLSpanElement, SpinProps>(({
  size = "md",
  tone = "accent",
  tip,
  label,
  variant = "ring",
  spinning = true,
  className = "",
  style,
  ...rest
}, ref) => {
  if (size === "small" || size === "default" || size === "large") warnDeprecated("Spin", `size=${size}`, `size=${size === "small" ? "sm" : size === "large" ? "lg" : "md"}`);
  const text = label ?? tip;
  const px = resolveSize(size);
  const indicatorClass = `spin ${variant} ${tone}`;
  const rootClass = text ? `spin-wrap ${className}`.trim() : `${indicatorClass} ${className}`.trim();
  const indicatorStyle =
    variant === "dots"
      ? ({ fontSize: px } as React.CSSProperties)
      : ({ width: px, height: px } as React.CSSProperties);

  if (!spinning && !text) return null;

  const renderIndicator = (extraProps: IndicatorProps = {}) => {
    if (!spinning) return null;
    const {
      className: extraClassName,
      style: extraStyle,
      ...indicatorRest
    } = extraProps;
    const finalClassName = extraClassName ?? indicatorClass;
    const finalStyle = { ...indicatorStyle, ...extraStyle };

    if (variant === "dots") {
      return (
        <span className={finalClassName} style={finalStyle} role="status" aria-label="加载中" {...indicatorRest}>
          <i /><i /><i />
        </span>
      );
    }
    return (
      <span className={finalClassName} style={finalStyle} role="status" aria-label="加载中" {...indicatorRest} />
    );
  };

  if (!text) {
    return renderIndicator({
      ref,
      className: rootClass,
      style: { ...indicatorStyle, ...style },
      ...rest,
    });
  }

  return (
    <span ref={ref} className={rootClass} style={style} role="status" aria-live="polite" {...rest}>
      {renderIndicator({ "aria-hidden": true })}
      <span className="spin-label">{text}</span>
    </span>
  );
});
SpinBase.displayName = "Spin";

export const Spin = withComponentTheme(SpinBase, "Spin", "spin");
