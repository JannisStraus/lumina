import * as React from "react";
import {
  TitleBar,
  MessageContainer,
  Button,
  IconButton,
  Input,
  Tooltip,
  ThemePanel,
  ThemeProvider,
  LUMINA_THEME_PRESETS,
  useTheme,
  type AccentKey,
  type DensityMode,
  type FontKey,
  type ThemePreset,
  type ThemePresets,
  type ThemeMode,
  type ThemePanelCreateThemePayload,
  type ThemePanelDeleteThemePayload,
} from "lumina";
import { SECTIONS, NAV, DEFAULT_SECTION_ID } from "./sections/_registry";
import { useHashRoute } from "./router";
import { AnchorNav, type AnchorItem } from "./docs";
import "./playground.css";

const BUILT_IN_CUSTOM_THEME_PRESETS = {
  graphite: { ...LUMINA_THEME_PRESETS.graphite, label: "石墨", description: "冷暗" },
  porcelain: { ...LUMINA_THEME_PRESETS.porcelain, label: "瓷白", description: "清亮" },
  assistant: { ...LUMINA_THEME_PRESETS.assistant, label: "助手", description: "Soft" },
  assistantDark: { ...LUMINA_THEME_PRESETS.assistantDark, label: "助手暗", description: "Soft" },
  ember: { ...LUMINA_THEME_PRESETS.ember, label: "余烬", description: "暖暗" },
} satisfies ThemePresets;

const USER_THEME_STORAGE_KEY = "lumina:user-themes";

interface StoredUserTheme {
  label: string;
  tone: string;
  preset: ThemePreset;
  createdAt: number;
}

type StoredUserThemes = Record<string, StoredUserTheme>;

const loadStoredUserThemes = (): StoredUserThemes => {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(USER_THEME_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredUserThemes;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const persistStoredUserThemes = (themes: StoredUserThemes): void => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(USER_THEME_STORAGE_KEY, JSON.stringify(themes));
  } catch {
    /* localStorage may be disabled in some embedded previews. */
  }
};

const getStoredUserThemePresets = (): ThemePresets =>
  Object.fromEntries(
    Object.entries(loadStoredUserThemes()).map(([key, value]) => [
      key,
      {
        ...value.preset,
        label: value.preset.label ?? value.label,
        description: value.preset.description ?? value.tone,
      },
    ])
  ) as ThemePresets;

const getInitialThemePresets = (): ThemePresets => ({
  ...BUILT_IN_CUSTOM_THEME_PRESETS,
  ...getStoredUserThemePresets(),
});

const persistCreatedTheme = (payload: ThemePanelCreateThemePayload): void => {
  const stored = loadStoredUserThemes();
  const key = String(payload.key);
  persistStoredUserThemes({
    ...stored,
    [key]: {
      label: payload.label,
      tone: payload.description,
      preset: payload.preset,
      createdAt: Date.now(),
    },
  });
};

const deleteStoredUserTheme = (payload: ThemePanelDeleteThemePayload): void => {
  const stored = loadStoredUserThemes();
  const key = String(payload.key);
  if (!(key in stored)) return;
  const { [key]: _removed, ...next } = stored;
  persistStoredUserThemes(next);
};

/* ------------------------------------------------------------------ */
/* App — wraps everything in <ThemeProvider>                           */
/* ------------------------------------------------------------------ */

export const App: React.FC = () => {
  const initialThemesRef = React.useRef<ThemePresets | null>(null);
  if (!initialThemesRef.current) initialThemesRef.current = getInitialThemePresets();

  return (
    <ThemeProvider
      themes={initialThemesRef.current}
      storageKey="lumina:theme"
    >
      <AppInner />
    </ThemeProvider>
  );
};

/* ------------------------------------------------------------------ */
/* AppInner — consumes useTheme                                        */
/* ------------------------------------------------------------------ */

