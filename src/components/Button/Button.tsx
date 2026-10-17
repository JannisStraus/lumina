import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./Button.css";
import * as React from "react";
import { renderIconSlot, type IconSlot } from "../Icon";
import {
  withComponentTheme,
  type ComponentThemeProps,
} from "../Theme/ComponentTheme";

/** 按钮外观；soft 保留原 primary 的柔和强调色。 */
export type ButtonVariant = "default" | "primary" | "soft" | "ghost" | "danger";
/** 按钮使用统一的四档控件高度。 */
export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type">,
    ComponentThemeProps {
  /** Visual variant. `primary` uses the accent color; `ghost` is borderless; `danger` is red. */
  variant?: ButtonVariant;
  /** Control height preset. */
  size?: ButtonSize;
  /** Leading icon. Accepts a built-in icon name or custom React node. */
  icon?: IconSlot;
  /** Trailing icon. Accepts a built-in icon name or custom React node. */
  trailingIcon?: IconSlot;
  /** Render as a square icon-only button. Automatically enabled when `icon` is set and no children are provided. */
  iconOnly?: boolean;
  /** Native tooltip/title for compact icon-only buttons. */
  tip?: string;
  /** Show spinner + disable interaction. */
  loading?: boolean;
  /** Make the button fill the container's width. */
  block?: boolean;
  /** Button type attribute. Defaults to "button" to avoid accidental form submits. */
  type?: "button" | "submit" | "reset";
  /** Extra class names. */
  className?: string;
  children?: React.ReactNode;
}

export interface IconButtonProps
  extends Omit<ButtonProps, "children" | "iconOnly" | "trailingIcon"> {
  /** Icon rendered in the square button. Accepts a built-in icon name or custom React node. */
  icon: IconSlot;
  children?: never;
}

/**
 * `Button` — the primary action surface.
 *
 * @example
 * <Button variant="primary" icon="plus">新建</Button>
 * <Button variant="ghost" loading>保存</Button>
 */
const ButtonBase = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "default",
      size = "md",
      icon,
      trailingIcon,
      iconOnly,
      tip,
      loading,
      block,
      disabled,
      className = "",
      type = "button",
      "aria-label": ariaLabel,
      ...rest
    },
    ref
  ) => {
    const onlyIcon = iconOnly || (!!icon && children == null);
    const content = onlyIcon ? null : children;
    const cls = [
      "btn",
      variant,
      size !== "md" && size,
      onlyIcon && "icon",
      loading && "loading",
      block && "block",
      disabled && "disabled",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={ref}
        type={type}
        className={cls}
        disabled={disabled || loading}
        title={tip}
        aria-busy={loading || undefined}
        aria-label={ariaLabel ?? (onlyIcon ? tip ?? (typeof icon === "string" ? icon : undefined) : undefined)}
        {...rest}
      >
        {loading ? (
          <span className="spinner" aria-hidden />
        ) : (
          renderIconSlot(icon, { size: 15, className: "btn-icon-slot" })
        )}
        {content}
        {renderIconSlot(trailingIcon, { size: 15, className: "btn-icon-slot" })}
      </button>
    );
  }
);
ButtonBase.displayName = "Button";

export const Button = withComponentTheme(ButtonBase, "Button", "button");

/**
 * `IconButton` — square icon-only command button.
 *
 * @example
 * <IconButton icon="settings" tip="设置" />
 */
const IconButtonBase = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, ...rest }, ref) => (
    <Button ref={ref} icon={icon} iconOnly {...rest} />
  )
);
IconButtonBase.displayName = "IconButton";

export const IconButton = withComponentTheme(
  IconButtonBase,
  "IconButton",
  "button"
);
