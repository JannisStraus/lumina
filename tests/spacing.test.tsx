import * as React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider, applyTheme, useTheme } from "../src/components/Theme";
import { ThemePanel } from "../src/components/ThemePanel";
import { Button } from "../src/components/Button";
import { Card } from "../src/components/Card";
import { Select } from "../src/components/Select";

/** 把真实主题状态展示出来，验证管理器写入与持久化结果。 */
function SpacingState() {
  const theme = useTheme();
  return <output data-testid="spacing-state">{JSON.stringify({ tokens: theme.tokens, components: theme.components })}</output>;
}

/** 读取页面公开的主题状态，不依赖组件内部 Hook 状态。 */
function readState() {
  return JSON.parse(screen.getByTestId("spacing-state").textContent ?? "{}");
}

beforeEach(() => {
  Object.defineProperty(window, "matchMedia", { configurable: true, value: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("style");
  document.documentElement.removeAttribute("data-theme");
  vi.restoreAllMocks();
});

describe("通用留白配置", () => {
  it("组件倍率继承全局，精确长度按类型与实例合并，并隔离嵌套业务组件", () => {
    render(
      <ThemeProvider target="scope" tokens={{ "spacing-scale": "0.8", "gap-scale": "0.5" }}
        components={{ Button: { tokens: { paddingX: "10px" } } }}>
        <Button data-testid="button" theme={{ tokens: { paddingX: "6px", gap: "2px" } }} style={{ padding: 3 }}>保存</Button>
        <Card data-testid="outer" theme={{ tokens: { paddingX: "30px", "spacing-scale": "0.2" } }}>
          <Card data-testid="inner">业务子组件</Card>
        </Card>
      </ThemeProvider>
    );
    const button = screen.getByTestId("button");
    expect(button.style.getPropertyValue("--lmn-button-spacing-scale")).toBe("0.8");
    expect(button.style.getPropertyValue("--lmn-button-padding-x")).toBe("6px");
    expect(button.style.getPropertyValue("--lmn-button-gap")).toBe("2px");
    expect(button.style.padding).toBe("3px");
    expect(screen.getByTestId("inner").style.getPropertyValue("--lmn-card-padding-x")).toBe("initial");
    expect(screen.getByTestId("inner").style.getPropertyValue("--lmn-card-spacing-scale")).toBe("0.8");
  });

  it("子树留白传递给 Select 浮层，更新与移除时不会残留旧配置", () => {
    /** 构造可以更新的同一组件子树。 */
    const content = (scale?: string) => (
      <ThemeProvider target="scope" tokens={scale ? { "spacing-scale": scale, "ctrl-pad-x": "9px" } : {}}>
        <Select aria-label="任务" defaultOpen options={[{ value: "a", label: "任务 A" }]} />
      </ThemeProvider>
    );
    const { rerender } = render(content("0.6"));
    const popup = screen.getByRole("listbox");
    expect(popup.style.getPropertyValue("--spacing-scale")).toBe("0.6");
    expect(popup.style.getPropertyValue("--ctrl-pad-x")).toBe("9px");
    rerender(content("0.3"));
    expect(popup.style.getPropertyValue("--spacing-scale")).toBe("0.3");
    rerender(content());
    expect(popup.style.getPropertyValue("--spacing-scale")).toBe("");
  });

  it("静态命令式作用域的留白更新会刷新纯 Portal", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    applyTheme(host, { tokens: { "spacing-scale": "0.4", "overlay-body-padding": "8px" } });
    render(<Select defaultOpen options={[{ value: "a", label: "选项" }]} />, { container: host });
    expect(screen.getByRole("listbox").style.getPropertyValue("--spacing-scale")).toBe("0.4");
    act(() => applyTheme(host, { tokens: { "spacing-scale": "0.7" } }));
    expect(screen.getByRole("listbox").style.getPropertyValue("--spacing-scale")).toBe("0.7");
    expect(screen.getByRole("listbox").style.getPropertyValue("--overlay-body-padding")).toBe("");
    host.remove();
  });

  it("管理器支持倍率为零和长度输入，重置仅清理间距字段", () => {
    render(<ThemeProvider target="scope" tokens={{ "--spacing-scale": "1.2", "custom-token": "keep" }}>
      <ThemePanel sections={["spacing"]} /><SpacingState />
    </ThemeProvider>);
    fireEvent.keyDown(screen.getByRole("slider", { name: "整体留白倍率" }), { key: "Home" });
    expect(readState().tokens["spacing-scale"]).toBe("0");
    expect(readState().tokens["--spacing-scale"]).toBeUndefined();
    const field = screen.getByRole("textbox", { name: "控件水平内边距" });
    fireEvent.change(field, { target: { value: "1." } });
    expect((field as HTMLInputElement).value).toBe("1.");
    fireEvent.change(field, { target: { value: "12" } });
    fireEvent.blur(field);
    expect(readState().tokens["ctrl-pad-x"]).toBe("12px");
    fireEvent.click(screen.getByRole("button", { name: "恢复当前范围的间距" }));
    expect(readState().tokens).toEqual({ "custom-token": "keep" });
  });

  it("管理器按组件修改内边距，保留其他组件与插槽配置", () => {
    render(<ThemeProvider target="scope" components={{ Button: { colors: { fg: "red" }, styles: { root: { fontWeight: 700 } } }, Card: { tokens: { paddingX: "11px" } } }}>
      <ThemePanel sections={["spacing"]} /><SpacingState />
    </ThemeProvider>);
    fireEvent.click(screen.getByRole("combobox", { name: "间距配置范围" }));
    fireEvent.click(screen.getByRole("option", { name: "按钮", exact: true }));
    const field = screen.getByRole("textbox", { name: "水平内边距", exact: true });
    fireEvent.change(field, { target: { value: "0.5rem" } });
    fireEvent.blur(field);
    expect(readState().components.Button.tokens["padding-x"]).toBe("0.5rem");
    expect(readState().components.Button.colors.fg).toBe("red");
    expect(readState().components.Button.styles.root.fontWeight).toBe(700);
    expect(readState().components.Card.tokens.paddingX).toBe("11px");
  });

  it("间距和组件覆盖随主题持久化，兼容原来的版本并同步其他窗口", async () => {
    const storageKey = "spacing-test";
    localStorage.setItem(storageKey, JSON.stringify({ version: 1, config: { tokens: { "padding-scale": "0.75" }, components: { Button: { tokens: { paddingX: "8px" } } } } }));
    render(<ThemeProvider target="scope" storageKey={storageKey}><ThemePanel sections={["spacing"]} /><SpacingState /></ThemeProvider>);
    expect(readState().tokens["padding-scale"]).toBe("0.75");
    fireEvent.keyDown(screen.getByRole("slider", { name: "整体留白倍率" }), { key: "ArrowLeft" });
    await waitFor(() => expect(JSON.parse(localStorage.getItem(storageKey)!).config.tokens["spacing-scale"]).toBe("0.95"));
    const nextValue = JSON.stringify({ version: 1, config: { tokens: { "gap-scale": "0.25" }, components: { Button: { tokens: { paddingX: "6px" } } } } });
    localStorage.setItem(storageKey, nextValue);
    act(() => window.dispatchEvent(new StorageEvent("storage", { key: storageKey, newValue: nextValue, storageArea: localStorage })));
    expect(readState().tokens["gap-scale"]).toBe("0.25");
    expect(readState().components.Button.tokens.paddingX).toBe("6px");
  });

  it("新建主题保留通用留白与组件内边距，草稿编辑后保存完整配置", () => {
    const onCreateTheme = vi.fn();
    render(<ThemeProvider target="scope" tokens={{ "spacing-scale": "0.8", "app-custom": "keep" }}
      components={{ Button: { tokens: { paddingX: "9px" } } }}>
      <ThemePanel sections={["presets", "spacing"]} onCreateTheme={onCreateTheme} />
    </ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: "新建主题", exact: true }));
    const field = screen.getByRole("textbox", { name: "控件水平内边距", exact: true });
    fireEvent.change(field, { target: { value: "11px" } });
    fireEvent.blur(field);
    fireEvent.click(screen.getByRole("button", { name: "保存主题", exact: true }));
    expect(onCreateTheme).toHaveBeenCalledTimes(1);
    const preset = onCreateTheme.mock.calls[0][0].preset;
    expect(preset.tokens).toMatchObject({ "spacing-scale": "0.8", "ctrl-pad-x": "11px", "app-custom": "keep" });
    expect(preset.components.Button.tokens.paddingX).toBe("9px");
  });
});
