import * as React from "react";
import { warnDeprecated } from "../../utils/deprecation";
import { BaseTypographyProps } from "./typographyTypes";

/** 递归提取节点的纯文本，用于复制和编辑。 */
/* ============================================================================
 * Internals
 * ========================================================================== */

export function toText(node: React.ReactNode): string {
  if (node == null || node === false) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(toText).join("");
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return toText(props.children);
  }
  return "";
}

/** 合并文字语义色、状态与调用方类名。 */
export function buildClass(props: BaseTypographyProps, base: string, extra?: string) {
  if (props.type !== undefined) warnDeprecated("Typography", "type", "tone");
  return [
    base,
    props.tone ?? props.type,
    props.disabled && "disabled",
    props.mark && "mark",
    props.code && "code",
    props.keyboard && "kbd",
    props.underline && "underline",
    props.delete && "del",
    props.strong && "strong",
    props.italic && "italic",
    extra,
    props.className,
  ]
    .filter(Boolean)
    .join(" ");
}

/** 兼容函数 ref 与对象 ref。 */
export function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(value);
    return;
  }
  (ref as React.MutableRefObject<T | null>).current = value;
}

/** 从排版组件属性中剥离视觉/行为属性，保留原生 DOM 属性。 */
export function getNativeTypographyProps(
  props: BaseTypographyProps & React.HTMLAttributes<HTMLElement>
): React.HTMLAttributes<HTMLElement> {
  const {
    type: _type,
    tone: _tone,
    disabled: _disabled,
    mark: _mark,
    code: _code,
    keyboard: _keyboard,
    underline: _underline,
    delete: _delete,
    strong: _strong,
    italic: _italic,
    copyable: _copyable,
    editable: _editable,
    ellipsis: _ellipsis,
    className: _className,
    style: _style,
    children: _children,
    ...nativeProps
  } = props;
  return nativeProps;
}

/** 合并内部测量 ref 与消费者 ref。 */
export function composeTypographyRef<T extends HTMLElement>(
  internalRef: React.MutableRefObject<HTMLElement | null>,
  forwardedRef: React.ForwardedRef<T>
): React.RefCallback<T> {
  return (node) => {
    internalRef.current = node;
    assignRef(forwardedRef, node);
  };
}
