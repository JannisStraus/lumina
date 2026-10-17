import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./Tag.css";
import * as React from "react";
import { Icon, renderIconSlot, type IconSlot } from "../Icon";
import { withComponentTheme, type ComponentThemeProps } from "../Theme/ComponentTheme";

export type TagTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger";

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement>, ComponentThemeProps {
  tone?: TagTone;
  /** 标签高度，默认 xs 为 24px。 */
  size?: "xs" | "sm" | "md" | "lg";
  solid?: boolean;
  /** Render a leading colored dot. */
  dot?: boolean;
  /** Leading icon. Accepts a built-in icon name or custom React node. */
  icon?: IconSlot;
  /** Show a close button. */
  removable?: boolean;
  onRemove?: () => void;
  /** Whether to render the tag outline/flat shadow. Defaults to `true`. */
  bordered?: boolean;
  children?: React.ReactNode;
}

/** `Tag` — small label/pill. */
const TagBase = React.forwardRef<HTMLSpanElement, TagProps>(({
  tone = "neutral",
  size = "xs",
  solid,
  dot,
  icon,
  removable,
  onRemove,
  bordered = true,
  className = "",
  children,
  ...rest
}, ref) => {
  const cls = [
    "tag",
    size,
    tone,
    solid && "solid",
    !bordered && !solid && "borderless",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span ref={ref} className={cls} {...rest}>
      {dot && <span className="dot" />}
      {renderIconSlot(icon, { size: 11, className: "tag-ico" })}
      {children}
      {removable && (
        <span
          className="x"
          role="button"
          aria-label="移除"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              onRemove?.();
            }
          }}
        >
          <Icon name="x" size={11} />
        </span>
      )}
    </span>
  );
});
TagBase.displayName = "Tag";

export const Tag = withComponentTheme(TagBase, "Tag", "tag");
