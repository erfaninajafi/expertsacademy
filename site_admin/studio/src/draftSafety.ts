import type { PageDocument, PageRecord } from './types';

export interface DraftBackup { pageId: string; document: PageDocument; at: number; baseVersion?: number }
const key = (id: string) => `ea-studio:backup:${id}`;
export function backupDraft(page: PageRecord, document: PageDocument): boolean {
  try { window.localStorage.setItem(key(page.id), JSON.stringify({ pageId: page.id, document, at: Date.now(), baseVersion: page.version })); return true; }
  catch { return false; }
}
export function clearDraftBackup(id: string): void {
  try { window.localStorage.removeItem(key(id)); } catch { /* storage unavailable */ }
}
export function readDraftBackup(page: PageRecord): DraftBackup | null {
  try {
    const raw = window.localStorage.getItem(key(page.id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DraftBackup>;
    const doc = parsed.document;
    if (!doc || (parsed.pageId !== undefined && parsed.pageId !== page.id) || !Number.isFinite(parsed.at) || doc.locale !== page.locale || !Array.isArray(doc.sections) || !doc.sections.every(section => section && Array.isArray(section.components)) || !doc.theme || !doc.settings || !doc.seo || typeof doc.title !== 'string') return null;
    if (JSON.stringify(doc) === JSON.stringify(page.document)) { clearDraftBackup(page.id); return null; }
    return { pageId: page.id, document: doc, at: parsed.at!, baseVersion: parsed.baseVersion };
  } catch { return null; }
}
export function savedDraftState(current: { page: PageRecord | null; draft: PageDocument | null }, target: PageRecord, snapshot: PageDocument, updated: PageRecord) {
  if (current.page?.id !== target.id || current.page.version !== target.version || updated.id !== target.id || !current.draft) return null;
  const dirty = current.draft !== snapshot;
  return { page: updated, draft: dirty ? current.draft : (updated.document ? structuredClone(updated.document) : snapshot), dirty, lastMergeKey: null, lastMergeAt: 0 };
}
