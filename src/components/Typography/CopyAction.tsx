import * as React from "react";
import { Icon } from "../Icon";
import { CopyableConfig } from "./typographyTypes";

/** 管理异步复制结果和提示状态。 */
export const CopyAction: React.FC<{
  config: CopyableConfig;
  fallbackText: string;
}> = ({ config, fallbackText }) => {
  const [status, setStatus] = React.useState<"idle" | "copied" | "error">("idle");
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
    };
  }, []);

  /** 执行复制，并仅在浏览器确认成功后触发成功回调。 */
  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const text = config.text ?? fallbackText;
    try {
      await writeTypographyClipboard(text, config.format ?? "text/plain");
      config.onCopy?.(event);
      setStatus("copied");
    } catch (error) {
      config.onCopyError?.(error);
      setStatus("error");
    }
    if (timerRef.current != null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus("idle"), 2400);
  };

  const [defIcon, doneIcon] = config.icon ?? [
    <Icon key="def" name="copy" size={12} />,
    <Icon key="done" name="check" size={12} />,
  ];
  const tipText =
    config.tooltips === false
      ? undefined
      : status === "error"
        ? "复制失败"
        : Array.isArray(config.tooltips)
          ? status === "copied"
            ? config.tooltips[1]
            : config.tooltips[0]
          : status === "copied"
            ? "已复制"
            : "复制";

  return (
    <button
      type="button"
      aria-label={typeof tipText === "string" ? tipText : "复制"}
      title={typeof tipText === "string" ? tipText : undefined}
      onClick={(event) => void handleCopy(event)}
      className={`typo-action typo-copy ${status}`}
    >
      {status === "copied" ? doneIcon : defIcon}
    </button>
  );
};

/* ---------- Copy button ---------- */

/** 使用现代 Clipboard API 写入文本，并在不可用时回退到选区复制。 */
async function writeTypographyClipboard(
  text: string,
  format: NonNullable<CopyableConfig["format"]>
): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    if (
      format === "text/html" &&
      navigator.clipboard.write &&
      typeof ClipboardItem !== "undefined"
    ) {
      await navigator.clipboard.write([
        new ClipboardItem({ "text/html": new Blob([text], { type: "text/html" }) }),
      ]);
      return;
    }
    if (navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  }
  if (typeof document === "undefined") throw new Error("Clipboard is unavailable");
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.inset = "-9999px auto auto -9999px";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand?.("copy") ?? false;
  textarea.remove();
  if (!copied) throw new Error("Clipboard write failed");
}