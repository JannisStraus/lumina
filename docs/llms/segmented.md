# Segmented 分段选择

> 统一的互斥选择控件。

## 导入

```tsx
import { Segmented, Text } from "@fangxinyan/lumina";
```

## 示例

### 受控选择

```tsx
const [value, setValue] = useState("list");
<Segmented value={value} onChange={setValue} options={[{ value: "list", label: "列表" }, { value: "grid", label: "网格" }]} />
```

### 统一尺寸

```tsx
<Segmented size="sm" options={[{ value: "list", label: "列表" }]} />
```

### 表单与错误态

```tsx
<Segmented name="view" defaultValue="list" invalid options={[{ value: "list", label: "列表" }, { value: "grid", label: "网格" }]} />
```

## API

**Segmented**

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| options \* | `SegmentedOption<T>[]` | — | 选项；复杂标签可提供 ariaLabel |
| value / defaultValue | `string | number` | — | 受控值 / 非受控初值 |
| onChange | `(value: T) => void` | — | 用户选择时回调；受控值由父层更新 |
| size | `"sm" | "md" | "lg"` | `"md"` | 与按钮和输入控件同档等高 |
| disabled / invalid / block | `boolean` | `false` | 禁用 / 错误态 / 占满宽度 |
| name / required / form | `string / boolean / string` | — | 原生单选表单属性 |
| theme | `ComponentTheme` | — | 组件主题，实例 style 优先 |


---
[← 回到索引](../llms.md)
