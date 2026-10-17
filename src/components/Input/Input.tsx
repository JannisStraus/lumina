import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./Input.css";
import * as React from "react";
import { Icon, isIconName, renderIconSlot, type IconSlot } from "../Icon";
import { Textarea, type TextareaProps } from "../Textarea";
import { createValueOverrideTarget } from "../../utils/inputEvents";
import {
  ComponentThemeBoundary,
  mergeComponentRootStyleWithInstanceStyle,
  useComponentThemeRootRef,
  type ComponentThemeProps,
} from "../Theme/ComponentTheme";
import {
  InputThemeIdentityProvider,
  useInputThemeIdentity,
} from "./inputThemeRuntime";

export interface InputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "size" | "onChange" | "prefix" | "value" | "defaultValue"
  >,
    ComponentThemeProps {
  value?: string;
  defaultValue?: string;
  /** Native input change event. */
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  /** Convenience value callback for Lumina-style code. */
  onValueChange?: (value: string, event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  leadingIcon?: IconSlot;
  trailingIcon?: IconSlot;
  /** Click handler for the leading icon (stops propagation so the input isn't focused). */
  onLeadingIconClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
  /** Click handler for the trailing icon — e.g. password visibility toggle. */
  onTrailingIconClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
  disabled?: boolean;
  /** Show a × button inside the input to clear the value when non-empty. */
  allowClear?: boolean;
  /** Max length — forwarded to the native input. */
  maxLength?: number;
  /** Render a "N / max" counter beneath the input (or just "N" if no maxLength). */
  showCount?: boolean;
  /** Inline content rendered inside the input on the left (after leadingIcon if both present). */
  prefix?: React.ReactNode;
  /** Inline content rendered inside the input on the right (before trailingIcon if both present). */
  suffix?: React.ReactNode;
  className?: string;
}

export interface InputPasswordProps
  extends Omit<InputProps, "type" | "trailingIcon" | "onTrailingIconClick"> {
  /** Show the eye toggle. Default true. */
  visibilityToggle?: boolean;
  /** Customize the visibility icon. */
  iconRender?: (visible: boolean) => React.ReactNode;
}

export type InputComponent =
  React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>> & {
    Password: React.ForwardRefExoticComponent<InputPasswordProps & React.RefAttributes<HTMLInputElement>>;
    TextArea: typeof Textarea;
  };

/**
 * `Input` — single-line text field with optional leading/trailing icons.
 */
const InputBase = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      onValueChange,
      placeholder,
      leadingIcon,
      trailingIcon,
      onLeadingIconClick,
      onTrailingIconClick,
      size = "md",
      invalid,
      "aria-invalid": ariaInvalid,
      disabled,
      allowClear,
      maxLength,
      showCount,
      prefix,
      suffix,
      className = "",
      theme,
      style,
      ...rest
    },
    ref
  ) => {
    const [inner, setInner] = React.useState(defaultValue ?? "");
    const themeIdentity = useInputThemeIdentity();
    const themeComponent = themeIdentity?.component ?? "Input";
    const themeCssPrefix = themeIdentity?.cssPrefix ?? "input";
    const [themeRootElement, themeRootRef] = useComponentThemeRootRef<HTMLDivElement>(
      undefined,
      { component: themeComponent, theme }
    );
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : inner;

    const setInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    const wrapCls = [
      "input-wrap",
      size !== "md" && size,
      invalid && "invalid",
      disabled && "disabled",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const handleIconClick = (
      handler: ((e: React.MouseEvent<SVGSVGElement>) => void) | undefined
    ) =>
      handler
        ? (e: React.MouseEvent<SVGSVGElement>) => {
            e.stopPropagation();
            if (!disabled) handler(e);
          }
        : undefined;

    const renderAffixIcon = (
      icon: IconSlot,
      side: "lead" | "trail",
      handler: ((e: React.MouseEvent<SVGSVGElement>) => void) | undefined
    ) => {
      if (icon == null || icon === false) return null;
      const className = `${side}${handler ? " interactive" : ""}`;
      if (isIconName(icon)) {
        return (
          <Icon
            name={icon}
            size={14}
            className={className}
            onClick={handleIconClick(handler)}
            role={handler ? "button" : undefined}
            tabIndex={handler && !disabled ? 0 : undefined}
            aria-label={handler ? (side === "lead" ? "Activate leading icon" : "Activate trailing icon") : undefined}
            onKeyDown={handler ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handler(event as unknown as React.MouseEvent<SVGSVGElement>);
              }
            } : undefined}
          />
        );
      }
      return (
        <span
          className={className}
          onClick={
            handler
              ? (e) => {
                  e.stopPropagation();
                  if (!disabled) handler(e as unknown as React.MouseEvent<SVGSVGElement>);
                }
              : undefined
          }
          role={handler ? "button" : undefined}
          tabIndex={handler && !disabled ? 0 : undefined}
          aria-label={handler ? (side === "lead" ? "Activate leading icon" : "Activate trailing icon") : undefined}
          onKeyDown={handler ? (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handler(event as unknown as React.MouseEvent<SVGSVGElement>);
            }
          } : undefined}
        >
          {renderIconSlot(icon)}
        </span>
      );
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setInner(e.target.value);
      onChange?.(e);
      onValueChange?.(e.target.value, e);
    };

    const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (disabled) return;
      if (!isControlled) setInner("");
      if (!isControlled && inputRef.current) inputRef.current.value = "";
      const clearedTarget = createValueOverrideTarget(inputRef.current, "");
      const synthetic = {
        ...e,
        type: "change",
        target: clearedTarget,
        currentTarget: clearedTarget,
      } as unknown as React.ChangeEvent<HTMLInputElement>;
      onChange?.(synthetic);
      onValueChange?.("", synthetic);
    };

    const showClear = !!allowClear && !!currentValue && !disabled;
    const count = currentValue ? currentValue.length : 0;

    return (
      <ComponentThemeBoundary
        component={themeComponent}
        cssPrefix={themeCssPrefix}
        theme={theme}
        rootElement={themeRootElement}
      >
        {(themeState) => {
          const mergedRootStyle = mergeComponentRootStyleWithInstanceStyle(
            themeState.rootStyle,
            style
          );
          const inputElement = (
            <div
              ref={showCount ? undefined : themeRootRef}
              className={wrapCls}
              {...(!showCount ? themeState.rootDataAttributes : null)}
              style={showCount ? themeState.styles.control : mergedRootStyle}
            >
              {renderAffixIcon(leadingIcon, "lead", onLeadingIconClick)}
              {prefix && <span className="input-affix prefix">{prefix}</span>}
              <input
                ref={setInputRef}
                className="input"
                value={isControlled ? value : undefined}
                defaultValue={isControlled ? undefined : defaultValue}
                onChange={handleChange}
                placeholder={placeholder}
                disabled={disabled}
                maxLength={maxLength}
                aria-invalid={ariaInvalid ?? (invalid || undefined)}
                {...rest}
                style={{ ...themeState.styles.input, ...style }}
              />
              {suffix && <span className="input-affix suffix">{suffix}</span>}
              {showClear && (
                <button
                  type="button"
                  className="input-clear"
                  role="button"
                  aria-label="Clear"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleClear}
                >
                  <Icon name="x" size={12} />
                </button>
              )}
              {renderAffixIcon(trailingIcon, "trail", onTrailingIconClick)}
            </div>
          );

          if (!showCount) return inputElement;
          return (
            <div
              ref={themeRootRef}
              className="input-shell"
              {...themeState.rootDataAttributes}
              style={mergedRootStyle}
            >
              {inputElement}
              <div className="input-count" style={themeState.styles.count}>
                {maxLength != null ? `${count} / ${maxLength}` : `${count}`}
              </div>
            </div>
          );
        }}
      </ComponentThemeBoundary>
    );
  }
);
InputBase.displayName = "Input";

