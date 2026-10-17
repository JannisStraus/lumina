import { Row } from "./_shared";
import * as React from "react";
import { Slider } from "lumina";
import { DocPage } from "../docs";
import { defineSection, type SectionCtx } from "./_types";

const SectionSlider: React.FC<SectionCtx> = () => {
  const [v, setV] = React.useState(40);
  const [rangeVal, setRangeVal] = React.useState<[number, number]>([20, 70]);
  return (
    <DocPage
      whenToUse={<p>需要在一段连续的数值区间内取值时使用,例如音量、亮度、价格区间。</p>}
      demos={[
      { id: "unified-contract", title: "统一尺寸与状态", description: "统一尺寸与主题变量，实例样式仍优先。", code: "<Slider size=\"sm\" defaultValue={30} ariaLabel=\"小号\" /><Slider size=\"md\" invalid defaultValue={50} ariaLabel=\"校验错误\" />", render: () => (<Row><Slider size="sm" defaultValue={30} ariaLabel="小号" /><Slider size="md" invalid defaultValue={50} ariaLabel="校验错误" /></Row>) },
        {
          id: "basic",
          title: "基础用法",
          code: `<Slider value={v} onChange={setV} showValue />`,
          render: () => <Slider value={v} onChange={setV} showValue />,
        },
        {
          id: "step",
          title: "步进 / 范围",
          description: "min/max/step 控制取值范围与步进。",
          code: `<Slider min={0} max={10} step={1} defaultValue={5} showValue />`,
          render: () => <Slider min={0} max={10} step={1} defaultValue={5} showValue />,
        },
        {
          id: "tone",
          title: "色调",
          code: `<Slider tone="success" defaultValue={70} />
<Slider tone="warning" defaultValue={50} />
<Slider tone="danger" defaultValue={88} />`,
          render: () => (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Slider tone="success" defaultValue={70} />
              <Slider tone="warning" defaultValue={50} />
              <Slider tone="danger" defaultValue={88} />
            </div>
          ),
        },
        {
          id: "range",
          title: "双滑块区间",
          description: "range 模式下 value / onChange 采用 [min, max] 元组。",
          span: 2,
          code: `const [v, setV] = useState<[number, number]>([20, 70]);
<Slider range value={v} onChange={setV} showValue
  ariaLabel={["最低值", "最高值"]} />`,
          render: () => (
            <Slider
              range
              value={rangeVal}
              onChange={setRangeVal}
              showValue
              ariaLabel={["最低值", "最高值"]}
            />
          ),
        },
        {
          id: "gradient",
          title: "渐变色",
          description: "colors 传入颜色数组,填充和滑块圆点会按当前位置动态插值。",
          span: 2,
          code: `<Slider defaultValue={60} showValue
  colors={["#3b82f6", "#22c55e", "#eab308", "#ef4444"]} />`,
          render: () => (
            <Slider
              defaultValue={60}
              showValue
              colors={["#3b82f6", "#22c55e", "#eab308", "#ef4444"]}
            />
          ),
        },
        {
          id: "marks",
          title: "刻度标记 + 渐变",
          description: "marks 配合 colors 可直观表达冷暖等语义。",
          span: 2,
          code: `<Slider
  defaultValue={37}
  marks={{ 0: "0°C", 26: "冷", 37: "正常", 100: "100°C" }}
  colors={["#3b82f6", "#22c55e", "#eab308", "#ef4444"]}
/>`,
          render: () => (
            <Slider
              defaultValue={37}
              marks={{ 0: "0°C", 26: "冷", 37: "正常", 100: "100°C" }}
              colors={["#3b82f6", "#22c55e", "#eab308", "#ef4444"]}
            />
          ),
        },
      ]}
      api={[
        {
          title: "Slider",
          rows: [
          {"prop":"invalid","description":"显示校验错误并向实际交互控件输出 aria-invalid；显式 aria-invalid 优先","type":"boolean","default":"false"},
          {"prop":"size","description":"统一尺寸阶梯","type":"\"sm\" | \"md\" | \"lg\"","default":"\"md\""},
            { prop: "value / defaultValue", description: "受控/初始;range 模式下为 [number, number]", type: "number | [number, number]" },
            { prop: "onChange", description: "变更回调,range 模式返回元组", type: "(value) => void" },
            { prop: "min / max / step", description: "区间与步进;非法边界或非正步长会安全归一化", type: "number" },
            { prop: "range", description: "是否为双滑块区间模式", type: "boolean", default: "false" },
            { prop: "marks", description: "刻度,点击可跳到对应值", type: "Record<number, ReactNode>" },
            { prop: "tone", description: "色调", type: `"accent" | "success" | "warning" | "danger"`, default: `"accent"` },
            { prop: "colors", description: "渐变色数组,按位置插值;覆盖 tone", type: "string[]" },
            { prop: "showValue", description: "显示数值", type: "boolean", default: "false" },
            { prop: "ariaLabel", description: "单滑块标签，或区间模式的起点/终点标签;支持方向键及 Home/End", type: "string | [string, string]" },
            { prop: "原生 div 属性", description: "className / style / id / data-* 等会透传到根节点", type: "HTMLAttributes<HTMLDivElement>" },
            { prop: "disabled", description: "禁用", type: "boolean", default: "false" },
          ],
        },
      ]}
    />
  );
};

export default defineSection({
  id: "slider",
  group: "表单",
  order: 50,
  label: "Slider 滑块",
  eyebrow: "DATA ENTRY",
  title: "Slider 滑块",
  desc: "在连续数值区间内取值。",
  Component: SectionSlider,
});
