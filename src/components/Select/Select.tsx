import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./Select.css";
import * as React from "react";
import { createPortal } from "react-dom";
import { Icon, renderIconSlot, type IconSlot } from "../Icon";
import { Tag } from "../Tag";
import { useResponsiveTags } from "./useResponsiveTags";
import { useFloating } from "../../utils/useFloating";
import { usePortalContainer } from "../../utils/portal";
import { useOverlayLayer } from "../../utils/overlayStack";
import {
  InternalComponentThemePart,
  useComponentPortalTheme,
  withComponentTheme,
  type ComponentThemeProps,
} from "../Theme/ComponentTheme";

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: React.ReactNode;
  /** Searchable text — used by default filter when `label` isn't a string. */
  text?: string;
  /** 复杂标签或 optionRender 使用的独立可访问名称。 */
  ariaLabel?: string;
  /** Secondary line shown beneath the label. */
  description?: React.ReactNode;
  /** Leading icon. Accepts a built-in icon name or custom React node. */
  icon?: IconSlot;
  /** 选项尾部的独立内容或操作，例如收藏按钮。 */
  extra?: React.ReactNode;
  disabled?: boolean;
}

export interface SelectOptionGroup<T extends string | number = string> {
  /** Group heading. */
  label: React.ReactNode;
  options: SelectOption<T>[];
  /** 是否稳定提升到菜单顶部。 */
  pinned?: boolean;
}

export type SelectItem<T extends string | number = string> =
  | SelectOption<T>
  | SelectOptionGroup<T>;

export type SelectFilterOption<T extends string | number = string> =
  | boolean
  | ((input: string, option: SelectOption<T>) => boolean);

/** 自定义选项内容渲染时可用的状态。 */
export interface SelectOptionRenderInfo {
  index: number;
  selected: boolean;
  active: boolean;
}

/** 自定义选项尾部内容时可用的置顶与禁用状态。 */
export interface SelectOptionExtraRenderInfo extends SelectOptionRenderInfo {
  disabled: boolean;
  groupPinned: boolean;
}

/** 自定义已选内容渲染时可用的状态。 */
export interface SelectSelectedRenderInfo<T extends string | number = string> {
  value: T;
  multiple: boolean;
}

export type SelectSingleChangeHandler<T extends string | number = string> = {
  bivarianceHack(value: any): void;
}["bivarianceHack"];

export type SelectMultiChangeHandler<T extends string | number = string> = {
  bivarianceHack(value: T[]): void;
}["bivarianceHack"];

const isGroup = <T extends string | number>(
  it: SelectItem<T>
): it is SelectOptionGroup<T> => Array.isArray((it as SelectOptionGroup<T>).options);

interface BaseSelectProps<T extends string | number = string>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue">,
    ComponentThemeProps {
  /** Flat or mixed (groups + options) item list. */
  options: SelectItem<T>[];
  placeholder?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  /** Show invalid (red) ring. */
  invalid?: boolean;
  /** Show a small × to clear the selection (single mode) or all selections (multi). */
  clearable?: boolean;
  /** Alias for `clearable`. */
  allowClear?: boolean | { clearIcon?: React.ReactNode };
  /** 在选择框本体内启用单选或多选搜索。 */
  searchable?: boolean;
  /** Alias for `searchable`. */
  showSearch?: boolean;
  /** 受控搜索词；外部更新不会触发 onSearch。 */
  searchValue?: string;
  /** 非受控搜索词初始值。 */
  defaultSearchValue?: string;
  /** 搜索词发生交互变化时触发，适合由业务层发起远程请求。 */
  onSearch?: (value: string) => void;
  /** Custom filter — defaults to label/text/value substring match. */
  filterOption?: SelectFilterOption<T>;
  /** Field used by the default filter. */
  optionFilterProp?: "label" | "value" | "text" | string;
  /** Show spinner instead of options. */
  loading?: boolean;
  /** Custom empty content when no options match. */
  emptyContent?: React.ReactNode;
  /** 自定义菜单内的完整选项内容；选择标记仍由 Select 负责。 */
  optionRender?: (option: SelectOption<T>, info: SelectOptionRenderInfo) => React.ReactNode;
  /** 自定义选项尾部的独立内容或操作；不会触发该选项的选择行为。 */
  optionExtraRender?: (option: SelectOption<T>, info: SelectOptionExtraRenderInfo) => React.ReactNode;
  /** 自定义触发器中的紧凑已选内容，避免复用复杂的 option 内容。 */
  selectedRender?: (option: SelectOption<T>, info: SelectSelectedRenderInfo<T>) => React.ReactNode;
  /** 菜单选项滚动区域的最大高度。 */
  listHeight?: number;
  /** Portal 菜单的额外内联样式，可覆盖宽度或高度。 */
  popupStyle?: React.CSSProperties;
  /** 按当前选择动态禁用候选项；静态 disabled 仍然优先。 */
  getOptionDisabled?: (option: SelectOption<T>, selectedValues: readonly T[]) => boolean;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** Class for the popped-out menu. */
  menuClassName?: string;
  /** Alias for `menuClassName`. */
  popupClassName?: string;
  /** Additional alias for `menuClassName`. */
  dropdownClassName?: string;
}

