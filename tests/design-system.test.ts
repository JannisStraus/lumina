import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

describe("设计系统样式边界", () => {
  it("公共 base 不再匹配宿主页面的无类名原生控件或通用工具类", () => {
    const css = postcss.parse(fs.readFileSync("src/styles/base.css", "utf8"));
    const escaped: string[] = [];
    css.walkRules(rule => { if (!rule.selector.includes("data-lumina-component")) escaped.push(rule.selector); });
    expect(escaped).toEqual([]);
  });

  it("组件不再降低禁用状态透明度，不含全属性过渡或硬编码字号", () => {
    const violations: string[] = [];
    for (const entry of fs.readdirSync("src/components")) {
      const file = path.join("src/components", entry, `${entry}.css`);
      if (!fs.existsSync(file)) continue;
      postcss.parse(fs.readFileSync(file, "utf8")).walkDecls(declaration => {
        const selector = declaration.parent?.type === "rule" ? declaration.parent.selector : "";
        if (declaration.prop === "opacity" && /disabled/.test(selector) && Number(declaration.value) < 1) violations.push(`${entry}: disabled opacity`);
        if (declaration.prop === "transition" && /\ball\b/.test(declaration.value)) violations.push(`${entry}: transition all`);
        if (declaration.prop === "font-size" && /\dpx/.test(declaration.value)) violations.push(`${entry}: fixed font size`);
      });
    }
    expect(violations).toEqual([]);
  });
});
