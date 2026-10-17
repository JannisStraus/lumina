import * as React from "react";
import { createRoot } from "react-dom/client";
import "lumina/styles";
import "./base.css";
import { Button, IconButton, Input, Select, Cascader, ColorPicker, DatePicker, TimePicker, Textarea, Checkbox, Radio, Switch, Slider, Tabs, Tag, Badge, Progress, Pagination, Collapse, ThemeProvider, LUMINA_THEME_PRESETS, type DensityMode } from "lumina";
import "./visual.css";
import { VisualCatalog } from "./visual-catalog";

/** 固定内容、关闭动画的视觉回归页面，供内置浏览器按主题和密度截图。 */
function VisualRegression() {
  const [ready, setReady] = React.useState(false);
  // 等字体与两帧布局落定后再截图，避免组件挂载时的短暂绘制差异。
  React.useEffect(() => {
    let active = true;
    let frame = 0;
    document.fonts.ready.then(() => {
      if (!active) return;
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => { if (active) setReady(true); });
      });
    });
    return () => { active = false; cancelAnimationFrame(frame); };
  }, []);
  const query = new URLSearchParams(location.search);
  const mode = query.get("theme") === "dark" ? "dark" : "light";
  const density = (["compact", "comfortable", "spacious"].includes(query.get("density") ?? "") ? query.get("density") : "comfortable") as DensityMode;
  const preset = LUMINA_THEME_PRESETS[mode === "dark" ? "assistantDark" : "assistant"];
  return <ThemeProvider {...preset} mode={mode} density={density}>
    <main className="visual-page" data-visual-ready={ready}>
      <h1>Lumina 组件验收 · {mode} · {density}</h1>
      <p>相同尺寸控件、键盘焦点、禁用态与嵌套主题</p>
      {(["sm", "md", "lg"] as const).map(size => <section key={size} data-size-row={size}>
        <h2>{size}</h2><div className="visual-row">
          <Button size={size} data-measure>普通按钮</Button><Button size={size} variant="primary">主按钮</Button>
          <IconButton size={size} icon="plus" tip="新建" data-measure />
          <ColorPicker size={size} aria-label={`${size} 颜色`} />
          <Input size={size} placeholder="输入内容" data-measure />
          <Select size={size} options={[{value:"a",label:"选项一"},{value:"b",label:"选项二"}]} defaultValue="a" data-measure />
          <Radio.Group size={size} variant="segmented" options={[{value:"a",label:"列表"},{value:"b",label:"卡片"}]} defaultValue="a" />
          <Tabs size={size} variant="pill" items={[{key:"a",label:"概览"},{key:"b",label:"详情"}]} />
        </div>
      </section>)}
      <section><h2>填写类控件</h2><div className="visual-row">
        <Cascader options={[{value:"a",label:"浙江",children:[{value:"b",label:"杭州"}]}]} />
        <DatePicker placeholder="选择日期" /><TimePicker placeholder="选择时间" /><Textarea placeholder="填写说明" rows={2}/>
      </div></section>
      <section><h2>禁用态</h2><div className="visual-row">
        <Button disabled variant="primary">禁用按钮</Button><Input disabled placeholder="禁用输入"/>
        <Select disabled options={[]} placeholder="禁用选择"/><Checkbox disabled defaultChecked label="已选"/><Radio disabled defaultChecked label="已选"/><Switch disabled defaultChecked/>
      </div></section>
      <section><h2>选择与反馈</h2><div className="visual-row">
        <Checkbox defaultChecked label="复选框"/><Radio defaultChecked label="单选项"/><Switch defaultChecked label="开关"/><Slider defaultValue={45}/>
        <Tag tone="accent" solid removable>标签</Tag><Badge count={8}/><Progress value={62}/>
      </div></section>
      <section><Tabs variant="pill" items={[{key:"a",label:"概览"},{key:"b",label:"详情"},{key:"c",label:"禁用",disabled:true}]}/><Pagination total={100} defaultPage={1}/></section>
      <section><Collapse items={[{key:"a",label:"更多设置",children:<Input placeholder="内容输入"/>}]}/></section>
      <section data-theme={mode === "dark" ? "light" : "dark"} className="visual-nested"><h2>仅 data-theme 的嵌套作用域</h2><div className="visual-row"><Button>嵌套按钮</Button><Input placeholder="嵌套输入"/><Button variant="primary">嵌套主按钮</Button></div></section>
      <VisualCatalog />
    </main>
  </ThemeProvider>;
}

// 热更新复用同一个 React root，避免修改验收页时重复挂载容器。
const visualRoot = import.meta.hot?.data.root ?? createRoot(document.getElementById("root")!);
visualRoot.render(<VisualRegression />);
if (import.meta.hot) {
  import.meta.hot.dispose(data => { data.root = visualRoot; });
}
