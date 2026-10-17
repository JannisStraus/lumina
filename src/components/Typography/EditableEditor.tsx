import * as React from "react";
import { Icon } from "../Icon";
import { EditableConfig } from "./typographyTypes";

/** 管理输入、确认与取消编辑。 */
/* ---------- Edit affordance + inline editor ---------- */

export const EditableEditor: React.FC<{
  initial: string;
  multiline: boolean;
  maxLength?: number;
  autoSize?: EditableConfig["autoSize"];
  /** 单行编辑器的确认按钮内容。 */
  enterIcon?: React.ReactNode;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}> = ({ initial, multiline, maxLength, autoSize, enterIcon, onConfirm, onCancel }) => {
  const [value, setValue] = React.useState(initial);
  const ref = React.useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const groupRef = React.useRef<HTMLSpanElement>(null);
  const finishedRef = React.useRef(false);

  React.useEffect(() => {
    const el = ref.current;
    if (el) {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    }
  }, []);

  React.useEffect(() => {
    setValue(initial);
    finishedRef.current = false;
  }, [initial]);

  const resize = React.useCallback(() => {
    const el = ref.current as HTMLTextAreaElement | null;
    if (!el || !multiline || !autoSize) return;
    el.style.height = "auto";
    const computed = window.getComputedStyle(el);
    const lineHeight = parseFloat(computed.lineHeight) || 20;
    const padding =
      parseFloat(computed.paddingTop) + parseFloat(computed.paddingBottom);
    const bounds = typeof autoSize === "object" ? autoSize : {};
    const min = (bounds.minRows ?? 1) * lineHeight + padding;
    const max = bounds.maxRows ? bounds.maxRows * lineHeight + padding : Infinity;
    const next = Math.min(Math.max(el.scrollHeight, min), max);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
  }, [autoSize, multiline]);

  React.useEffect(() => {
    resize();
  }, [value, resize]);

  /** 确认当前编辑值，并阻止随后 blur 重复触发取消。 */
  const confirm = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      onConfirm(value);
    } finally {
      finishedRef.current = false;
    }
  };

  /** 取消当前编辑，并阻止随后 blur 重复触发。 */
  const cancel = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      onCancel();
    } finally {
      finishedRef.current = false;
    }
  };

  /** 仅在焦点真正离开编辑器组合时取消编辑。 */
  const handleGroupBlur = (event: React.FocusEvent<HTMLSpanElement>) => {
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && groupRef.current?.contains(nextTarget)) return;
    cancel();
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>
  ) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cancel();
      return;
    }
    if (e.key === "Enter" && (!multiline || (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      confirm();
    }
  };

  const common = {
    ref: ref as never,
    value,
    maxLength,
    className: "typo-editor",
    onChange: (
      e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>
    ) => setValue(e.target.value),
    onKeyDown: handleKeyDown,
  } as const;

  const editor = multiline ? (
    <textarea rows={1} {...common} />
  ) : (
    <input type="text" {...common} />
  );
  const resolvedEnterIcon = enterIcon === undefined
    ? <Icon name="check" size={12} />
    : enterIcon;
  const showEnterAction =
    !multiline && resolvedEnterIcon !== null && resolvedEnterIcon !== false;

  return (
    <span ref={groupRef} className="typo-editor-wrap" onBlur={handleGroupBlur}>
      {editor}
      {showEnterAction && (
        <button
          type="button"
          className="typo-action typo-enter"
          aria-label="确认编辑"
          title="确认编辑"
          onMouseDown={(event) => event.preventDefault()}
          onClick={confirm}
        >
          {resolvedEnterIcon}
        </button>
      )}
    </span>
  );
};
