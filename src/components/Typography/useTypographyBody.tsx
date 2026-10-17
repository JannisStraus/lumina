import * as React from "react";
import { Icon } from "../Icon";
import { CopyAction } from "./CopyAction";
import { CopyableConfig, EditableConfig, EllipsisConfig, RenderableProps } from "./typographyTypes";
import { toText } from "./typographyUtils";

/** 共享复制、编辑、省略和展开的状态逻辑。 */
export function useTypographyBody(props: RenderableProps) {
  const fallbackText = React.useMemo(
    () => toText(props.children),
    [props.children]
  );

  /* ---- editable state ---- */
  const editable = props.editable;
  const editConf: EditableConfig =
    editable && typeof editable === "object" ? editable : {};
  const triggers = editConf.triggerType ?? ["icon"];
  const isControlledEdit = editConf.editing != null;
  const [editingState, setEditingState] = React.useState(false);
  const editing = isControlledEdit ? editConf.editing! : editingState;

  /** 进入编辑态，并遵循受控/非受控模式。 */
  const startEdit = () => {
    editConf.onStart?.();
    if (!isControlledEdit) setEditingState(true);
  };
  /** 结束编辑态，并遵循受控/非受控模式。 */
  const endEdit = () => {
    editConf.onEnd?.();
    if (!isControlledEdit) setEditingState(false);
  };
  const handleConfirm = (value: string) => {
    if (value !== (editConf.text ?? fallbackText)) editConf.onChange?.(value);
    endEdit();
  };
  const handleCancel = () => {
    editConf.onCancel?.();
    endEdit();
  };

  /* ---- ellipsis state ---- */
  const ellipsis = props.ellipsis;
  const ellConf: EllipsisConfig =
    ellipsis && typeof ellipsis === "object" ? ellipsis : {};
  const rows = Math.max(1, Math.floor(ellConf.rows ?? props.ellipsisRows ?? 1));
  const wantClamp = !!ellipsis;
  const [expanded, setExpanded] = React.useState(false);
  const [truncated, setTruncated] = React.useState(false);
  const elementRef = React.useRef<HTMLElement | null>(null);
  const ellipsisContentRef = React.useRef<HTMLSpanElement | null>(null);

  React.useEffect(() => setExpanded(false), [fallbackText, rows, wantClamp]);

  React.useLayoutEffect(() => {
    const element = ellConf.suffix ? ellipsisContentRef.current : elementRef.current;
    if (!element || !wantClamp || expanded) {
      setTruncated(false);
      return;
    }
    /** 根据真实滚动尺寸判断文本是否被截断。 */
    const measure = () => {
      const next = rows > 1
        ? element.scrollHeight > element.clientHeight + 1
        : element.scrollWidth > element.clientWidth + 1;
      setTruncated(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ellConf.suffix, expanded, fallbackText, rows, wantClamp]);

  /* ---- content ---- */
  let inner: React.ReactNode = props.children;

  if (props.code) inner = <code>{inner}</code>;
  if (props.keyboard) inner = <kbd>{inner}</kbd>;
  if (props.mark) inner = <mark>{inner}</mark>;
  if (props.delete) inner = <del>{inner}</del>;
  if (props.underline) inner = <u>{inner}</u>;
  if (props.strong) inner = <strong>{inner}</strong>;
  if (props.italic) inner = <i>{inner}</i>;

  /* ---- copy node ---- */
  let copyNode: React.ReactNode = null;
  if (props.copyable && !props.disabled) {
    const conf =
      typeof props.copyable === "object" ? props.copyable : ({} as CopyableConfig);
    copyNode = <CopyAction config={conf} fallbackText={fallbackText} />;
  }

  /* ---- edit node ---- */
  let editIconNode: React.ReactNode = null;
  if (editable && !props.disabled && triggers.includes("icon")) {
    const tip = editConf.tooltip ?? "编辑";
    editIconNode = (
      <button
        type="button"
        aria-label={typeof tip === "string" ? tip : "编辑"}
        title={typeof tip === "string" && tip !== "" ? tip : undefined}
        onClick={(e) => {
          e.stopPropagation();
          startEdit();
        }}
        className="typo-action typo-edit"
      >
        {editConf.icon ?? <Icon name="edit" size={12} />}
      </button>
    );
  }

  /* ---- text-trigger edit ---- */
  const textEditTrigger =
    !!editable && !props.disabled && triggers.includes("text") && !editing;
  if (textEditTrigger && props.renderTextTrigger !== false) {
    inner = (
      <span
        className="typo-edit-text-trigger"
        role="button"
        tabIndex={0}
        onClick={() => startEdit()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            startEdit();
          }
        }}
      >
        {inner}
      </span>
    );
  }

  /* ---- clamp / expand ---- */
  let style: React.CSSProperties | undefined = props.style;
  let extraCls: string | undefined;
  if (wantClamp && !expanded) {
    const clampClassName = rows > 1 ? "ellipsis-multi" : "ellipsis";
    if (ellConf.suffix) {
      extraCls = "ellipsis-with-suffix";
      inner = (
        <>
          <span
            ref={ellipsisContentRef}
            className={`typo-ellipsis-content ${clampClassName}`}
            style={rows > 1 ? { WebkitLineClamp: rows } : undefined}
          >
            {inner}
          </span>
          <span className="typo-suffix">{ellConf.suffix}</span>
        </>
      );
    } else {
      extraCls = clampClassName;
      if (rows > 1) {
        style = {
          ...style,
          WebkitLineClamp: rows,
        } as React.CSSProperties;
      }
    }
  } else if (ellConf.suffix) {
    inner = <>{inner}<span className="typo-suffix">{ellConf.suffix}</span></>;
  }

  let expandNode: React.ReactNode = null;
  if (wantClamp && truncated && ellConf.expandable && !expanded) {
    expandNode = (
      <button
        type="button"
        className="typo-expand"
        onClick={(e) => {
          ellConf.onExpand?.(e);
          setExpanded(true);
        }}
      >
        {ellConf.symbol ?? "展开"}
      </button>
    );
  }

  const tooltipContent =
    wantClamp && truncated && !expanded && ellConf.tooltip
      ? ellConf.tooltip === true
        ? fallbackText
        : ellConf.tooltip
      : undefined;

  return {
    editing,
    editConf,
    fallbackText,
    handleConfirm,
    handleCancel,
    startEdit,
    textEditTrigger,
    inner,
    copyNode,
    editIconNode,
    expandNode,
    style,
    extraCls,
    tooltipContent,
    elementRef,
  };
}
