import * as React from "react";
import {
  Button,
  Card,
  Input,
  Form,
  Select,
  Table,
  Surface,
  Tag,
  ThemePanel,
  ThemeProvider,
  type ThemePanelCreateThemePayload,
  type ThemePanelDeleteThemePayload,
  type ThemePanelUpdateThemePayload,
  type ThemePresets,
} from "lumina";
import { DocPage } from "../docs";
import { Row } from "./_shared";
import { defineSection, type SectionCtx } from "./_types";

const PreviewContent: React.FC = () => (
  <Surface padding="lg" radius="xl" bordered>
    <Card title="主题预览" description="与 ThemePanel 共享同一个 ThemeProvider">
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input leadingIcon="search" placeholder="搜索任务" />
        <Row gap={8}>
          <Button variant="primary" icon="sparkle">
            执行
          </Button>
          <Button variant="ghost">取消</Button>
          <Tag tone="success" solid>
            Synced
          </Tag>
        </Row>
        <Surface tone="sunken" padding="md" radius="md">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span style={{ color: "var(--fg-muted)" }}>当前批次</span>
            <strong style={{ color: "var(--accent-ink)" }}>#0428</strong>
          </div>
        </Surface>
      </div>
    </Card>
  </Surface>
);

/** ThemePanel 长面板演示工作区的属性。 */
interface ThemePanelWorkspaceProps {
  panel: React.ReactNode;
  preview: React.ReactNode;
  height?: number;
}

/** 在受限画布内滚动面板，避免重复长案例拖垮整页阅读节奏。 */
const ThemePanelWorkspace: React.FC<ThemePanelWorkspaceProps> = ({ panel, preview, height = 720 }) => (
  <div
    className="demo-theme-workspace"
    style={{ "--demo-theme-workspace-height": `${height}px` } as React.CSSProperties}
  >
    <div className="demo-theme-panel-scroll">{panel}</div>
    <div className="demo-theme-preview">{preview}</div>
  </div>
);

const ThemePanelDemo: React.FC = () => (
  <ThemeProvider target="scope" as="div">
    <ThemePanelWorkspace panel={<ThemePanel />} preview={<PreviewContent />} />
  </ThemeProvider>
);

/** 同时展示控件内边距、表单间隔、表格行留白和浮层选项的配置效果。 */
const SpacingManagerDemo: React.FC = () => (
  <ThemeProvider target="scope" storageKey="lumina:spacing-demo">
    <ThemePanelWorkspace
      height={760}
      panel={<ThemePanel sections={["spacing", "advanced"]} title="间距管理" description="配置在当前预览区域生效" />}
      preview={
        <Card title="任务设置" bodyLayout="stack" data-testid="spacing-card">
          <Form data-testid="spacing-form">
            <Form.Item label="任务名称"><Input defaultValue="同步任务" /></Form.Item>
            <Form.Item label="执行方式">
              <Select aria-label="执行方式" defaultValue="auto" options={[{ value: "auto", label: "自动执行" }, { value: "manual", label: "手动执行" }]} />
            </Form.Item>
          </Form>
          <Button icon="check" data-testid="spacing-button">保存设置</Button>
          <Button theme={{ tokens: { paddingX: "24px", gap: "12px" } }} icon="star" data-testid="spacing-custom-button">独立内边距</Button>
          <Table rowKey="id" data-testid="spacing-table" columns={[{ key: "name", dataIndex: "name", title: "任务" }, { key: "status", dataIndex: "status", title: "状态" }]}
            data={[{ id: 1, name: "同步配置", status: "就绪" }, { id: 2, name: "备份文件", status: "等待" }]} />
        </Card>
      }
    />
  </ThemeProvider>
);

type SavedThemeEntry = Pick<ThemePanelCreateThemePayload, "key" | "label" | "description" | "preset">;

const SAVED_THEME_LIST_KEY = "lumina:theme-panel-demo:saved-themes";

function readSavedThemeEntries(): SavedThemeEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_THEME_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<SavedThemeEntry>[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is SavedThemeEntry => Boolean(entry.key && entry.label && entry.preset))
      .map((entry) => ({
        key: entry.key,
        label: entry.label,
        description: entry.description ?? "",
        preset: entry.preset,
      }));
  } catch {
    return [];
  }
}

function writeSavedThemeEntries(entries: SavedThemeEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_THEME_LIST_KEY, JSON.stringify(entries));
  } catch {
    /* ignore localStorage quota or privacy-mode failures in the demo */
  }
}