const AppInner: React.FC = () => {
  const theme = useTheme();

  const [active, go] = useHashRoute(DEFAULT_SECTION_ID, (id) => id in SECTIONS);
  const [search, setSearch] = React.useState("");
  const [tweaksOpen, setTweaksOpen] = React.useState(false);
  const [navOpen, setNavOpen] = React.useState(false);
  const previewRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (previewRef.current) previewRef.current.scrollTop = 0;
    setNavOpen(false);
  }, [active]);

  /** 跳转到指定组件文档，并在窄屏下自动收起导航。 */
  const navigateTo = React.useCallback(
    (id: string): void => {
      go(id);
      setNavOpen(false);
    },
    [go]
  );

  // Section-level tweak bridge — sections still call `setTweak(key, value)`
  // (legacy API) but the actual state now lives in ThemeProvider.
  const setTweak = React.useCallback(
    (key: string, value: unknown) => {
      switch (key) {
        case "theme":
        case "mode":
          theme.setMode(value as ThemeMode);
          break;
        case "accent":
          theme.setAccent(value as AccentKey);
          break;
        case "density":
          theme.setDensity(value as DensityMode);
          break;
        case "intensity":
          theme.setIntensity(value as number);
          break;
        case "radius":
          theme.setRadius(value as number);
          break;
        case "font":
          theme.setFont(value as FontKey);
          break;
      }
    },
    [theme]
  );

  // Collect anchors from rendered .doc-block / .doc-demo elements after each section render.
  const [anchors, setAnchors] = React.useState<AnchorItem[]>([]);
  React.useEffect(() => {
    const root = previewRef.current;
    if (!root) {
      setAnchors([]);
      return;
    }
    const collect = () => {
      const items: AnchorItem[] = [];
      root.querySelectorAll<HTMLElement>(".doc-block").forEach((el) => {
        const id = el.id;
        const titleEl = el.querySelector(".doc-block-title");
        const title = (titleEl?.textContent ?? id).replace(/^#\s*/, "").trim() || id;
        if (id) items.push({ href: `#${id}`, label: title, level: 0 });
        el.querySelectorAll<HTMLElement>(".doc-demo").forEach((demo) => {
          const did = demo.id;
          const dt = demo.dataset.demoTitle ?? did;
          if (did) items.push({ href: `#${did}`, label: dt, level: 1 });
        });
      });
      setAnchors(items);
    };
    const raf = requestAnimationFrame(collect);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const filteredNav = search
    ? NAV.map((g) => ({
        ...g,
        items: g.items.filter((i) => i.label.toLowerCase().includes(search.toLowerCase())),
      })).filter((g) => g.items.length)
    : NAV;

  const section = SECTIONS[active] ?? SECTIONS[DEFAULT_SECTION_ID];
  const Component = section.Component;

  return (
    <div className="window">
      <TitleBar
        platform="mac"
        title={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 600 }}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 7,
                background: "var(--bg)",
                boxShadow: "var(--neu-shadow-subtle)",
                display: "inline-grid",
                placeItems: "center",
                color: "var(--accent)",
                fontWeight: 700,
                fontSize: 11,
              }}
            >
              L
            </span>
            <span>Lumina</span>
            <span style={{ color: "var(--fg-subtle)", fontSize: 12, fontWeight: 400 }}>· {section.eyebrow}</span>
          </span>
        }
        actions={
          <div className="pg-title-actions">
            <IconButton
              className="pg-chip pg-nav-toggle"
              icon="menu"
              size="sm"
              tip="组件导航"
              aria-expanded={navOpen}
              aria-controls="playground-navigation"
              onClick={() => setNavOpen((open) => !open)}
            />
            <Tooltip content={`切换 ${theme.colorScheme === "light" ? "深色" : "浅色"} 模式`}>
              <IconButton
                className="pg-chip"
                icon={theme.colorScheme === "light" ? "moon" : "sun"}
                size="sm"
                tip={`切换 ${theme.colorScheme === "light" ? "深色" : "浅色"} 模式`}
                onClick={() =>
                  theme.update({
                    mode: theme.colorScheme === "light" ? "dark" : "light",
                    colorScheme: undefined,
                    tokens: {},
                  })
                }
              />
            </Tooltip>
            <Tooltip content="Tweaks 面板">
              <IconButton
                className={`pg-chip ${tweaksOpen ? "on" : ""}`}
                icon="sliders"
                size="sm"
                tip="Tweaks 面板"
                onClick={() => setTweaksOpen((o) => !o)}
              />
            </Tooltip>
          </div>
        }
      />

      <div className="main">
        {navOpen && (
          <button
            type="button"
            className="pg-nav-mask"
            aria-label="关闭组件导航"
            onClick={() => setNavOpen(false)}
          />
        )}
        <aside id="playground-navigation" className={`pg-sidebar ${navOpen ? "open" : ""}`}>
          <div className="search">
            <Input
              size="sm"
              leadingIcon="search"
              placeholder="搜索组件..."
              value={search}
              onValueChange={setSearch}
            />
          </div>

          {filteredNav.map((g) => (
            <React.Fragment key={g.group}>
              <div className="group-label">{g.group}</div>
              {g.items.map((it) => (
                <Button
                  key={it.id}
                  variant="ghost"
                  size="sm"
                  className={`nav-item ${active === it.id ? "active" : ""}`}
                  onClick={() => navigateTo(it.id)}
                >
                  <span className="dot" />
                  <span>{it.label}</span>
                </Button>
              ))}
            </React.Fragment>
          ))}

          <div className="sb-foot">v0.1 · Neumorphic</div>
        </aside>

        <main className="preview" ref={previewRef}>
          <div className="preview-header">
            <div>
              <div className="eyebrow">{section.eyebrow}</div>
              <h1>{section.title}</h1>
              <p>{section.desc}</p>
            </div>
            <div className="meta">
              <span>React · 18</span>
              <span>
                {new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" })}
              </span>
            </div>
          </div>
          <div className={anchors.length > 1 ? "doc-with-anchor" : ""}>
            <div>
              <Component
                go={go}
                setTweak={setTweak}
                openTweaks={() => setTweaksOpen(true)}
                scrollRoot={previewRef}
              />
            </div>
            {anchors.length > 1 && <AnchorNav items={anchors} rootRef={previewRef} />}
          </div>
        </main>
      </div>

      <IconButton
        className={`tweaks-fab ${tweaksOpen ? "active" : ""}`}
        icon="sliders"
        size="sm"
        tip="Tweaks"
        onClick={() => setTweaksOpen((o) => !o)}
        aria-label="Tweaks"
      />
      {tweaksOpen && <TweaksPanel />}

      <MessageContainer />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* TweaksPanel — the playground now uses the real ThemePanel component */
/* ------------------------------------------------------------------ */

const TweaksPanel: React.FC = () => (
  <div className="tweaks-panel">
    <ThemePanel
      className="tweaks-theme-panel"
      title="Tweaks"
      description="实时调整设计参数 · 驱动 useTheme()"
      createThemeKeyPrefix="user"
      onCreateTheme={persistCreatedTheme}
      onDeleteTheme={deleteStoredUserTheme}
    />
  </div>
);
