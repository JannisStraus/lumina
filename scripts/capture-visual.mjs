import fs from "node:fs/promises";
import path from "node:path";

/** 使用已经打开的 Codex 内置浏览器 tab 采集矩阵；此脚本不会创建浏览器进程。 */
export async function captureVisualMatrix(tab, { baseUrl = "http://127.0.0.1:5173", outputDir }) {
  await fs.mkdir(outputDir, { recursive: true });
  const results = [];
  for (const theme of ["light", "dark"]) {
    for (const density of ["compact", "comfortable", "spacious"]) {
      const name = `${theme}-${density}`;
      await tab.goto(`${baseUrl}/visual.html?theme=${theme}&density=${density}`);
      await tab.playwright.getByRole("heading", { name: `Lumina 组件验收 · ${theme} · ${density}`, exact: true }).waitFor({ state: "visible" });
      await tab.playwright.locator('[data-visual-ready="true"]').waitFor({ state: "visible" });
      const measurements = await tab.playwright.evaluate(() => {
        const density = document.documentElement.dataset.density;
        const sizes = density === "compact" ? [28, 36, 44] : density === "spacious" ? [36, 44, 52] : [32, 40, 48];
        return {
          components: Array.from(document.querySelectorAll("[data-visual-component]")).map(node => node.getAttribute("data-visual-component")),
          rows: Array.from(document.querySelectorAll("[data-size-row]")).map((row, index) => ({
            size: row.getAttribute("data-size-row"), expected: sizes[index],
            heights: Array.from(row.querySelectorAll(".btn,.input-wrap,.select-trigger,.lmn-segmented,.cp-trigger,.tabs-nav")).map(node => node.getBoundingClientRect().height),
          })),
          disabledOpacity: Array.from(document.querySelectorAll(".btn:disabled,.input-wrap.disabled,.select.disabled,.checkbox.disabled,.radio.disabled,.switch.disabled")).map(node => getComputedStyle(node).opacity),
          nestedShadow: getComputedStyle(document.querySelector(".visual-nested .btn")).boxShadow,
          viewport: { width: innerWidth, height: innerHeight },
        };
      });
      if (measurements.rows.some(row => row.heights.some(height => Math.abs(height - row.expected) > 0.1))) throw new Error(`${name} 控件高度不一致：${JSON.stringify(measurements.rows)}`);
      if (measurements.disabledOpacity.some(value => value !== "1")) throw new Error(`${name} 禁用控件仍在降低不透明度`);
      if (measurements.components.length < 51) throw new Error(`${name} 全组件样例没有加载完整`);
      await fs.writeFile(path.join(outputDir, `${name}.png`), await tab.screenshot({ fullPage: true }));
      results.push({ name, ...measurements });
    }
  }
  await fs.writeFile(path.join(outputDir, "measurements.json"), JSON.stringify(results, null, 2));
  return results;
}

/** 采集真正打开的 Modal、Drawer 和 CommandPalette，覆盖 Portal 内的深浅主题。 */
export async function captureOverlayStates(tab, { baseUrl = "http://127.0.0.1:5173", outputDir }) {
  await fs.mkdir(outputDir, { recursive: true });
  const captures = [];
  for (const theme of ["light", "dark"]) {
    for (const overlay of ["modal", "drawer", "command"]) {
      await tab.goto(`${baseUrl}/visual.html?theme=${theme}&density=comfortable&overlay=${overlay}`);
      await tab.playwright.getByRole("dialog").waitFor({ state: "visible" });
      await tab.playwright.locator('[data-visual-ready="true"]').waitFor({ state: "attached" });
      const name = `${theme}-${overlay}`;
      await fs.writeFile(path.join(outputDir, `${name}.png`), await tab.screenshot({ fullPage: false }));
      captures.push(name);
    }
  }
  return captures;
}
