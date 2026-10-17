import { isBrowser, isTransientThemeMode } from "./themeConfig";
import { ThemeConfig } from "./themeConfigTypes";

/** 主题持久化结构的版本号。 */
/* ---------------------------- Persistence ------------------------------- */

export const THEME_STORAGE_VERSION = 1;

/** localStorage 中带版本号的主题配置封装。 */
export interface PersistedThemeEnvelope {
  version: number;
  config: Partial<ThemeConfig>;
}

/** 判断持久化数据是否采用当前的版本化封装。 */
export function isPersistedThemeEnvelope(value: unknown): value is PersistedThemeEnvelope {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<PersistedThemeEnvelope>;
  return typeof candidate.version === "number" && !!candidate.config && typeof candidate.config === "object";
}

/** 读取主题配置并兼容早期未包装的数据。 */
export function loadPersisted(key: string | undefined): Partial<ThemeConfig> | null {
  if (!key || !isBrowser) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    const persisted = isPersistedThemeEnvelope(parsed)
      ? parsed.config
      : (parsed as Partial<ThemeConfig>);
    if (isTransientThemeMode(persisted.mode)) {
      localStorage.removeItem(key);
      return null;
    }
    return persisted;
  } catch {
    return null;
  }
}

/** 保存主题配置，跳过临时预览模式。 */
export function persist(key: string | undefined, cfg: ThemeConfig): void {
  if (!key || !isBrowser) return;
  if (isTransientThemeMode(cfg.mode)) return;
  try {
    const payload: PersistedThemeEnvelope = {
      version: THEME_STORAGE_VERSION,
      config: cfg,
    };
    localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    /* quota exceeded / disabled storage — ignore */
  }
}
