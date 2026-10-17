const reported = new Set<string>();

/** 开发环境按旧 API 名称仅提示一次；生产环境和测试环境保持安静。 */
export function warnDeprecated(component: string, oldName: string, replacement: string): void {
  if (process.env.NODE_ENV !== "development") return;
  const key = `${component}.${oldName}`;
  if (reported.has(key)) return;
  reported.add(key);
  console.warn(`[Lumina] ${key} 已弃用，请使用 ${replacement}；旧写法仍然兼容。`);
}