export interface SingleSelectProps<T extends string | number = string> extends BaseSelectProps<T> {
  multiple?: false;
  value?: T;
  defaultValue?: T;
  onChange?: SelectSingleChangeHandler<T>;
  /** Fired when user clears the selection via the × button. */
  onClear?: () => void;
}

/** 多选模式的选值、标签展示和数量限制配置。 */
export interface MultiSelectProps<T extends string | number = string> extends BaseSelectProps<T> {
  multiple: true;
  value?: T[];
  defaultValue?: T[];
  onChange?: SelectMultiChangeHandler<T>;
  /** Fired when user clears all selections via the × button. */
  onClear?: () => void;
  /**
   * 显示的标签数量；responsive 按实际可用宽度折叠为 +N，保持单行且不改变选值。
   * @example <Select multiple maxTagCount="responsive" options={options} />
   */
  maxTagCount?: number | "responsive";
  /** 多选允许的最大选择数；达到上限后禁用尚未选中的候选项。 */
  maxCount?: number;
}

export type SelectProps<T extends string | number = string> =
  | SingleSelectProps<T>
  | MultiSelectProps<T>;

const flatten = <T extends string | number>(items: SelectItem<T>[]): SelectOption<T>[] =>
  items.flatMap((it) => (isGroup(it) ? it.options : [it]));

/** 将置顶分组稳定提升到菜单首部，其他项目继续保持原始顺序。 */
const prioritizePinnedGroups = <T extends string | number>(
  items: SelectItem<T>[]
): SelectItem<T>[] => {
  const pinnedGroups: SelectOptionGroup<T>[] = [];
  const remainingItems: SelectItem<T>[] = [];
  items.forEach((item) => {
    if (isGroup(item) && item.pinned) pinnedGroups.push(item);
    else remainingItems.push(item);
  });
  return pinnedGroups.length > 0 ? [...pinnedGroups, ...remainingItems] : items;
};

const defaultFilter = <T extends string | number>(
  input: string,
  opt: SelectOption<T>,
  optionFilterProp?: string
): boolean => {
  const q = input.toLowerCase();
  const propValue = optionFilterProp
    ? (opt as unknown as Record<string, unknown>)[optionFilterProp]
    : undefined;
  const txt =
    propValue != null
      ? String(propValue)
      : opt.text ?? (typeof opt.label === "string" ? opt.label : String(opt.value));
  return txt.toLowerCase().includes(q);
};

/** 以半角字符为一格、宽字符为两格估算框内搜索词宽度。 */
const getSearchInputDisplayWidth = (value: string): number =>
  Array.from(value).reduce(
    (width, character) => width + ((character.codePointAt(0) ?? 0) > 0xff ? 2 : 1),
    0
  );

/** 为复杂 Select 选项返回稳定的读屏名称。 */
const getOptionAriaLabel = <T extends string | number>(
  option: SelectOption<T>
): string | undefined => {
  if (option.ariaLabel) return option.ariaLabel;
  if (typeof option.label === "string" || typeof option.label === "number") {
    return undefined;
  }
  return option.text ?? String(option.value);
};

type SelectComponent = {
  <T extends string | number = string>(props: SingleSelectProps<T> & React.RefAttributes<HTMLDivElement>): React.ReactElement;
  <T extends string | number = string>(props: MultiSelectProps<T> & React.RefAttributes<HTMLDivElement>): React.ReactElement;
};