export const InputPassword = React.forwardRef<HTMLInputElement, InputPasswordProps>(
  (
    {
      visibilityToggle = true,
      iconRender,
      suffix,
      onValueChange,
      ...rest
    },
    ref
  ) => {
    const [visible, setVisible] = React.useState(false);
    const renderedIcon = iconRender?.(visible);
    const useCustomToggle = visibilityToggle !== false && !!renderedIcon;
    const useDefaultToggle = visibilityToggle !== false && !renderedIcon;

    const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setVisible((v) => !v);
    };

    const toggleNode = useCustomToggle ? (
        <button
          type="button"
          className="input-password-toggle"
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggle}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {renderedIcon}
        </button>
      ) : null;

    return (
      <InputThemeIdentityProvider value={{ component: "InputPassword", cssPrefix: "input" }}>
        <InputBase
          ref={ref}
          {...rest}
          type={visible ? "text" : "password"}
          suffix={toggleNode ? <>{suffix}{toggleNode}</> : suffix}
          trailingIcon={useDefaultToggle ? (visible ? "eyeOff" : "eye") : undefined}
          onTrailingIconClick={useDefaultToggle ? () => setVisible((v) => !v) : undefined}
          onValueChange={onValueChange}
        />
      </InputThemeIdentityProvider>
    );
  }
);
InputPassword.displayName = "Input.Password";

export const Input = InputBase as InputComponent;
Input.Password = InputPassword;
Input.TextArea = Textarea;

export type InputTextAreaProps = TextareaProps;
