import * as React from "react";
import * as L from "lumina";

/** 一张组件样例卡片，截图时保持内容和日期稳定。 */
type VisualCase = readonly [name: string, content: React.ReactNode];
const options = [{ value: "a", label: "选项一" }, { value: "b", label: "选项二" }, { value: "c", label: "不可选", disabled: true }];
const columns = [{ key: "name", title: "名称", dataIndex: "name" as const }, { key: "state", title: "状态", dataIndex: "state" as const }];
const rows = [{ id: "a", name: "设计令牌", state: "已完成" }, { id: "b", name: "组件契约", state: "已完成" }];
const fixedDate = new Date(2026, 0, 15, 12, 30);

/** 展示全组件目录，并提供打开浮层的真实操作入口。 */
export function VisualCatalog() {
  const [overlay, setOverlay] = React.useState(new URLSearchParams(location.search).get("overlay") ?? "");
  const cases: VisualCase[] = [
    ["Alert", <L.Alert tone="success" title="修改已保存" closable>辅助说明</L.Alert>],
    ["AppShell", <L.AppShell titleBar={<L.TitleBar title="应用标题"/>} style={{height:120}}>内容区域</L.AppShell>],
    ["AutoComplete", <L.AutoComplete options={options} placeholder="自动补全"/>],
    ["Avatar", <L.Avatar initials="LM" status="online"/>],
    ["Badge", <L.Badge count={12}><L.Button>消息</L.Button></L.Badge>],
    ["Button", <><L.Button variant="primary">主操作</L.Button><L.Button variant="soft">柔和</L.Button><L.Button disabled>禁用</L.Button></>],
    ["Calendar", <L.Calendar value={fixedDate} viewDate={fixedDate}/>],
    ["Card", <L.Card title="卡片标题" description="卡片说明" hoverable style={{width:"100%"}}>卡片内容</L.Card>],
    ["Cascader", <L.Cascader options={[{value:"a",label:"浙江",children:[{value:"b",label:"杭州"}]}]}/>],
    ["Checkbox", <><L.Checkbox label="未选"/><L.Checkbox defaultChecked label="已选"/><L.Checkbox disabled label="禁用"/></>],
    ["Collapse", <L.Collapse items={[{key:"a",label:"可展开",children:"详情"},{key:"b",label:"禁用面板",children:"详情",disabled:true}]}/>],
    ["ColorPicker", <><L.ColorPicker value="#646cff"/><L.ColorPicker value="#646cff" showText/></>],
    ["CommandPalette", <L.Button onClick={() => setOverlay("command")}>打开命令面板</L.Button>],
    ["ContextMenu", <L.ContextMenu items={[{key:"a",label:"复制"},{key:"b",label:"禁用操作",disabled:true}]}><L.Button>右键菜单</L.Button></L.ContextMenu>],
    ["DatePicker", <L.DatePicker value={fixedDate}/>],
    ["DateTimePicker", <L.DateTimePicker value={fixedDate}/>],
    ["Divider", <L.Divider>分隔标题</L.Divider>],
    ["Drawer", <L.Button onClick={() => setOverlay("drawer")}>打开抽屉</L.Button>],
    ["Empty", <L.Empty/>],
    ["Form", <L.Form><L.Form.Item label="名称" required><L.Input placeholder="填写名称"/></L.Form.Item></L.Form>],
    ["Icon", <><L.Icon name="check"/><L.Icon name="settings"/><L.Icon name="plus"/></>],
    ["Image", <L.Image width={160} height={100} alt="图像占位"/>],
    ["Input", <><L.Input placeholder="输入内容"/><L.Input disabled value="禁用值"/><L.Input invalid placeholder="校验错误"/></>],
    ["InputNumber", <L.InputNumber defaultValue={8}/>],
    ["List", <L.List items={[{key:"a",title:"列表项",description:"辅助说明",onClick:()=>undefined}]}/>],
    ["Message", <L.Button onClick={() => L.message.open({tone:"success",content:"操作已完成",duration:0,key:"visual"})}>显示消息</L.Button>],
    ["Modal", <L.Button onClick={() => setOverlay("modal")}>打开对话框</L.Button>],
    ["Pagination", <L.Pagination total={50}/>],
    ["Popover", <L.Popover content="浮层内容"><L.Button>打开气泡</L.Button></L.Popover>],
    ["Progress", <L.Progress value={62}/>],
    ["Radio", <L.RadioGroup options={options} defaultValue="a" direction="horizontal"/>],
    ["Segmented", <L.Segmented options={options} defaultValue="a"/>],
    ["Select", <L.Select options={options} defaultValue="a"/>],
    ["Skeleton", <L.Skeleton/>],
    ["Slider", <L.Slider defaultValue={40} showValue/>],
    ["Spin", <L.Spin tip="加载中"/>],
    ["Splitter", <L.Splitter defaultSize={100} style={{height:100}}><span>左侧</span><span>右侧</span></L.Splitter>],
    ["StatusBar", <L.StatusBar left={<L.StatusBar.Item tone="success">就绪</L.StatusBar.Item>} right="UTF-8"/>],
    ["Surface", <L.Surface style={{padding:"var(--gap-4)"}}>局部背景面</L.Surface>],
    ["Switch", <><L.Switch defaultChecked label="启用"/><L.Switch disabled label="禁用"/></>],
    ["Table", <L.Table columns={columns} data={rows} rowKey="id" style={{width:"100%"}}/>],
    ["TablePro", <L.TablePro columns={columns} data={rows} rowKey="id" title="增强表格" style={{width:"100%"}}/>],
    ["Tabs", <L.Tabs variant="segmented" items={[{key:"a",label:"概览",content:"概览内容"},{key:"b",label:"设置",content:"设置内容"}]}/>],
    ["Tag", <><L.Tag tone="accent" solid>强调</L.Tag><L.Tag removable>可移除</L.Tag></>],
    ["Textarea", <L.Textarea rows={2} placeholder="填写说明"/>],
    ["Theme", <L.ThemeProvider target="scope" mode="dark"><L.Button>局部暗色</L.Button></L.ThemeProvider>],
    ["ThemePanel", <L.ThemePanel sections={["density","radius"]} allowCreateTheme={false} showReset={false}/>],
    ["TimePicker", <L.TimePicker value="12:30:00"/>],
    ["Timeline", <L.Timeline items={[{children:"已创建",color:"success"},{children:"已保存"}]}/>],
    ["Tooltip", <L.Tooltip content="辅助提示"><L.Button>悬停提示</L.Button></L.Tooltip>],
    ["Typography", <><L.Text strong>正文</L.Text><L.Text tone="secondary">次级文字</L.Text><L.Text copyable>可复制</L.Text></>],
  ];
  return <>
    <div className="visual-catalog">{cases.map(([name, content]) => <section key={name} data-visual-component={name} className="visual-case"><h2>{name}</h2><div className="visual-case-body">{content}</div></section>)}</div>
    <L.MessageContainer/>
    <L.Modal open={overlay === "modal"} onClose={() => setOverlay("")} title="对话框验收" footer={<L.Button onClick={() => setOverlay("")}>完成</L.Button>}><L.Input placeholder="名称"/><L.Select options={options} aria-label="弹窗内选择"/></L.Modal>
    <L.Drawer open={overlay === "drawer"} onClose={() => setOverlay("")} title="抽屉验收"><L.Input placeholder="抽屉内输入"/></L.Drawer>
    <L.CommandPalette open={overlay === "command"} onOpenChange={open => !open && setOverlay("")} items={[{key:"a",label:"新建文件"},{key:"b",label:"保存文件"}]}/>
  </>;
}
