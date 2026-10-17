import * as React from "react";
import { createPortal } from "react-dom";
import { useOverlayLayer } from "../../utils/overlayStack";
import { usePortalContainer } from "../../utils/portal";
import { useFloating } from "../../utils/useFloating";
import {
  useComponentPortalTheme
} from "../Theme/ComponentTheme";
import { assignRef } from "./typographyUtils";

/** 为被截断文本挂载逻辑关联的提示浮层。 */
export const EllipsisTooltip = React.forwardRef<
  HTMLElement,
  { content: React.ReactNode; children: React.ReactElement }
>(({ content, children }, forwardedRef) => {
  const [open, setOpen] = React.useState(false);
  const tooltipId = React.useId();
  const portalContainer = usePortalContainer();
  const portalTheme = useComponentPortalTheme([
    "Typography",
    "Title",
    "Text",
    "Paragraph",
    "Link",
  ]);
  const openTimerRef = React.useRef<number | undefined>();
  const closeTimerRef = React.useRef<number | undefined>();
  const childRef = (children as React.ReactElement & { ref?: React.Ref<HTMLElement> }).ref;
  const {
    triggerRef,
    floatingRef,
    floatingStyle,
    placement,
    zIndex: tooltipZIndex,
  } = useFloating<HTMLElement, HTMLDivElement>({
    open,
    placement: "top",
    panelWidth: 360,
    panelHeight: 96,
    alignCross: "center",
  });
  useOverlayLayer({
    open: open && portalContainer != null,
    containerRef: floatingRef,
    ownerRef: triggerRef,
    zIndex: tooltipZIndex,
    onEscape: () => setOpen(false),
  });

  React.useEffect(() => {
    return () => {
      window.clearTimeout(openTimerRef.current);
      window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const show = React.useCallback(() => {
    window.clearTimeout(closeTimerRef.current);
    if (open || openTimerRef.current != null) return;
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = undefined;
      setOpen(true);
    }, 250);
  }, [open]);

  const hide = React.useCallback(() => {
    window.clearTimeout(openTimerRef.current);
    openTimerRef.current = undefined;
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setOpen(false), 300);
  }, []);

  const setTriggerRef = React.useCallback(
    (node: HTMLElement | null) => {
      (triggerRef as React.MutableRefObject<HTMLElement | null>).current = node;
      assignRef(forwardedRef, node);
      assignRef(childRef, node);
    },
    [childRef, forwardedRef, triggerRef]
  );

  const childProps = children.props as {
    onMouseEnter?: React.MouseEventHandler<HTMLElement>;
    onMouseOver?: React.MouseEventHandler<HTMLElement>;
    onMouseMove?: React.MouseEventHandler<HTMLElement>;
    onMouseLeave?: React.MouseEventHandler<HTMLElement>;
    onPointerEnter?: React.PointerEventHandler<HTMLElement>;
    onPointerMove?: React.PointerEventHandler<HTMLElement>;
    onPointerLeave?: React.PointerEventHandler<HTMLElement>;
    onFocus?: React.FocusEventHandler<HTMLElement>;
    onBlur?: React.FocusEventHandler<HTMLElement>;
    "aria-describedby"?: string;
  };

  return (
    <>
      {React.cloneElement(children, {
        ref: setTriggerRef,
        "aria-describedby": open
          ? [childProps["aria-describedby"], tooltipId].filter(Boolean).join(" ")
          : childProps["aria-describedby"],
        onMouseEnter: (event: React.MouseEvent<HTMLElement>) => {
          childProps.onMouseEnter?.(event);
          show();
        },
        onMouseOver: (event: React.MouseEvent<HTMLElement>) => {
          childProps.onMouseOver?.(event);
          show();
        },
        onMouseMove: (event: React.MouseEvent<HTMLElement>) => {
          childProps.onMouseMove?.(event);
          show();
        },
        onMouseLeave: (event: React.MouseEvent<HTMLElement>) => {
          childProps.onMouseLeave?.(event);
          hide();
        },
        onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
          childProps.onPointerEnter?.(event);
          show();
        },
        onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
          childProps.onPointerMove?.(event);
          show();
        },
        onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
          childProps.onPointerLeave?.(event);
          hide();
        },
        onFocus: (event: React.FocusEvent<HTMLElement>) => {
          childProps.onFocus?.(event);
          show();
        },
        onBlur: (event: React.FocusEvent<HTMLElement>) => {
          childProps.onBlur?.(event);
          hide();
        },
      })}
      {open && portalContainer &&
        createPortal(
          <div
            id={tooltipId}
            ref={floatingRef}
            className={`typo-ellipsis-tooltip ${placement}`}
            {...portalTheme.dataAttributes}
            style={{ ...floatingStyle, ...portalTheme.style, ...portalTheme.styles.popup }}
            role="tooltip"
            onMouseEnter={show}
            onMouseMove={show}
            onMouseLeave={hide}
            onPointerEnter={show}
            onPointerMove={show}
            onPointerLeave={hide}
          >
            {content}
          </div>,
          portalContainer
        )}
    </>
  );
});
