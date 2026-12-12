import { useMemo, useState } from 'react';
import type { ComponentDefinition, Locale } from '../types';
import { libraryCategory, libraryComponentMatches, libraryGroups, variantLabel } from '../i18n';

export const libraryStatusLabels: Record<string, string> = { all: 'همه وضعیت‌ها', stable: 'پایدار', experimental: 'آزمایشی', deprecated: 'قدیمی' };
export function libraryResults(components: ComponentDefinition[], query: string, category: string, status: string) {
  return components.filter(item => (status === 'all' || item.status === status)
    && libraryComponentMatches(item, query) && (category === 'all' || libraryCategory(item.type) === category));
}
export function chooseLibraryVariant(component: ComponentDefinition, id: string): ComponentDefinition {
  const choice = component.variants.find(item => item.id === id);
  return choice && component.variants[0]?.id !== id
    ? { ...component, variants: [choice, ...component.variants.filter(item => item.id !== id)] } : component;
}
export function useLibraryFilters(components: ComponentDefinition[]) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const matched = useMemo(() => libraryResults(components, query, 'all', status), [components, query, status]);
  const visible = useMemo(() => matched.filter(item => category === 'all' || libraryCategory(item.type) === category), [matched, category]);
  const groups = libraryGroups.filter(group => components.some(item => libraryCategory(item.type) === group.id));
  const reset = () => { setQuery(''); setCategory('all'); setStatus('all'); };
  return { query, setQuery, category, setCategory, status, setStatus, matched, visible, groups, reset };
}
export function LibraryFilters({ filters, compact = false }: { filters: ReturnType<typeof useLibraryFilters>; compact?: boolean }) {
  return <div className="space-y-2">
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="min-w-0 text-xs leading-5 font-medium text-slate-600">نام، کاربرد یا طرح</span>
        <button type="button" onClick={filters.reset} className="shrink-0 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100" title="پاک‌کردن جستجو و فیلترها">پاک‌کردن</button>
      </div>
      <input type="search" dir="auto" aria-label="جستجوی کامپوننت‌ها براساس نام، کاربرد یا طرح" placeholder="جستجو…" value={filters.query} onChange={e => filters.setQuery(e.target.value)} className="block w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
    </div>
    <div className={compact ? 'grid gap-2' : 'grid gap-2 sm:grid-cols-2'}>
      <label className="min-w-0 text-xs font-medium text-slate-600">دسته‌بندی
        <select value={filters.category} onChange={e => filters.setCategory(e.target.value)} className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-800">
          <option value="all">همه دسته‌ها ({filters.matched.length})</option>
          {filters.groups.map(group => <option key={group.id} value={group.id}>{group.label} ({filters.matched.filter(item => libraryCategory(item.type) === group.id).length})</option>)}
        </select>
      </label>
      <label className="min-w-0 text-xs font-medium text-slate-600">وضعیت
        <select value={filters.status} onChange={e => filters.setStatus(e.target.value)} className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-800">
          {Object.entries(libraryStatusLabels).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </div>
    <p role="status" className="text-xs tabular-nums text-slate-600">{filters.visible.length} کامپوننت · {filters.visible.reduce((sum,item) => sum + item.variants.length, 0)} طرح</p>
  </div>;
}
export function libraryPreviewUrl(component: ComponentDefinition, variant: string, locale: Locale): string {
  const url = new URL('studio_component_preview.php', window.location.href);
  url.searchParams.set('type', component.type); url.searchParams.set('variant', variant); url.searchParams.set('locale', locale);
  return url.toString();
}
export function PreviewLanguage({ locale, onChange }: { locale: Locale; onChange: (value: Locale) => void }) {
  return <div role="group" aria-label="زبان پیش‌نمایش" className="flex shrink-0 rounded-lg border border-slate-200 bg-white p-1 text-xs">
    {(['fa','en'] as const).map(value => <button type="button" key={value} aria-pressed={locale === value} onClick={() => onChange(value)} className={`rounded-md px-3 py-1.5 ${locale === value ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{value === 'fa' ? 'فارسی' : 'English'}</button>)}
  </div>;
}
export function VariantPicker({ component, value, onChange }: { component: ComponentDefinition; value: string; onChange: (id: string) => void }) {
  return <label className="block min-w-0 text-xs font-medium text-slate-600">طرح ({component.variants.length})
    <select aria-label={`انتخاب طرح ${component.label}`} value={value} onChange={e => onChange(e.target.value)} className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-800">
      {component.variants.map(item => <option key={item.id} value={item.id}>{variantLabel(item.id, item.label)}</option>)}
      {!component.variants.length && <option value="">پیش‌فرض</option>}
    </select>
  </label>;
}
// Keep previews read-only: no scripts, no forms, no pointer navigation. Full preview uses document height where accessible.
export function LibraryPreviewFrame({ component, variant, locale, full = false }: { component: ComponentDefinition; variant: string; locale: Locale; full?: boolean }) {
  const [height, setHeight] = useState(420);
  const [loaded, setLoaded] = useState(false);
  return <div className={`relative overflow-hidden bg-white ${full ? '' : 'h-56'}`}>
    {!loaded && <div role="status" className="absolute inset-0 flex items-center justify-center bg-slate-50 text-xs text-slate-500">در حال بارگذاری پیش‌نمایش…</div>}
    <iframe title={`پیش‌نمایش ${component.label}، ${variant}`} src={libraryPreviewUrl(component, variant, locale)}
      sandbox="allow-same-origin" loading={full ? 'eager' : 'lazy'} tabIndex={-1} className="pointer-events-none block w-full border-0"
      style={{height: full ? height : 224}} onLoad={event => {
        if (full) {
          try {
            const doc = event.currentTarget.contentDocument;
            const content = doc?.querySelector('.cms-page') ?? doc?.body;
            if (content) setHeight(Math.min(2800, Math.max(300, Math.ceil(content.getBoundingClientRect().height + 48))));
          } catch { /* fallback height for unavailable documents */ }
        }
        setLoaded(true);
      }} />
  </div>;
}
