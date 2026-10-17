# 设计令牌 Design Tokens

默认调色板以 `src/components/Theme/presets.ts` 为唯一来源；非颜色基础令牌在 `src/styles/tokens.source.css` 维护。运行 `npm run gen:tokens` 生成 `src/styles/tokens.css`，`npm run verify:tokens` 检查是否同步。覆写 `:root` 或任意祖先元素的 CSS 变量即可定制。

## 主题切换

```html
<html data-theme="light" data-theme-mode="porcelain" data-accent="rose" data-density="comfortable">
```

| 属性 | 可选值 |
|---|---|
| `data-theme` | `light`（默认） \| `dark` |
| `data-theme-mode` | 当前模式名，例如 `light` / `dark` / `system` / 自定义模式名 |
| `data-accent` | `rose` \| `sky` \| `coral` \| `mint` \| `violet` \| `amber` |
| `data-density` | `compact` \| `comfortable` \| `spacious` |

## 色彩令牌

### 表面 Surface
| Token | Light | Dark |
|---|---|---|
| `--bg` | `#e8eef5` | `#1b2030` |
| `--bg-raised` | `#edf2f8` | `#242a3c` |
| `--bg-sunken` | `#dde4ed` | `#151a27` |
| `--fg` | `#3a4558` | `#d8deeb` |
| `--fg-muted` | `#596579` | `#8b94ab` |
| `--fg-subtle` | `#7a8597` | `#78839a` |
| `--mask-bg` | `color-mix(in oklch, black 18%, transparent)` | `color-mix(in oklch, black 55%, transparent)` |

### 强调 Accent
当前主题色族（随 `data-accent` 变化）：
- `--accent` — 主体
- `--accent-ink` — 深色变体（用于文字 / 图标）
- `--accent-soft` — 淡色变体（用于柔和背景）
- `--accent-glow` — 发光变体（半透明）

### 语义
| Token | Light | Dark | 用途 |
|---|---|---|---|
| `--info` | `oklch(68% 0.14 235)` | `oklch(78% 0.12 235)` | 信息蓝 |
| `--success` | `oklch(68% 0.14 150)` | `oklch(78% 0.14 150)` | 成功绿 |
| `--warning` | `oklch(75% 0.14 75)` | `oklch(82% 0.14 75)` | 警告黄 |
| `--danger` | `oklch(64% 0.18 25)` | `oklch(76% 0.16 25)` | 危险红 |

## 阴影系统

拟态核心。所有阴影由 `--shadow-dark` 和 `--shadow-light` 两种颜色组合而成。
组件优先消费语义阴影 token,旧的 `--neu-*` token 继续保留做兼容。

| Token | 作用 |
|---|---|
| `--neu-shadow-subtle` | 轻微边缘/低强调表面 |
| `--neu-shadow-control` | 按钮、可点击控件 |
| `--neu-shadow-panel` | 卡片、面板 |
| `--neu-shadow-lift` | hover 或高层级凸起 |
| `--neu-shadow-inset` | 小凹陷 |
| `--neu-shadow-inset-strong` | 标准凹陷 |
| `--neu-shadow-float` | 浮层阴影 |
| `--neu-out` | 标准凸起 |
| `--neu-out-sm` | 小凸起 |
| `--neu-out-lg` | 大凸起 |
| `--neu-in` | 标准凹陷 |
| `--neu-in-sm` | 小凹陷 |
| `--neu-flat` | 微凸（仅 1px 光边） |
| `--shadow-scale` | 整体阴影距离/模糊缩放 |
| `--shadow-float-scale` | 浮层阴影额外缩放 |

默认 `--d: 1`、`--shadow-scale: 1` 时，浅色与深色主题使用同一套紧凑比例；命名主题、组件主题和 Portal 主题也会从对应色彩模式继承这些基准值：

| 基础尺寸 | Light | Dark |
|---|---:|---:|
| 外凸偏移 `--shadow-offset` | `5px` | `3px` |
| 外凸模糊 `--shadow-blur` | `12px` | `8px` |
| 内凹偏移 `--shadow-inset-offset` | `3px` | `2px` |
| 内凹模糊 `--shadow-inset-blur` | `8px` | `5px` |
| 轻微边缘偏移 / 模糊 | `0.75px / 1.5px` | `0.75px / 1.5px` |

### 强度调节

通过 `--d` 乘数统一缩放,也可以用 `--shadow-scale` / `--shadow-float-scale` 做主题级微调。ThemePanel 默认把阴影强度开放到 `0-20`,把 `--shadow-scale` 开放到 `0.2-3`,把 `--shadow-float-scale` 开放到 `0.2-4`：

```css
.app { --d: 0.8; }  /* 更柔和 */
.app { --d: 1.2; }  /* 更夸张 */
.app { --shadow-scale: 0.9; --shadow-float-scale: 1.15; }
.app { --shadow-scale: 2.4; --shadow-float-scale: 3.2; } /* 更强实验范围 */
```

## 圆角 Radius

| Token | 值 |
|---|---|
| `--r-xs` | `8px` |
| `--r-sm` | `12px` |
| `--r-md` | `16px` |
| `--r-lg` | `20px` |
| `--r-xl` | `28px` |
| `--r-pill` | `999px` |

## 间距 Spacing

`--gap-1` (4) · `--gap-2` (8) · `--gap-3` (12) · `--gap-4` (16) · `--gap-5` (20) · `--gap-6` (24) · `--gap-8` (32) · `--gap-10` (40)

## 控件尺寸 Control Size

