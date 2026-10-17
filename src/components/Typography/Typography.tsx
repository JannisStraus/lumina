import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./Typography.css";
import * as React from "react";
import { Icon, type IconName } from "../Icon";
import {
  withComponentTheme,
  type ComponentThemeProps
} from "../Theme/ComponentTheme";
import { EditableEditor } from "./EditableEditor";
import { EllipsisTooltip } from "./EllipsisTooltip";
import { BaseTypographyProps } from "./typographyTypes";
import { buildClass, composeTypographyRef, getNativeTypographyProps } from "./typographyUtils";
import { useTypographyBody } from "./useTypographyBody";
export type { BaseTypographyProps, CopyableConfig, EditableConfig, EllipsisConfig, TypographyType } from "./typographyTypes";
EllipsisTooltip.displayName = "Typography.EllipsisTooltip";

/* ============================================================================
 * Title (h1–h5)
 * ========================================================================== */

export type TitleLevel = 1 | 2 | 3 | 4 | 5;

export interface TitleProps
  extends BaseTypographyProps,
  Omit<React.HTMLAttributes<HTMLHeadingElement>, keyof BaseTypographyProps> {
  /** Heading level — 1..5. Defaults to 1. */
  level?: TitleLevel;
}

/**
 * `Typography.Title` — semantic heading.
 *
 * @example
 * <Title level={2} copyable>章节标题</Title>
 */
const TitleBase = React.forwardRef<HTMLElement, TitleProps>((props, ref) => {
  const { level = 1, ...rest } = props;
  const body = useTypographyBody({ ...rest, multilineEdit: false });
  const Tag = (`h${level}`) as "h1" | "h2" | "h3" | "h4" | "h5";
  const nativeProps = getNativeTypographyProps(rest as TitleProps & React.HTMLAttributes<HTMLElement>);
  const composedRef = composeTypographyRef(body.elementRef, ref);

  if (body.editing) {
    return (
      <Tag
        {...(nativeProps as React.HTMLAttributes<HTMLHeadingElement>)}
        ref={composedRef as React.Ref<HTMLHeadingElement>}
        className={buildClass(rest, `typo typo-title h${level}`, "editing")}
        style={rest.style}
        aria-disabled={rest.disabled || undefined}
      >
        <EditableEditor
          initial={body.editConf.text ?? body.fallbackText}
          multiline={false}
          maxLength={body.editConf.maxLength}
          autoSize={body.editConf.autoSize}
          enterIcon={body.editConf.enterIcon}
          onConfirm={body.handleConfirm}
          onCancel={body.handleCancel}
        />
      </Tag>
    );
  }

  const element = (
    <Tag
      {...(nativeProps as React.HTMLAttributes<HTMLHeadingElement>)}
      ref={composedRef as React.Ref<HTMLHeadingElement>}
      className={buildClass(rest, `typo typo-title h${level}`, body.extraCls)}
      style={body.style}
      aria-disabled={rest.disabled || undefined}
    >
      {body.inner}
      {body.expandNode}
      {body.copyNode}
      {body.editIconNode}
    </Tag>
  );

  return body.tooltipContent ? (
    <EllipsisTooltip content={body.tooltipContent}>
      {element}
    </EllipsisTooltip>
  ) : element;
});
TitleBase.displayName = "Typography.Title";

export const Title = withComponentTheme(TitleBase, "Title", "typography");

/* ============================================================================
 * Text — inline span
 * ========================================================================== */

export interface TextProps
  extends BaseTypographyProps,
  Omit<React.HTMLAttributes<HTMLElement>, keyof BaseTypographyProps> {
  /** Force the rendered tag (default `<span>`). */
  as?: keyof JSX.IntrinsicElements;
}

/**
 * `Typography.Text` — inline text with semantic / decorative variants.
 *
 * @example
 * <Text type="success" strong>成功</Text>
 * <Text code>npm install</Text>
 * <Text copyable>可复制内容</Text>
 */
