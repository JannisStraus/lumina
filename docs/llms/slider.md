# Slider 滑块

> 在连续数值区间内取值。

## 导入

```tsx
import { Slider } from "@fangxinyan/lumina";
```

## 示例

### 统一尺寸与状态

统一尺寸与主题变量，实例样式仍优先。

```tsx
<Slider size="sm" defaultValue={30} ariaLabel="小号" /><Slider size="md" invalid defaultValue={50} ariaLabel="校验错误" />
```

### 基础用法

```tsx
<Slider value={v} onChange={setV} showValue />
```

### 步进 / 范围

min/max/step 控制取值范围与步进。

```tsx
<Slider min={0} max={10} step={1} defaultValue={5} showValue />
```

### 色调

```tsx
<Slider tone="success" defaultValue={70} />
<Slider tone="warning" defaultValue={50} />
<Slider tone="danger" defaultValue={88} />
```

### 双滑块区间

range 模式下 value / onChange 采用 [min, max] 元组。

```tsx
const [v, setV] = useState<[number, number]>([20, 70]);
<Slider range value={v} onChange={setV} showValue
  ariaLabel={["最低值", "最高值"]} />
```

### 渐变色

colors 传入颜色数组,填充和滑块圆点会按当前位置动态插值。

```tsx
<Slider defaultValue={60} showValue
  colors={["#3b82f6", "#22c55e", "#eab308", "#ef4444"]} />
```

### 刻度标记 + 渐变

marks 配合 colors 可直观表达冷暖等语义。

```tsx
<Slider
  defaultValue={37}
  marks={{ 0: "0°C", 26: "冷", 37: "正常", 100: "100°C" }}
  colors={["#3b82f6", "#22c55e", "#eab308", "#ef4444"]}
/>
```

## API

**Slider**

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| invalid | `boolean` | `false` | 显示校验错误并向实际交互控件输出 aria-invalid；显式 aria-invalid 优先 |
| size | `"sm" | "md" | "lg"` | `"md"` | 统一尺寸阶梯 |
| value / defaultValue | `number | [number, number]` | — | 受控/初始;range 模式下为 [number, number] |
| onChange | `(value) => void` | — | 变更回调,range 模式返回元组 |
| min / max / step | `number` | — | 区间与步进;非法边界或非正步长会安全归一化 |
| range | `boolean` | `false` | 是否为双滑块区间模式 |
| marks | `Record<number, ReactNode>` | — | 刻度,点击可跳到对应值 |
| tone | `"accent" | "success" | "warning" | "danger"` | `"accent"` | 色调 |
| colors | `string[]` | — | 渐变色数组,按位置插值;覆盖 tone |
| showValue | `boolean` | `false` | 显示数值 |
| ariaLabel | `string | [string, string]` | — | 单滑块标签，或区间模式的起点/终点标签;支持方向键及 Home/End |
| 原生 div 属性 | `HTMLAttributes<HTMLDivElement>` | — | className / style / id / data-* 等会透传到根节点 |
| disabled | `boolean` | `false` | 禁用 |


---
[← 回到索引](../llms.md)
