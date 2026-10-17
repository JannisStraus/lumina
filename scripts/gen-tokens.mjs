import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const presetSource = fs.readFileSync(path.join(root, "src/components/Theme/presets.ts"), "utf8");
const compiled = ts.transpileModule(presetSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { LUMINA_THEME_PRESETS, ACCENT_PRESETS, ACCENT_PRESETS_DARK } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);

/** 将主题 token 转换为稳定排序的 CSS 声明块。 */
function rule(selector, tokens) {
  return `${selector} {\n${Object.entries(tokens).map(([key, value]) => `  --${key}: ${value};`).join("\n")}\n}`;
}

/** 将强调色色板转换为 CSS token 名称。 */
function accentTokens(palette) {
  return { accent: palette.accent, "accent-ink": palette.ink, "accent-soft": palette.soft, "accent-glow": palette.glow };
}

const blocks = [];
for (const mode of ["light", "dark"]) {
  const dark = mode === "dark";
  const palette = { ...ACCENT_PRESETS.sky, ...(dark ? ACCENT_PRESETS_DARK.sky : {}) };
  blocks.push(rule(dark ? '[data-theme="dark"]' : ':root, [data-theme="light"]', {
    ...LUMINA_THEME_PRESETS[mode].tokens,
    ...accentTokens(palette),
    "mask-bg": `color-mix(in oklch, black ${dark ? 55 : 18}%, transparent)`,
    "shadow-offset": `calc(${dark ? 3 : 5}px * var(--d) * var(--shadow-scale))`,
    "shadow-blur": `calc(${dark ? 8 : 12}px * var(--d) * var(--shadow-scale))`,
    "shadow-inset-offset": `calc(${dark ? 2 : 3}px * var(--d) * var(--shadow-scale))`,
    "shadow-inset-blur": `calc(${dark ? 5 : 8}px * var(--d) * var(--shadow-scale))`,
    "edge-raised": dark ? "inset 0 1px 0 rgb(255 255 255 / 0.05)" : "inset 0 0 0 transparent",
    "edge-inset": dark ? "inset 0 0 0 1px rgb(0 0 0 / 0.28)" : "inset 0 0 0 transparent",
  }));
}
for (const [key, palette] of Object.entries(ACCENT_PRESETS)) {
  blocks.push(rule(`[data-accent="${key}"]`, accentTokens(palette)));
  blocks.push(rule(`[data-theme="dark"][data-accent="${key}"]`, accentTokens({ ...palette, ...ACCENT_PRESETS_DARK[key] })));
}
const template = fs.readFileSync(path.join(root, "src/styles/tokens.source.css"), "utf8");
const output = "/* 自动生成：npm run gen:tokens；请编辑 tokens.source.css 或 Theme/presets.ts。 */\n" + template.replace("/* @theme-palettes */", blocks.join("\n\n"));
const target = path.join(root, "src/styles/tokens.css");
if (process.argv.includes("--check")) {
  if (fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n") !== output.replace(/\r\n/g, "\n")) {
    console.error("主题令牌已过期，请运行 npm run gen:tokens。");
    process.exitCode = 1;
  }
} else {
  fs.writeFileSync(target, output);
  console.log("已从主题预设生成 tokens.css。");
}