同一行的按钮、输入框、选择器和分段控件使用同一个 size。Textarea 的 size 控制字号与内边距，不覆盖 rows。

| 档位 / Token | Comfortable | Compact | Spacious |
|---|---|---|---|
| xs / `--ctrl-h-xs` | 24px | 20px | 28px |
| sm / `--ctrl-h-sm` | 32px | 28px | 36px |
| md / `--ctrl-h` | 40px | 36px | 44px |
| lg / `--ctrl-h-lg` | 48px | 44px | 52px |

横向内边距 xs/sm/md/lg 分别为 8/12/16/20px，对应 `--ctrl-pad-x-xs`、`--ctrl-pad-x-sm`、`--ctrl-pad-x`、`--ctrl-pad-x-lg`。现有 spacing/padding 倍率继续作用于内边距，不改变高度。
`--field-h-sm` 和 `--field-h-lg` 是 `--ctrl-h-sm` 和 `--ctrl-h-lg` 的兼容别名。

## 焦点、禁用与浮层

| Token | 用途 |
|---|---|
| `--focus-ring` | 表面隔离环加强调色环；组件自己的 focus-visible 规则负责应用 |
| `--disabled-fg` | 禁用前景，默认 fg-subtle |
| `--disabled-bg` | 禁用表面，默认 bg-sunken |
| `--disabled-shadow` | 禁用阴影，默认 neu-shadow-subtle |
| `--z-dropdown` / `--z-modal` / `--z-command` / `--z-toast` | 1000 / 1100 / 1400 / 10000；动态浮层栈在基线上分配实际层级 |

`--fg-muted` 用于辅助信息；`--fg-subtle` 仅用于占位、弱提示和禁用态，不承载正文。禁用态不降低整个组件的不透明度。

## 动效 Motion

| Token | 值 |
|---|---|
| `--ease` | `cubic-bezier(0.22, 0.61, 0.36, 1)` |
| `--dur-fast` | `140ms` |
| `--dur` | `220ms` |
| `--dur-slow` | `360ms` |

当系统启用 `prefers-reduced-motion: reduce` 时，Lumina 会自动把三档时长缩短为 `0.01ms`；业务无需另外覆盖。

## 字体 Typography

| Token | 值 |
|---|---|
| `--font-sans` | 系统无衬线栈（SF Pro / Segoe UI …） |
| `--font-mono` | `ui-monospace, "SF Mono", "JetBrains Mono", Consolas, monospace` |
| `--font-display` | SF Pro Display 或回退 sans |
| `--fs-xs` | `11px` |
| `--fs-sm` | `12px` |
| `--fs-md` | `13px` |
| `--fs-lg` | `14px` |
| `--fs-xl` | `15px` |

## 自定义示例

```css
/* 全局品牌定制 */
:root {
  --accent: oklch(70% 0.18 180);
  --accent-ink: oklch(45% 0.15 180);
  --r-md: 12px;
  --d: 0.85;
}

/* 局部定制：在某个面板里使用更小的阴影 */
.compact-zone { --d: 0.6; --ctrl-h: 30px; }
```

## 样式入口迁移

`@fangxinyan/lumina/styles` 仍包含 tokens、base、shared 和全部组件样式；base 仅约束 Lumina 组件树，不再重置宿主的 body、标题、按钮或焦点。宿主应自行设置页面字体和背景。

通用布局类改为按需导入：

```tsx
import "@fangxinyan/lumina/styles";
import "@fangxinyan/lumina/utilities";

<div className="lmn-row">内容</div>
```

可用类为 lmn-row、lmn-col、lmn-muted、lmn-subtle、lmn-small、lmn-mono。旧 row/col/muted/small/mono 不再由组件库定义。旧阴影名称继续作为别名；新代码使用 neu-shadow-*。

## 视觉回归

运行 `npm run dev`，在 Codex 内置浏览器打开 `/visual.html`。页面包含 51 个组件样例、同档控件行和纯 `data-theme` 嵌套区域。`scripts/capture-visual.mjs` 接受已有的内置浏览器 tab，不创建独立浏览器：

```js
const { captureVisualMatrix, captureOverlayStates } = await import("file:///E:/project/Lumina/scripts/capture-visual.mjs");
await captureVisualMatrix(tab, { outputDir: "E:/lumina-visual/baseline" });
await captureOverlayStates(tab, { outputDir: "E:/lumina-visual/baseline" });
```

采集前固定视口（例如 1280×720），采集后恢复。矩阵覆盖浅色/深色与三档密度，自动断言控件同档等高和禁用控件不透明度为 1。浮层另采集真正打开的对话框、抽屉和命令面板。日期和样例内容固定，关闭动画及输入光标闪烁，截图放在仓库外的指定目录。

修改后采集到另一个目录，再用 Python + Pillow 比较；Codex 的工作区依赖已包含 Pillow：

```sh
python scripts/compare-visual.py E:/lumina-visual/baseline E:/lumina-visual/current --max-ratio 0.0001
```

默认每通道容差为 6/255，用于吸收 GPU 模糊阴影的栅格化舍入差异，默认不允许任何像素超过该容差。上面的 Windows 命令显式允许至多 0.01% 的超差像素，处理少量圆角阴影边缘的栅格化波动；同档高度和禁用态断言仍严格执行。需要逐位相同可传 `--threshold 0 --max-ratio 0`。有意改变外观时先目视确认，再显式更新基线。缺图、图片尺寸不同或差异超过阈值都会使命令失败。此采集流程需 Codex 内置浏览器；CI 负责类型、行为、生成文件和构建检查，不另启 Playwright。