const TextBase = React.forwardRef<HTMLElement, TextProps>((props, ref) => {
  const { as = "span", ...rest } = props;
  const body = useTypographyBody({ ...rest, multilineEdit: false });
  const Tag = as as "span";
  const nativeProps = getNativeTypographyProps(rest as TextProps & React.HTMLAttributes<HTMLElement>);
  const composedRef = composeTypographyRef(body.elementRef, ref);

  if (body.editing) {
    return (
      <Tag
        {...nativeProps}
        ref={composedRef as React.Ref<HTMLSpanElement>}
        className={buildClass(rest, "typo typo-text", "editing")}
        style={rest.style}
        aria-disabled={rest.disabled || undefined}
      >
        <EditableEditor
          initial={body.editConf.text ?? body.fallbackText}
          multiline={false}
          maxLength={body.editConf.maxLength}
          autoSize={body.editConf.autoSize}
          enterIcon={body.editConf.enterIcon}
          onConfirm={body.handleConfirm}
          onCancel={body.handleCancel}
        />
      </Tag>
    );
  }

  const element = (
    <Tag
      {...nativeProps}
      ref={composedRef as React.Ref<HTMLSpanElement>}
      className={buildClass(rest, "typo typo-text", body.extraCls)}
      style={body.style}
      aria-disabled={rest.disabled || undefined}
    >
      {body.inner}
      {body.expandNode}
      {body.copyNode}
      {body.editIconNode}
    </Tag>
  );

  return body.tooltipContent ? (
    <EllipsisTooltip content={body.tooltipContent}>
      {element}
    </EllipsisTooltip>
  ) : element;
});
TextBase.displayName = "Typography.Text";

export const Text = withComponentTheme(TextBase, "Text", "typography");

/* ============================================================================
 * Paragraph — block <p>
 * ========================================================================== */

export interface ParagraphProps
  extends BaseTypographyProps,
  Omit<React.HTMLAttributes<HTMLParagraphElement>, keyof BaseTypographyProps> { }

/**
 * `Typography.Paragraph` — block paragraph with the same decorations as `Text`.
 *
 * @example
 * <Paragraph ellipsis={{ rows: 3, expandable: true }}>{long}</Paragraph>
 */
const ParagraphBase = React.forwardRef<HTMLParagraphElement, ParagraphProps>(
  (props, ref) => {
    const body = useTypographyBody({ ...props, multilineEdit: true });
    const nativeProps = getNativeTypographyProps(props as ParagraphProps & React.HTMLAttributes<HTMLElement>);
    const composedRef = composeTypographyRef(body.elementRef, ref);

    if (body.editing) {
      return (
        <p
          {...(nativeProps as React.HTMLAttributes<HTMLParagraphElement>)}
          ref={composedRef as React.Ref<HTMLParagraphElement>}
          className={buildClass(props, "typo typo-paragraph", "editing")}
          style={props.style}
          aria-disabled={props.disabled || undefined}
        >
          <EditableEditor
            initial={body.editConf.text ?? body.fallbackText}
            multiline
            maxLength={body.editConf.maxLength}
            autoSize={body.editConf.autoSize ?? true}
            onConfirm={body.handleConfirm}
            onCancel={body.handleCancel}
          />
        </p>
      );
    }

    const element = (
      <p
        {...(nativeProps as React.HTMLAttributes<HTMLParagraphElement>)}
        ref={composedRef as React.Ref<HTMLParagraphElement>}
        className={buildClass(props, "typo typo-paragraph", body.extraCls)}
        style={body.style}
        aria-disabled={props.disabled || undefined}
      >
        {body.inner}
        {body.expandNode}
        {body.copyNode}
        {body.editIconNode}
      </p>
    );

    return body.tooltipContent ? (
      <EllipsisTooltip content={body.tooltipContent}>
        {element}
      </EllipsisTooltip>
    ) : element;
  }
);
ParagraphBase.displayName = "Typography.Paragraph";

export const Paragraph = withComponentTheme(
  ParagraphBase,
  "Paragraph",
  "typography"
);

/* ============================================================================
 * Link — anchor
 * ========================================================================== */

export interface LinkProps
  extends BaseTypographyProps,
  Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    keyof BaseTypographyProps | "type"
  > {
  href?: string;
  /** Add the leading external icon. */
  external?: boolean;
  /** Override the external icon. */
  externalIcon?: IconName;
}

/**
 * `Typography.Link` — styled `<a>` that participates in the same decoration
 * system as `Text`. Adds a small `arrow` for `external` links.
 *
 * @example
 * <Link href="https://example.com" external>外部链接</Link>
 */
