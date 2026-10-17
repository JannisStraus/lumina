import * as React from "react";
import { Button, Form, message, Switch } from "lumina";
import { DocPage } from "../docs";
import { Row } from "./_shared";
import { defineSection, type SectionCtx } from "./_types";

const SectionSwitch: React.FC<SectionCtx> = () => {
  const [v, setV] = React.useState(true);
  return (
    <DocPage
      whenToUse={<p>表示两种相互对立状态的切换,例如开/关、启用/禁用。</p>}
      demos={[
      { id: "unified-contract", title: "统一尺寸与状态", description: "统一尺寸与主题变量，实例样式仍优先。", code: "<Switch size=\"sm\" label=\"SM\"/><Switch size=\"md\" label=\"MD\"/><Switch size=\"lg\" label=\"LG\"/>", render: () => (<Row><Switch size="sm" label="SM"/><Switch size="md" label="MD"/><Switch size="lg" label="LG"/></Row>) },
        {
          id: "basic",
          title: "基础用法",
          code: `<Switch checked={v} onChange={setV} label="开启通知" />`,
          render: () => (
            <Row>
              <Switch checked={v} onChange={setV} label="开启通知" />
            </Row>
          ),
        },
        {
          id: "native-form",
          title: "Lumina 表单校验",
          description: "通过 Form.Item 与 message 提供一致的组件反馈，不再触发浏览器原生 required 气泡。name / value 仍会透传到真实 checkbox。",
          code: `<Form
  layout="inline"
  onFinish={() => message.success({ key: "switch-validation", content: "通知已开启" })}
  onFinishFailed={() => message.warning({ key: "switch-validation", content: "请先开启通知" })}
>
  <Form.Item
    name="notifications"
    valuePropName="checked"
    rules={[{
      required: true,
      message: "请开启通知",
      validator: (_rule, checked) => checked
        ? Promise.resolve()
        : Promise.reject(new Error("请开启通知")),
    }]}
  >
    <Switch name="notifications" value="enabled" label="开启通知" />
  </Form.Item>
  <Button type="submit">验证提交</Button>
</Form>`,
          render: () => (
            <Form
              layout="inline"
              onFinish={() => message.success({ key: "switch-validation", content: "通知已开启" })}
              onFinishFailed={() => message.warning({ key: "switch-validation", content: "请先开启通知" })}
            >
              <Form.Item
                name="notifications"
                valuePropName="checked"
                rules={[{
                  required: true,
                  message: "请开启通知",
                  validator: (_rule, checked) => checked
                    ? Promise.resolve()
                    : Promise.reject(new Error("请开启通知")),
                }]}
              >
                <Switch name="notifications" value="enabled" label="开启通知" />
              </Form.Item>
              <Button type="submit" size="sm">验证提交</Button>
            </Form>
          ),
        },
        {
          id: "size",
          title: "尺寸",
          description: "提供 sm / md 两档。",
          code: `<Switch size="sm" defaultChecked />
<Switch defaultChecked />`,
          render: () => (
            <Row>
              <Switch size="sm" defaultChecked />
              <Switch defaultChecked />
            </Row>
          ),
        },
        {
          id: "disabled",
          title: "禁用",
          code: `<Switch disabled label="不可用" />
<Switch disabled defaultChecked label="禁用且开启" />`,
          render: () => (
            <Row>
              <Switch disabled label="不可用" />
              <Switch disabled defaultChecked label="禁用且开启" />
            </Row>
          ),
        },
        {
          id: "children",
          title: "轨道内文本",
          description: "checkedChildren / unCheckedChildren 在轨道内显示简短文字(如 ON/OFF)。",
          code: `<Switch defaultChecked checkedChildren="ON" unCheckedChildren="OFF" />
<Switch defaultChecked checkedChildren="1" unCheckedChildren="0" />`,
          render: () => (
            <Row>
              <Switch defaultChecked checkedChildren="ON" unCheckedChildren="OFF" />
              <Switch checkedChildren="1" unCheckedChildren="0" />
              <Switch size="sm" defaultChecked checkedChildren="是" unCheckedChildren="否" />
            </Row>
          ),
        },
      ]}
      api={[
        {
          title: "Switch",
          rows: [
            { prop: "checked / defaultChecked", description: "受控/初始", type: "boolean" },
            { prop: "onChange", description: "状态变更", type: "(checked: boolean) => void" },
            { prop: "label", description: "右侧文案", type: "ReactNode" },
            { prop: "checkedChildren", description: "轨道内选中状态文本/图标", type: "ReactNode" },
            { prop: "unCheckedChildren", description: "轨道内未选中状态文本/图标", type: "ReactNode" },
            { prop: "size", description: "尺寸", type: `"sm" | "md" | "lg"`, default: `"md"` },
            { prop: "name / value", description: "原生表单字段名与开启时提交的值", type: "string" },
            { prop: "required / form", description: "原生必填约束与关联 form id", type: "boolean / string" },
            { prop: "invalid", description: "错误态，可由 Form.Item 自动注入", type: "boolean", default: "false" },
            { prop: "disabled", description: "禁用", type: "boolean", default: "false" },
          ],
        },
      ]}
    />
  );
};

export default defineSection({
  id: "switch",
  group: "表单",
  order: 20,
  label: "Switch 开关",
  eyebrow: "DATA ENTRY",
  title: "Switch 开关",
  desc: "二元状态切换器。",
  Component: SectionSwitch,
});
