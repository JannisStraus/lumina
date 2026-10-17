import "../../styles/tokens.css";
import "../../styles/shared.css";
import "./Segmented.css";
import * as React from "react";
import { withComponentTheme, type ComponentThemeProps } from "../Theme/ComponentTheme";
import { SegmentedControl } from "./SegmentedControl";

/** 分段选项，复杂标签可通过 ariaLabel 提供独立可访问名称。 */
export interface SegmentedOption<T extends string | number = string> {
  value: T;
  label: React.ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

/** 分段选择器属性，同时支持受控值、默认值和原生表单提交。 */
export interface SegmentedProps<T extends string | number = string>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue">, ComponentThemeProps {
  options: SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  invalid?: boolean;
  block?: boolean;
  name?: string;
  required?: boolean;
  form?: string;
}

/** 保留泛型选项值和真实 DOM ref 的公共组件签名。 */
type SegmentedComponent = <T extends string | number = string>(
  props: SegmentedProps<T> & React.RefAttributes<HTMLDivElement>
) => React.ReactElement | null;

/** 分段选择控件，方向键跳过禁用项。
 * @example <Segmented options={[{ value: "list", label: "列表" }]} defaultValue="list" />
 */
export const Segmented = withComponentTheme(
  SegmentedControl as React.ForwardRefExoticComponent<SegmentedProps & React.RefAttributes<HTMLDivElement>>,
  "Segmented",
  "segmented"
) as SegmentedComponent;