const LinkBase = React.forwardRef<HTMLAnchorElement, LinkProps>(
  (props, ref) => {
    const {
      type,
      disabled,
      mark,
      code,
      keyboard,
      underline,
      delete: del,
      strong,
      italic,
      copyable,
      editable,
      ellipsis,
      className,
      style,
      children,
      external,
      externalIcon = "arrowRight",
      target,
      rel,
      href,
      tabIndex,
      onClick: anchorOnClick,
      onKeyDown: anchorOnKeyDown,
      ...anchorRest
    } = props;
    const body = useTypographyBody({
      type,
      disabled,
      mark,
      code,
      keyboard,
      underline,
      delete: del,
      strong,
      italic,
      copyable,
      editable,
      ellipsis,
      className,
      style,
      children,
      renderTextTrigger: false,
    });

    const safeRel =
      target === "_blank" ? rel ?? "noopener noreferrer" : rel;
    const composedRef = composeTypographyRef(body.elementRef, ref);

    if (body.editing) {
      return (
        <span className="typo-link-group typo-link-editing-group">
          <a
            {...anchorRest}
            ref={composedRef as React.Ref<HTMLAnchorElement>}
            className={[className, "typo-link-editing-anchor"].filter(Boolean).join(" ")}
            style={style}
            tabIndex={-1}
            aria-hidden="true"
            aria-disabled={disabled || undefined}
            onClick={(event) => event.preventDefault()}
          />
          <span
            className={buildClass(
              { ...props, className: "" },
              "typo typo-link",
              "editing typo-link-editor-shell"
            )}
            style={style}
          >
            <EditableEditor
              initial={body.editConf.text ?? body.fallbackText}
              multiline={false}
              maxLength={body.editConf.maxLength}
              autoSize={body.editConf.autoSize}
              enterIcon={body.editConf.enterIcon}
              onConfirm={body.handleConfirm}
              onCancel={body.handleCancel}
            />
          </span>
        </span>
      );
    }

    const linkExtraClass = [
      body.extraCls,
      body.textEditTrigger && "typo-edit-text-trigger",
    ].filter(Boolean).join(" ");
    const element = (
      <a
        {...anchorRest}
        ref={composedRef as React.Ref<HTMLAnchorElement>}
        className={buildClass(props, "typo typo-link", linkExtraClass)}
        style={body.style}
        href={disabled ? undefined : href}
        target={disabled ? undefined : target}
        rel={safeRel}
        tabIndex={disabled ? -1 : tabIndex}
        aria-disabled={disabled || undefined}
        onClick={(e) => {
          if (disabled) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          if (body.textEditTrigger) {
            e.preventDefault();
            e.stopPropagation();
            body.startEdit();
            return;
          }
          anchorOnClick?.(e);
        }}
        onKeyDown={(event) => {
          if (disabled) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          anchorOnKeyDown?.(event);
          if (
            !event.defaultPrevented &&
            body.textEditTrigger &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            event.stopPropagation();
            body.startEdit();
          }
        }}
      >
        {body.inner}
        {external && (
          <span className="typo-link-ext" aria-hidden>
            <Icon name={externalIcon} size={12} />
          </span>
        )}
      </a>
    );

    const linkedElement = body.tooltipContent ? (
      <EllipsisTooltip content={body.tooltipContent}>
        {element}
      </EllipsisTooltip>
    ) : element;

    if (!body.expandNode && !body.copyNode && !body.editIconNode) {
      return linkedElement;
    }
    return (
      <span className="typo-link-group">
        {linkedElement}
        {body.expandNode}
        {body.copyNode}
        {body.editIconNode}
      </span>
    );
  }
);
LinkBase.displayName = "Typography.Link";

export const Link = withComponentTheme(LinkBase, "Link", "typography");

/* ============================================================================
 * Typography wrapper (article-style block)
 * ========================================================================== */

export interface TypographyProps
  extends React.HTMLAttributes<HTMLElement>,
  ComponentThemeProps {
  children?: React.ReactNode;
}

interface TypographyComponent
  extends React.ForwardRefExoticComponent<
    TypographyProps & React.RefAttributes<HTMLElement>
  > {
  Title: typeof Title;
  Text: typeof Text;
  Paragraph: typeof Paragraph;
  Link: typeof Link;
}

/**
 * `Typography` — optional article-style wrapper that applies consistent
 * vertical rhythm to its `Title` / `Paragraph` / `Text` / `Link` children.
 *
 * @example
 * <Typography>
 *   <Typography.Title level={2}>标题</Typography.Title>
 *   <Typography.Paragraph>段落…</Typography.Paragraph>
 * </Typography>
 */
const TypographyRoot = React.forwardRef<HTMLElement, TypographyProps>(
  ({ className = "", children, ...rest }, ref) => (
    <article
      ref={ref}
      className={`typo-root ${className}`}
      {...(rest as React.HTMLAttributes<HTMLElement>)}
    >
      {children}
    </article>
  )
);
TypographyRoot.displayName = "Typography";

const ThemedTypography = withComponentTheme(
  TypographyRoot,
  "Typography",
  "typography"
);

export const Typography = ThemedTypography as TypographyComponent;
Typography.Title = Title;
Typography.Text = Text;
Typography.Paragraph = Paragraph;
Typography.Link = Link;