const PersistentThemePanelDemo: React.FC = () => {
  const [savedThemes, setSavedThemes] = React.useState<SavedThemeEntry[]>(() => readSavedThemeEntries());
  const themes = React.useMemo<ThemePresets>(
    () =>
      Object.fromEntries(
        savedThemes.map((entry) => [
          String(entry.key),
          {
            ...entry.preset,
            label: entry.label,
            description: entry.description,
          },
        ])
      ),
    [savedThemes]
  );

  React.useEffect(() => {
    writeSavedThemeEntries(savedThemes);
  }, [savedThemes]);

  const handleCreateTheme = React.useCallback((payload: ThemePanelCreateThemePayload) => {
    setSavedThemes((current) => {
      const nextEntry: SavedThemeEntry = {
        key: payload.key,
        label: payload.label,
        description: payload.description,
        preset: payload.preset,
      };
      return [...current.filter((entry) => String(entry.key) !== String(payload.key)), nextEntry];
    });
  }, []);

  const handleDeleteTheme = React.useCallback((payload: ThemePanelDeleteThemePayload) => {
    setSavedThemes((current) => current.filter((entry) => String(entry.key) !== String(payload.key)));
  }, []);

  const handleUpdateTheme = React.useCallback((payload: ThemePanelUpdateThemePayload) => {
    setSavedThemes((current) =>
      current.map((entry) =>
        String(entry.key) === String(payload.key)
          ? {
              key: payload.key,
              label: payload.label,
              description: payload.description,
              preset: payload.preset,
            }
          : entry
      )
    );
  }, []);

  return (
    <ThemeProvider target="scope" as="div" themes={themes} storageKey="lumina:theme-panel-demo:active-theme">
      <ThemePanelWorkspace
        height={620}
        panel={<ThemePanel
          sections={["presets", "advanced"]}
          onCreateTheme={handleCreateTheme}
          onDeleteTheme={handleDeleteTheme}
          onUpdateTheme={handleUpdateTheme}
        />}
        preview={<Surface padding="lg" radius="xl" bordered>
          <Card title="外部主题库" description={`已保存 ${savedThemes.length} 个主题`}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Input leadingIcon="search" placeholder="搜索任务" />
              <Row gap={8}>
                <Button variant="primary" icon="sparkle">
                  执行
                </Button>
                <Button variant="ghost">取消</Button>
                <Tag tone="success" solid>
                  Synced
                </Tag>
              </Row>
              <Surface tone="sunken" padding="md" radius="md">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <span style={{ color: "var(--fg-muted)" }}>回灌状态</span>
                  <strong style={{ color: "var(--accent-ink)" }}>{savedThemes.length || "0"}</strong>
                </div>
              </Surface>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {savedThemes.length === 0 ? (
                  <Tag>等待保存</Tag>
                ) : (
                  savedThemes.map((entry) => (
                    <Tag key={String(entry.key)} tone={entry.preset.base === "dark" ? "info" : "success"}>
                      {entry.label}
                    </Tag>
                  ))
                )}
              </div>
            </div>
          </Card>
        </Surface>}
      />
    </ThemeProvider>
  );
};

const CompactPanelDemo: React.FC = () => (
  <ThemeProvider target="scope" accent="violet" as="div">
    <ThemePanelWorkspace
      height={460}
      panel={<ThemePanel
        compact
        title="微调"
        description={null}
        sections={["accent", "shadow", "radius"]}
        showReset={false}
      />}
      preview={<PreviewContent />}
    />
  </ThemeProvider>
);

