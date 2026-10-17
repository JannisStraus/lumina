import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AutoComplete, Button, Cascader, Checkbox, Collapse, ColorPicker, Input, LUMINA_THEME_PRESETS, MessageContainer, RadioGroup, Segmented, Select, Slider, Spin, Tabs, Text, Textarea, message } from "../src";
import { useOverlayZIndex } from "../src/utils/overlayStack";

afterEach(() => { act(() => message.clear()); cleanup(); document.documentElement.style.removeProperty("--z-modal"); });

const options = [{ value: 0, label: "列表" }, { value: 1, label: "禁用", disabled: true }, { value: 2, label: "网格" }];

describe("统一组件契约", () => {
  it("Segmented 受控值 0 不会被内部状态覆盖，键盘跳过禁用项", () => {
    const onChange = vi.fn();
    const { rerender } = render(<Segmented options={options} value={0} onChange={onChange} />);
    const first = screen.getByRole("radio", { name: "列表" }) as HTMLInputElement;
    const last = screen.getByRole("radio", { name: "网格" }) as HTMLInputElement;
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(document.activeElement).toBe(last);
    expect(first.checked).toBe(true);
    expect(last.checked).toBe(false);
    rerender(<Segmented options={options} value={2} onChange={onChange} />);
    expect(last.checked).toBe(true);
  });

  it("Segmented 非受控模式保留 ref、原生属性、实例样式和表单提交", () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(<form><Segmented ref={ref} name="view" defaultValue={0} options={options}
      className="consumer" id="view" data-custom="yes" aria-label="视图" theme="mint" style={{ padding: 7 }} /></form>);
    fireEvent.click(screen.getByRole("radio", { name: "网格" }));
    expect(new FormData(container.querySelector("form")!).get("view")).toBe("2");
    expect(ref.current?.id).toBe("view");
    expect(ref.current?.classList.contains("consumer")).toBe(true);
    expect(ref.current?.style.padding).toBe("7px");
    expect(ref.current?.dataset.custom).toBe("yes");
    expect(ref.current?.getAttribute("aria-label")).toBe("视图");
  });

  it("RadioGroup 的 segmented 变体复用选择器并保留表单互斥语义", () => {
    const { container } = render(<form><RadioGroup variant="segmented" name="view" defaultValue={0} options={options} /></form>);
    expect(container.querySelector(".lmn-segmented")).not.toBeNull();
    const first = screen.getByRole("radio", { name: "列表" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(new FormData(container.querySelector("form")!).get("view")).toBe("2");
  });

  it("Tabs 的 segmented 变体保留 tabpanel 关联与受控切换", () => {
    const onChange = vi.fn();
    const items = [{ key: "a", label: "概览", content: "概览内容" }, { key: "b", label: "禁用", disabled: true }, { key: "c", label: "设置", content: "设置内容" }];
    const { rerender } = render(<Tabs variant="segmented" activeKey="a" items={items} onChange={onChange} />);
    const first = screen.getByRole("tab", { name: "概览" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith("c");
    expect(screen.getByRole("tabpanel").textContent).toBe("概览内容");
    rerender(<Tabs variant="segmented" activeKey="c" items={items} onChange={onChange} />);
    const tab = screen.getByRole("tab", { name: "设置" });
    const panel = screen.getByRole("tabpanel");
    expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(tab.id);
  });

  it("新增 invalid 输出到实际交互控件，允许显式 ARIA 覆盖", () => {
    render(<><Cascader invalid options={[]} aria-label="地区"/><AutoComplete invalid options={[]} aria-label="搜索"/>
      <Slider invalid range defaultValue={[20, 80]} ariaLabel={["起点", "终点"]}/><Textarea invalid aria-label="说明"/>
      <Input invalid aria-label="名称"/><Select invalid options={[]} aria-label="选择"/>
      <RadioGroup invalid options={[{value:"a",label:"单选"}]}/><ColorPicker invalid aria-label="颜色"/>
      <ColorPicker invalid><Button aria-label="自定义颜色">颜色</Button></ColorPicker>
      <Checkbox invalid aria-invalid={false} label="确认"/></>);
    for (const name of ["地区", "搜索", "起点", "终点", "说明", "名称", "选择", "单选", "颜色", "自定义颜色"]) expect(screen.getByLabelText(name).getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("checkbox", { name: "确认" }).getAttribute("aria-invalid")).toBe("false");
  });

  it("新旧尺寸名称行为兼容，新增 soft 与 xs 不泄漏属性", () => {
    const { container } = render(<><Collapse size="small" items={[]}/><Spin size="small"/><Button variant="soft" size="xs">操作</Button></>);
    expect(container.querySelector(".collapse.sm")).not.toBeNull();
    expect((screen.getByRole("status") as HTMLElement).style.width).toBe("14px");
    expect(screen.getByRole("button").classList.contains("soft")).toBe(true);
    expect(screen.getByRole("button").hasAttribute("size")).toBe(false);
  });

  it("tone 优先于旧 type 且不会成为无效 DOM 属性", () => {
    render(<><Text tone="success" type="danger">状态</Text><MessageContainer/></>);
    const text = screen.getByText("状态");
    expect(text.classList.contains("success")).toBe(true);
    expect(text.hasAttribute("tone")).toBe(false);
    act(() => { message.open({ tone: "danger", type: "success", content: "错误提示", duration: 0 }); });
    expect(document.querySelector(".message.error")).not.toBeNull();
  });

  it("动态浮层读取自定义的语义基线", () => {
    document.documentElement.style.setProperty("--z-modal", "60000");
    /** 输出动态层级以验证宿主 token。 */
    function Probe() { const zIndex = useOverlayZIndex(true, undefined, "modal"); return <div data-testid="layer" style={{ zIndex }} />; }
    render(<Probe/>);
    expect(Number(screen.getByTestId("layer").style.zIndex)).toBeGreaterThan(60000);
  });
});

/** 按 sRGB 相对亮度公式读取六位十六进制预设颜色。 */
function luminance(hex: string): number {
  const channels = hex.slice(1).match(/.{2}/g)!.map(value => parseInt(value, 16) / 255)
    .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

/** 计算两个不透明预设色之间的对比度。 */
function contrast(a: string, b: string): number { const values = [luminance(a), luminance(b)].sort((x, y) => y - x); return (values[0] + 0.05) / (values[1] + 0.05); }

it("所有内置预设的辅助文字至少 4.5，弱提示至少 3.0", () => {
  for (const preset of Object.values(LUMINA_THEME_PRESETS)) {
    expect(contrast(preset.tokens["fg-muted"], preset.tokens.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(preset.tokens["fg-subtle"], preset.tokens.bg)).toBeGreaterThanOrEqual(3);
  }
});
