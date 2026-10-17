import * as React from "react";
import { Segmented, Text } from "lumina";
import { DocPage } from "../docs";
import { Row } from "./_shared";
import { defineSection } from "./_types";

/** 展示分段控件的受控状态、禁用跳过和原生表单值。 */
function SectionSegmented() {
  const [value, setValue] = React.useState("list");
  const options = [{ value: "list", label: "列表" }, { value: "locked", label: "禁用", disabled: true }, { value: "grid", label: "网格" }];
  return <DocPage whenToUse={<p>在少量互斥选项间切换。Radio 和 Tabs 的 segmented 变体复用同一呈现与键盘实现。</p>}
    demos={[
      { id: "basic", title: "受控选择", code: `const [value, setValue] = useState("list");
<Segmented value={value} onChange={setValue} options={[{ value: "list", label: "列表" }, { value: "grid", label: "网格" }]} />`, render: () => <Row><Segmented value={value} onChange={setValue} options={options} aria-label="视图"/><Text>当前：{value}</Text></Row> },
      { id: "sizes", title: "统一尺寸", code: `<Segmented size="sm" options={[{ value: "list", label: "列表" }]} />`, render: () => <Row>{(["sm", "md", "lg"] as const).map(size => <Segmented key={size} size={size} options={options} defaultValue="list" />)}</Row> },
      { id: "form", title: "表单与错误态", code: `<Segmented name="view" defaultValue="list" invalid options={[{ value: "list", label: "列表" }, { value: "grid", label: "网格" }]} />`, render: () => <Segmented name="view" defaultValue="list" invalid options={options} aria-label="表单视图"/> },
    ]}
    api={[{title: "Segmented", rows: [
      { prop: "options", description: "选项；复杂标签可提供 ariaLabel", type: "SegmentedOption<T>[]", required: true },
      { prop: "value / defaultValue", description: "受控值 / 非受控初值", type: "string | number" },
      { prop: "onChange", description: "用户选择时回调；受控值由父层更新", type: "(value: T) => void" },
      { prop: "size", description: "与按钮和输入控件同档等高", type: '"sm" | "md" | "lg"', default: '"md"' },
      { prop: "disabled / invalid / block", description: "禁用 / 错误态 / 占满宽度", type: "boolean", default: "false" },
      { prop: "name / required / form", description: "原生单选表单属性", type: "string / boolean / string" },
      { prop: "theme", description: "组件主题，实例 style 优先", type: "ComponentTheme" },
    ]}]}/>
}

export default defineSection({ id: "segmented", group: "表单", order: 65, label: "Segmented 分段选择", eyebrow: "FORM", title: "Segmented 分段选择", desc: "统一的互斥选择控件。", Component: SectionSegmented });