const SectionThemePanel: React.FC<SectionCtx> = () => (
  <DocPage
    whenToUse={
      <>
        <p>
          ThemePanel 是可直接放进应用的主题快速控制面板。它读取最近的 ThemeProvider,
          并通过 useTheme 修改 mode、命名主题、强调色、阴影、圆角、字体、密度及间距。默认折叠的高级调整区可继续编辑 token / palette,
          也可以基于当前主题快照保存新的命名主题。
        </p>
        <ul className="doc-usecase-list">
          <li>开发期/内部工具想快速调试主题</li>
          <li>桌面应用想把主题设置作为偏好面板的一部分</li>
          <li>需要让用户基于当前外观快速保存自己的主题预设,并在深度模式下覆写 token / palette</li>
          <li>需要给某个局部 ThemeProvider 提供即时可视化调节</li>
        </ul>
      </>
    }
    demos={[
      {
        id: "spacing",
        title: "间距与内边距管理",
        description: "支持整体留白、内边距、内容间隔、外间距四种倍率；可选择按钮、表格等组件精调长度。数字失焦后转为 px，清空恢复默认。间距配置可随主题保存，刷新预览仍保留。",
        span: 2,
        code: `<ThemeProvider target="scope" storageKey="app:spacing">
  <ThemePanel sections={["spacing", "advanced"]} />
  <Card title="任务设置" bodyLayout="stack">
    <Form>
      <Form.Item label="任务名称"><Input defaultValue="同步任务" /></Form.Item>
      <Form.Item label="执行方式">
        <Select defaultValue="auto" options={[{ value: "auto", label: "自动执行" }, { value: "manual", label: "手动执行" }]} />
      </Form.Item>
    </Form>
    <Button icon="check">保存设置</Button>
    <Button theme={{ tokens: { paddingX: "24px", gap: "12px" } }}>独立内边距</Button>
    <Table rowKey="id" columns={[{ key: "name", dataIndex: "name", title: "任务" }]} data={[{ id: 1, name: "同步配置" }]} />
  </Card>
</ThemeProvider>`,
        render: () => <SpacingManagerDemo />,
      },
      {
        id: "basic",
        title: "完整面板",
        description: "默认包含浅色、深色、瓷白、助手、助手暗五个主题卡片,并提供简洁/深度两档新建主题入口;高级调整区可编辑当前主题的 token、palette 和自定义字体,默认主题另存时可填写新主题名和副标题,非默认主题可直接改名、修改副标题后保存。",
        span: 2,
        code: `<ThemeProvider>
  <ThemePanel />
</ThemeProvider>`,
        render: () => <ThemePanelDemo />,
      },
      {
        id: "persistence",
        title: "外部保存与回灌",
        description: "onCreateTheme / onUpdateTheme / onDeleteTheme 会把新建、另存为、更新和删除事件交给业务侧;主题名和卡片第二行副标题会分别通过 payload.label / payload.description 传出,业务侧保存后通过 ThemeProvider themes 回灌。",
        span: 2,
        code: `import { ThemeProvider, ThemePanel, type ThemePresets } from "lumina";

const [themes, setThemes] = React.useState<ThemePresets>({});

<ThemeProvider themes={themes} storageKey="app:theme">
  <ThemePanel
    sections={["presets", "advanced"]}
    onCreateTheme={(payload) => {
      setThemes((current) => ({
        ...current,
        [String(payload.key)]: payload.preset,
      }));
      saveThemeToServerOrStorage(payload);
    }}
    onDeleteTheme={(payload) => {
      setThemes((current) => {
        const { [String(payload.key)]: removed, ...next } = current;
        return next;
      });
      deleteThemeFromServerOrStorage(payload);
    }}
    onUpdateTheme={(payload) => {
      setThemes((current) => ({
        ...current,
        [String(payload.key)]: payload.preset,
      }));
      saveThemeToServerOrStorage(payload);
    }}
  />
</ThemeProvider>`,
        render: () => <PersistentThemePanelDemo />,
      },
      {
        id: "compact",
        title: "精简面板",
        description: "用 sections 控制展示哪些调节项,适合放进抽屉、设置页侧栏或开发调试区。",
        span: 2,
        code: `<ThemePanel
  compact
  title="微调"
  description={null}
  sections={["accent", "shadow", "radius"]}
  showReset={false}
/>`,
        render: () => <CompactPanelDemo />,
      },
    ]}
    api={[
      {
        title: "ThemePanel",
        rows: [
          { prop: "title", description: "面板标题;传 null 可隐藏标题文本", type: "ReactNode", default: `"主题"` },
          { prop: "description", description: "面板副标题", type: "ReactNode", default: `"快速调整当前 Lumina 主题"` },
          { prop: "sections", description: "显示哪些设置分区；spacing 管理全局及组件类型的间距，advanced 编辑 token / palette，shadow 控制阴影。默认包含 spacing。", type: "ThemePanelSection[]" },
          { prop: "modeOptions", description: "模式切换项", type: "ThemePanelModeOption[]" },
          { prop: "presetOptions", description: "命名主题预设卡片;不传时使用浅色/深色/瓷白/助手/助手暗 + theme.themes,也可完全由业务侧控制", type: "ThemePanelPresetOption[]" },
          { prop: "defaultCustomAccent", description: "自定义强调色初始值", type: "string", default: `"#845ef7"` },
          { prop: "allowCreateTheme", description: "在预设区显示新建主题流程", type: "boolean", default: "true" },
          { prop: "defaultCreateThemeName", description: "新建主题的默认名称", type: "string", default: `"我的主题"` },
          { prop: "createThemeKeyPrefix", description: "生成自建主题 mode key 时使用的前缀", type: "string", default: `"user"` },
          { prop: "onCreateTheme", description: "保存自建主题或高级区命名另存为后的回调;主题名和副标题通过 payload.label / payload.description 传出,业务侧可把 payload.preset 存起来并通过 ThemeProvider themes 回灌", type: "(payload: ThemePanelCreateThemePayload) => void" },
          { prop: "allowDeleteTheme", description: "为非默认主题显示删除按钮;默认主题不会显示删除入口", type: "boolean", default: "true" },
          { prop: "onDeleteTheme", description: "删除非默认主题后的回调,业务侧可同步删除外部存储", type: "(payload: ThemePanelDeleteThemePayload) => void" },
          { prop: "allowUpdateTheme", description: "在高级调整区为非默认主题显示保存修改能力;默认主题保存时会另存为新主题", type: "boolean", default: "true" },
          { prop: "onUpdateTheme", description: "覆盖保存非默认主题修改后的回调;名称和副标题修改通过 payload.label / payload.description 传出,另存为仍走 onCreateTheme", type: "(payload: ThemePanelUpdateThemePayload) => void" },
          { prop: "showReset", description: "显示重置按钮", type: "boolean", default: "true" },
          { prop: "compact", description: "紧凑布局", type: "boolean", default: "false" },
        ],
      },
      {
        title: "默认预设常量",
        rows: [
          { prop: "THEME_PANEL_DEFAULT_PRESET_OPTIONS", description: "ThemePanel 默认卡片列表: 浅色、深色、瓷白、助手、助手暗", type: "ThemePanelPresetOption[]" },
          { prop: "THEME_PANEL_DEFAULT_THEME_PRESETS", description: "默认卡片背后的 ThemePreset 配置", type: "Record<string, ThemePreset>" },
        ],
      },
      {
        title: "ThemePanelPresetOption",
        rows: [
          { prop: "key", description: "主题 mode key;若存在于 theme.themes 会应用对应 preset", type: "ThemeMode", required: true },
          { prop: "label", description: "卡片标题", type: "ReactNode", required: true },
          { prop: "description", description: "卡片说明", type: "ReactNode" },
          { prop: "preset", description: "可选 preset;点击时会注册并应用", type: "ThemePreset" },
        ],
      },
      {
        title: "ThemePanelCreateThemePayload",
        rows: [
          { prop: "key", description: "保存后注册到 ThemeProvider 的 mode key", type: "ThemeMode" },
          { prop: "label", description: "用户输入的主题名称", type: "string" },
          { prop: "description", description: "用户输入的主题副标题,会显示在主题卡片第二行", type: "string" },
          { prop: "preset", description: "最终保存到 theme.themes 的主题配置", type: "ThemePreset" },
          { prop: "presetOption", description: "可直接追加到受控 presetOptions 的卡片配置", type: "ThemePanelPresetOption" },
        ],
      },
      {
        title: "ThemePanelUpdateThemePayload",
        rows: [
          { prop: "key", description: "被更新的主题 mode key", type: "ThemeMode" },
          { prop: "label", description: "被更新主题的展示名称", type: "string" },
          { prop: "description", description: "被更新主题的副标题,会显示在主题卡片第二行", type: "string" },
          { prop: "preset", description: "从当前面板状态生成的新主题配置", type: "ThemePreset" },
          { prop: "previousPreset", description: "更新前的主题配置", type: "ThemePreset" },
          { prop: "presetOption", description: "可直接回灌到受控 presetOptions 的卡片配置", type: "ThemePanelPresetOption" },
        ],
      },
      {
        title: "ThemePanelDeleteThemePayload",
        rows: [
          { prop: "key", description: "被删除的主题 mode key", type: "ThemeMode" },
          { prop: "label", description: "被删除主题的展示名称", type: "string" },
          { prop: "description", description: "被删除主题的说明文案", type: "string" },
          { prop: "preset", description: "删除前的主题配置;如果对应 key 不存在于 ThemeProvider themes 则为空", type: "ThemePreset" },
        ],
      },
    ]}
  />
);

export default defineSection({
  id: "themepanel",
  group: "起步",
  order: 40,
  label: "ThemePanel 主题面板",
  eyebrow: "FOUNDATION",
  title: "ThemePanel 主题面板",
  desc: "可复用的主题快速调节面板,直接驱动最近的 ThemeProvider。",
  Component: SectionThemePanel,
});