/** 渲染兼容单选、多选和框内搜索的选择器。 */
const SelectInner = <T extends string | number = string>(
  props: SelectProps<T>,
  forwardedRef: React.ForwardedRef<HTMLDivElement>
): React.ReactElement => {
  const {
    options,
    placeholder = "请选择…",
    disabled,
    size = "md",
    invalid,
    clearable,
    allowClear,
    searchable,
    showSearch,
    searchValue: searchValueProp,
    defaultSearchValue,
    onSearch,
    filterOption,
    optionFilterProp,
    loading,
    emptyContent,
    optionRender,
    optionExtraRender,
    selectedRender,
    listHeight = 260,
    popupStyle,
    getOptionDisabled,
    open: openProp,
    defaultOpen,
    onOpenChange,
    className = "",
    menuClassName = "",
    popupClassName = "",
    dropdownClassName = "",
    onKeyDown: onRootKeyDown,
    onBlur: onRootBlur,
    tabIndex: triggerTabIndex,
    id: fieldId,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    "aria-labelledby": ariaLabelledBy,
    "aria-label": ariaLabel,
    "aria-required": ariaRequired,
    multiple,
    value: _value,
    defaultValue: _defaultValue,
    onChange: _selectionChange,
    onClear: _onClear,
    maxTagCount,
    maxCount,
    ...rest
  } = props as SelectProps<T> & {
    onClear?: () => void;
    maxTagCount?: number | "responsive";
    maxCount?: number;
  };
  const isMulti = multiple === true;
  const responsiveTags = isMulti && maxTagCount === "responsive";
  const mergedClearable = clearable ?? !!allowClear;
  const mergedClearIcon = typeof allowClear === "object" ? allowClear.clearIcon : undefined;
  const mergedSearchable = searchable ?? !!showSearch;
  const mergedListHeight = Number.isFinite(listHeight) && listHeight > 0 ? listHeight : 260;
  const mergedMenuClassName = [menuClassName, popupClassName, dropdownClassName]
    .filter(Boolean)
    .join(" ");

  const [innerSingle, setInnerSingle] = React.useState<T | undefined>(
    !isMulti ? (props as SingleSelectProps<T>).defaultValue : undefined
  );
  const [innerMulti, setInnerMulti] = React.useState<T[]>(
    isMulti && Array.isArray((props as MultiSelectProps<T>).defaultValue)
      ? (props as MultiSelectProps<T>).defaultValue!
      : []
  );
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen ?? false);
  const [innerSearchValue, setInnerSearchValue] = React.useState(defaultSearchValue ?? "");
  const [activeIdx, setActiveIdx] = React.useState(-1);

  const searchRef = React.useRef<HTMLInputElement>(null);
  const portalContainer = usePortalContainer();
  const portalTheme = useComponentPortalTheme([
    "Select",
    "Pagination",
    "Table",
    "TablePro",
  ]);
  const themedPopupStyle = portalTheme.styles.popup;
  const hasCustomPopupWidth = [themedPopupStyle, popupStyle].some(
    (styleValue) =>
      styleValue?.width != null ||
      styleValue?.minWidth != null ||
      styleValue?.maxWidth != null
  );
  const resolvedPopupWidth = popupStyle?.width ?? themedPopupStyle?.width;
  const listboxId = React.useId();

  const openControlled = openProp !== undefined;
  const requestedOpen = openControlled ? openProp! : innerOpen;
  const open = !disabled && requestedOpen;
  const requestedOpenRef = React.useRef(requestedOpen);
  requestedOpenRef.current = requestedOpen;
  const searchControlled = searchValueProp !== undefined;
  const searchValue = searchControlled ? searchValueProp : innerSearchValue;
  const hasInlineSearch = mergedSearchable;
  const showsInlineSearchInput = hasInlineSearch && (isMulti || open);

  /** 提交一次搜索词变化，受控模式只通知调用方而不越权写入内部事实来源。 */
  const updateSearchValue = React.useCallback((nextValue: string) => {
    if (!searchControlled) setInnerSearchValue(nextValue);
    onSearch?.(nextValue);
  }, [onSearch, searchControlled]);

  /** 关闭浮层时沿用既有清空语义，并把实际变化同步给远程搜索调用方。 */
  const resetSearchValue = React.useCallback(() => {
    if (!searchValue) return;
    if (!searchControlled) setInnerSearchValue("");
    onSearch?.("");
  }, [onSearch, searchControlled, searchValue]);

  /** 请求切换浮层开关，并统一处理关闭时的搜索词复位。 */
  const setOpen = React.useCallback((nextOpen: boolean) => {
    if (disabled && nextOpen) return;
    if (nextOpen === requestedOpenRef.current) return;
    requestedOpenRef.current = nextOpen;
    if (!openControlled) setInnerOpen(nextOpen);
    onOpenChange?.(nextOpen);
    if (!nextOpen) resetSearchValue();
  }, [disabled, onOpenChange, openControlled, resetSearchValue]);

  React.useEffect(() => {
    if (!disabled || openControlled || !innerOpen) return;
    setInnerOpen(false);
    onOpenChange?.(false);
  }, [disabled, innerOpen, onOpenChange, openControlled]);

  const { triggerRef, floatingRef: menuRef, floatingStyle, zIndex: menuZIndex } = useFloating<HTMLDivElement, HTMLDivElement>({
    open,
    placement: "bottom",
    matchTriggerWidth: !hasCustomPopupWidth,
    panelWidth: typeof resolvedPopupWidth === "number" ? resolvedPopupWidth : 360,
    panelHeight: mergedListHeight + 12,
  });

  useOverlayLayer({
    open: open && portalContainer != null,
    containerRef: menuRef,
    ownerRef: triggerRef,
    zIndex: menuZIndex,
    onEscape: () => setOpen(false),
    restoreFocus: true,
  });

  const setTriggerRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      (triggerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef, triggerRef]
  );

  const singleControlled = !isMulti && (props as SingleSelectProps<T>).value !== undefined;
  const multiControlled = isMulti && (props as MultiSelectProps<T>).value !== undefined;

  const singleValue = singleControlled ? (props as SingleSelectProps<T>).value : innerSingle;
  const controlledMultiValue = (props as MultiSelectProps<T>).value;
  const multiValue = multiControlled
    ? (Array.isArray(controlledMultiValue) ? controlledMultiValue : [])
    : innerMulti;
  const selectedValues = React.useMemo<readonly T[]>(
    () => isMulti ? multiValue : singleValue !== undefined ? [singleValue] : [],
    [isMulti, multiValue, singleValue]
  );
  const selectionLimit =
    maxCount !== undefined && Number.isFinite(maxCount)
      ? Math.max(0, Math.floor(maxCount))
      : undefined;

  /** 合并静态禁用、动态禁用和多选数量上限。 */
  const isOptionDisabled = React.useCallback((option: SelectOption<T>): boolean => {
    const selected = selectedValues.includes(option.value);
    return (
      !!option.disabled ||
      !!getOptionDisabled?.(option, selectedValues) ||
      (
        isMulti &&
        !selected &&
        selectionLimit !== undefined &&
        selectedValues.length >= selectionLimit
      )
    );
  }, [getOptionDisabled, isMulti, selectedValues, selectionLimit]);

  React.useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t)) return;
      if (menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [menuRef, open, setOpen, triggerRef]);

  // Auto-focus search input when opened
  React.useEffect(() => {
    if (open && mergedSearchable) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
    if (!open) setActiveIdx(-1);
  }, [open, mergedSearchable]);

  // Filter options
  const orderedItems = React.useMemo(
    () => prioritizePinnedGroups(options),
    [options]
  );
  const allFlat = React.useMemo(() => flatten(orderedItems), [orderedItems]);
  /** 为候选项建立值索引，避免筛选、选中渲染与远程结果切换时重复线性查找。 */
  const optionByValue = React.useMemo(() => {
    const index = new Map<T, SelectOption<T>>();
    allFlat.forEach((option) => index.set(option.value, option));
    return index;
  }, [allFlat]);
  const selectedOptionCacheRef = React.useRef(new Map<T, SelectOption<T>>());

  React.useEffect(() => {
    selectedValues.forEach((selectedValue) => {
      const option = optionByValue.get(selectedValue);
      if (option) selectedOptionCacheRef.current.set(selectedValue, option);
    });
  }, [optionByValue, selectedValues]);

  /** 优先使用当前候选项，并在远程候选暂时缺席时回退到最近一次已知标签。 */
  const selectedOptions = React.useMemo(
    () => selectedValues
      .map((selectedValue) =>
        optionByValue.get(selectedValue) ?? selectedOptionCacheRef.current.get(selectedValue)
      )
      .filter((option): option is SelectOption<T> => option !== undefined),
    [optionByValue, selectedValues]
  );
  const responsiveLayout = useResponsiveTags(responsiveTags, selectedOptions, hasInlineSearch);
  const filteredFlat = React.useMemo(() => {
    if (!searchValue.trim()) return allFlat;
    if (filterOption === false) return allFlat;
    const f =
      typeof filterOption === "function"
        ? filterOption
        : (input: string, option: SelectOption<T>) =>
            defaultFilter(input, option, optionFilterProp);
    return allFlat.filter((o) => f(searchValue, o));
  }, [allFlat, filterOption, optionFilterProp, searchValue]);

  // Re-bucket into groups respecting filter (for menu rendering)
  const filteredItems = React.useMemo<SelectItem<T>[]>(() => {
    if (!searchValue.trim()) {
      return orderedItems.filter((item) => !isGroup(item) || item.options.length > 0);
    }
    return orderedItems
      .map((it) => {
        if (!isGroup(it)) {
          return filteredFlat.includes(it) ? it : null;
        }
        const kept = it.options.filter((o) => filteredFlat.includes(o));
        return kept.length ? { ...it, options: kept } : null;
      })
      .filter((x): x is SelectItem<T> => x !== null);
  }, [orderedItems, filteredFlat, searchValue]);

  React.useEffect(() => {
    setActiveIdx((current) => {
      if (
        current >= 0 &&
        current < filteredFlat.length &&
        !isOptionDisabled(filteredFlat[current])
      ) {
        return current;
      }
      return filteredFlat.findIndex((option) => !isOptionDisabled(option));
    });
  }, [filteredFlat, isOptionDisabled]);

  const pickSingle = (opt: SelectOption<T>) => {
    if (disabled || isOptionDisabled(opt)) return;
    selectedOptionCacheRef.current.set(opt.value, opt);
    if (!singleControlled) setInnerSingle(opt.value);
    (props as SingleSelectProps<T>).onChange?.(opt.value);
    setOpen(false);
  };

  const toggleMulti = (opt: SelectOption<T>) => {
    if (disabled || isOptionDisabled(opt)) return;
    const cur = multiValue ?? [];
    const next = cur.includes(opt.value) ? cur.filter((v) => v !== opt.value) : [...cur, opt.value];
    selectedOptionCacheRef.current.set(opt.value, opt);
    if (!multiControlled) setInnerMulti(next);
    (props as MultiSelectProps<T>).onChange?.(next);
    if (hasInlineSearch) requestAnimationFrame(() => searchRef.current?.focus());
  };

  /** 从多选值中移除一个标签，并在框内搜索模式下恢复输入焦点。 */
  const removeMultiValue = (removedValue: T) => {
    if (disabled) return;
    const next = (multiValue ?? []).filter((value) => value !== removedValue);
    if (!multiControlled) setInnerMulti(next);
    (props as MultiSelectProps<T>).onChange?.(next);
    if (hasInlineSearch) requestAnimationFrame(() => searchRef.current?.focus());
  };

  /** 清空当前选择，并保持浮层开关状态不变。 */
  const clearAll = () => {
    if (disabled) return;
    if (isMulti) {
      if (!multiControlled) setInnerMulti([]);
      (props as MultiSelectProps<T>).onChange?.([]);
      (props as MultiSelectProps<T>).onClear?.();
    } else {
      if (!singleControlled) setInnerSingle(undefined);
      (props as SingleSelectProps<T>).onChange?.(undefined);
      (props as SingleSelectProps<T>).onClear?.();
    }
  };

  const isSelected = (val: T) =>
    isMulti ? (multiValue ?? []).includes(val) : singleValue === val;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const fromSearchInput = e.target === searchRef.current;
    if ((e.nativeEvent as KeyboardEvent).isComposing || e.keyCode === 229) return;
    if (fromSearchInput && e.key === "Backspace" && !searchValue && isMulti && multiValue.length > 0) {
      e.preventDefault();
      removeMultiValue(multiValue[multiValue.length - 1]);
      return;
    }
    if (!fromSearchInput && (e.key === "Backspace" || e.key === "Delete") && showClear) {
      e.preventDefault();
      clearAll();
      return;
    }
    if (!open) {
      if (e.key === "Enter" || (!fromSearchInput && e.key === " ") || e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => {
        for (let step = 1; step <= filteredFlat.length; step++) {
          const next = (Math.max(i, -1) + step) % filteredFlat.length;
          if (filteredFlat[next] && !isOptionDisabled(filteredFlat[next])) return next;
        }
        return i;
      });
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => {
        for (let step = 1; step <= filteredFlat.length; step++) {
          const next = (i - step + filteredFlat.length) % filteredFlat.length;
          if (filteredFlat[next] && !isOptionDisabled(filteredFlat[next])) return next;
        }
        return i;
      });
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const opt = filteredFlat[activeIdx];
      if (opt && !isOptionDisabled(opt)) {
        if (isMulti) toggleMulti(opt);
        else pickSingle(opt);
      }
      return;
    }
  };

  /** 在选择框本体内渲染单选或多选共用的搜索输入。 */
  const renderInlineSearchInput = (): React.ReactNode => {
    if (!showsInlineSearchInput) return null;
    const multiHasSelection = isMulti && multiValue.length > 0;
    const searchDisplayWidth = getSearchInputDisplayWidth(searchValue);
    return (
      <input
        ref={searchRef}
        id={fieldId}
        className="select-search-input"
        data-inline-size={multiHasSelection ? "content" : "fill"}
        type="search"
        value={searchValue}
        style={responsiveTags
          ? { width: responsiveLayout.inputWidth }
          : multiHasSelection
            ? { width: `${Math.min(Math.max(searchDisplayWidth + 1, 2), 32)}ch` }
            : undefined}
        placeholder={isMulti ? (multiValue.length === 0 ? placeholder : undefined) : "搜索..."}
        disabled={disabled}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={ariaInvalid ?? (invalid || undefined)}
        aria-required={ariaRequired}
        aria-describedby={ariaDescribedBy}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open && activeIdx >= 0 ? `${listboxId}-option-${activeIdx}` : undefined}
        onChange={(event) => {
          updateSearchValue(event.target.value);
          if (!open) setOpen(true);
        }}
      />
    );
  };

  /** 渲染已选摘要；自适应模式仅挂载一份标签，隐藏项保持可测量但不可交互。 */
  const renderTrigger = () => {
    if (isMulti) {
      const selected = selectedOptions;
      const max = typeof maxTagCount === "number" ? maxTagCount : undefined;
      const shown = max != null ? selected.slice(0, max) : selected;
      const overflow = selected.length - (responsiveTags ? responsiveLayout.count : shown.length);
      if (selected.length === 0 && !hasInlineSearch && !responsiveTags) {
        return <span className="placeholder">{placeholder}</span>;
      }
      return (
        <InternalComponentThemePart components="Tag">
          <span className="select-tags" ref={responsiveLayout.tagsRef}>
            {selected.length === 0 && !hasInlineSearch && <span className="placeholder">{placeholder}</span>}
            {shown.map((o, index) => (
              <Tag
                key={String(o.value)}
                data-select-tag={responsiveTags ? "" : undefined}
                data-collapsed={responsiveTags && index >= responsiveLayout.count ? "true" : undefined}
                aria-hidden={responsiveTags && index >= responsiveLayout.count ? true : undefined}
                {...(responsiveTags && index >= responsiveLayout.count ? { inert: "" } : {})}
                tone="accent"
                removable={!disabled}
                onRemove={() => removeMultiValue(o.value)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <span className="select-tag-label">
                  {selectedRender?.(o, { value: o.value, multiple: true }) ?? o.label}
                </span>
              </Tag>
            ))}
            {overflow > 0 && <Tag className="select-tag-overflow" tone="neutral">+{overflow}</Tag>}
            {renderInlineSearchInput()}
            {responsiveTags && (
              <span className="select-tag-measurements" aria-hidden="true" {...{ inert: "" }}>
                {selected.map((option, index) => (
                  <Tag key={String(option.value)} tone="neutral" data-select-overflow="">+{index + 1}</Tag>
                ))}
                {hasInlineSearch && <span className="select-search-measure">{searchValue || "\u200b"}</span>}
              </span>
            )}
          </span>
        </InternalComponentThemePart>
      );
    }
    if (showsInlineSearchInput) return renderInlineSearchInput();
    const current = selectedOptions[0];
    if (!current) return <span className="placeholder">{placeholder}</span>;
    if (selectedRender) {
      return (
        <span className="select-value select-value-custom">
          {selectedRender(current, { value: current.value, multiple: false })}
        </span>
      );
    }
    return (
      <span className="select-value">
        {renderIconSlot(current.icon, { size: 14, className: "select-icon" })}
        <span className="select-value-label">{current.label}</span>
      </span>
    );
  };

  const hasSelection = isMulti ? multiValue.length > 0 : singleValue != null;
  const showClear = mergedClearable && hasSelection && !disabled;

  /** 渲染独立清除按钮，自适应模式将其纳入触发器的正常布局以预留实际宽度。 */
  const renderClearButton = () => showClear && (
    <button
      type="button"
      className="select-clear"
      aria-label="Clear"
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => {
        if (hasInlineSearch) event.preventDefault();
        event.stopPropagation();
      }}
      onClick={(event) => {
        event.stopPropagation();
        clearAll();
      }}
    >
      {mergedClearIcon ?? <Icon name="x" size={12} />}
    </button>
  );

  // Render an option button
  let renderIdx = -1;
  const renderOption = (o: SelectOption<T>, groupPinned = false) => {
    renderIdx += 1;
    const idx = renderIdx;
    const sel = isSelected(o.value);
    const active = idx === activeIdx;
    const optionDisabled = isOptionDisabled(o);
    const renderInfo: SelectOptionExtraRenderInfo = {
      index: idx,
      selected: sel,
      active,
      disabled: optionDisabled,
      groupPinned,
    };
    const extraContent = optionExtraRender
      ? optionExtraRender(o, renderInfo)
      : o.extra;
    const hasExtra = extraContent !== null && extraContent !== undefined && extraContent !== false;
    return (
      <div
        key={String(o.value)}
        role="presentation"
        className={`menu-item-row ${sel ? "active" : ""} ${active ? "highlight" : ""} ${optionDisabled ? "disabled" : ""}`}
        onMouseEnter={() => {
          if (!optionDisabled) setActiveIdx(idx);
        }}
      >
        <button
          id={`${listboxId}-option-${idx}`}
          type="button"
          role="option"
          aria-selected={sel}
          aria-label={getOptionAriaLabel(o)}
          disabled={optionDisabled}
          className={`menu-item ${sel ? "active" : ""} ${active ? "highlight" : ""}`}
          onMouseDown={(event) => {
            if (hasInlineSearch) event.preventDefault();
          }}
          onClick={() => (isMulti ? toggleMulti(o) : pickSingle(o))}
        >
          {isMulti && (
            <span className={`menu-check ${sel ? "on" : ""}`} aria-hidden>
              {sel && <Icon name="check" size={11} stroke={3} />}
            </span>
          )}
          {optionRender ? (
            <span className="menu-item-custom">
              {optionRender(o, renderInfo)}
            </span>
          ) : (
            <>
              {renderIconSlot(o.icon, { size: 14, className: "menu-item-icon" })}
              <span className="menu-item-body">
                <span className="menu-item-label">{o.label}</span>
                {o.description && <span className="menu-item-desc">{o.description}</span>}
              </span>
            </>
          )}
          {!isMulti && (
            <span className="tick">
              <Icon name="check" size={12} stroke={3} />
            </span>
          )}
        </button>
        {hasExtra && <span className="menu-item-extra">{extraContent}</span>}
      </div>
    );
  };

  /** 按当前可见顺序渲染分组与普通选项。 */
  const renderMenuItems = (items: SelectItem<T>[]): React.ReactNode =>
    items.map((item, groupIndex) =>
      isGroup(item) ? (
        <React.Fragment key={`g-${groupIndex}-${item.pinned ? "pinned" : "regular"}`}>
          <div className="menu-group-label">{item.label}</div>
          {item.options.map((option) => renderOption(option, !!item.pinned))}
        </React.Fragment>
      ) : (
        renderOption(item)
      )
    );

  /** 框内搜索点击只负责展开和聚焦，点击箭头则保留明确的展开/收起切换。 */
  const handleTriggerClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (!hasInlineSearch) {
      setOpen(!open);
      return;
    }
    const target = event.target as Element;
    if (target.closest(".select-caret")) {
      setOpen(!open);
      return;
    }
    setOpen(true);
    searchRef.current?.focus();
  };

  return (
    <div
      ref={setTriggerRef}
      {...rest}
      className={`select ${size} ${isMulti ? "multi" : ""} ${responsiveTags ? "responsive" : ""} ${hasInlineSearch ? "searchable" : ""} ${open ? "open" : ""} ${disabled ? "disabled" : ""} ${invalid ? "invalid" : ""} ${className}`}
      onKeyDown={(e) => {
        onRootKeyDown?.(e);
        const target = e.target as HTMLElement;
        if (
          !e.defaultPrevented &&
          (target.classList.contains("select-trigger") || target === searchRef.current)
        ) {
          onKeyDown(e);
        }
      }}
      onBlur={(event) => {
        onRootBlur?.(event);
        if (!open) return;
        const nextTarget = event.relatedTarget as Node | null;
        if (nextTarget) {
          if (!triggerRef.current?.contains(nextTarget) && !menuRef.current?.contains(nextTarget)) {
            setOpen(false);
          }
          return;
        }
        const ownerDocument = event.currentTarget.ownerDocument;
        window.requestAnimationFrame(() => {
          const activeElement = ownerDocument.activeElement;
          if (!triggerRef.current?.contains(activeElement) && !menuRef.current?.contains(activeElement)) {
            setOpen(false);
          }
        });
      }}
    >
      <div
        className="select-trigger"
        onClick={handleTriggerClick}
        tabIndex={showsInlineSearchInput || disabled ? -1 : triggerTabIndex ?? 0}
        id={showsInlineSearchInput ? undefined : fieldId}
        role={showsInlineSearchInput ? undefined : "combobox"}
        aria-disabled={showsInlineSearchInput ? undefined : disabled || undefined}
        aria-label={showsInlineSearchInput ? undefined : ariaLabel}
        aria-labelledby={showsInlineSearchInput ? undefined : ariaLabelledBy}
        aria-invalid={showsInlineSearchInput ? undefined : ariaInvalid ?? (invalid || undefined)}
        aria-required={showsInlineSearchInput ? undefined : ariaRequired}
        aria-describedby={showsInlineSearchInput ? undefined : ariaDescribedBy}
        aria-haspopup={showsInlineSearchInput ? undefined : "listbox"}
        aria-expanded={showsInlineSearchInput ? undefined : open}
        aria-controls={showsInlineSearchInput ? undefined : open ? listboxId : undefined}
        aria-activedescendant={showsInlineSearchInput ? undefined : open && activeIdx >= 0 ? `${listboxId}-option-${activeIdx}` : undefined}
      >
        {renderTrigger()}
        {responsiveTags && renderClearButton()}
        <Icon name="chevDown" size={14} className="select-caret" />
      </div>
      {!responsiveTags && renderClearButton()}
      {open && portalContainer &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            className={`menu ${mergedMenuClassName}`}
            role="listbox"
            aria-multiselectable={isMulti || undefined}
            {...portalTheme.dataAttributes}
            style={{
              ...floatingStyle,
              ...portalTheme.style,
              ...portalTheme.styles.popup,
              ...popupStyle,
            }}
          >
          <div
            className="menu-options"
            style={{ maxHeight: mergedListHeight }}
          >
            {loading ? (
              <div className="menu-state">
                <span className="menu-state-ico">
                  <span className="spinner" />
                </span>
                <span>加载中...</span>
              </div>
            ) : filteredFlat.length === 0 ? (
              <div className="menu-state">
                <span className="menu-state-ico">
                  <Icon name="search" size={16} />
                </span>
                <span>{emptyContent ?? "暂无匹配项"}</span>
              </div>
            ) : renderMenuItems(filteredItems)}
          </div>
          </div>,
          portalContainer
        )}
    </div>
  );
};

/** `Select` — neumorphic dropdown. Set `multiple` for tag-style multi-select. */
const SelectBase = React.forwardRef(SelectInner) as SelectComponent;
(SelectBase as any).displayName = "Select";
export const Select = withComponentTheme(
  SelectBase as React.ForwardRefExoticComponent<
    SelectProps & React.RefAttributes<HTMLDivElement>
  >,
  "Select",
  ["select", "input", "tag"]
) as SelectComponent;
