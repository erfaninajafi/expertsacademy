import { useEffect, useMemo, useState } from 'react';
import type { ComponentDefinition, Device, MediaItem, PageDocument, PageSection, PropSchema, ThemeTokens } from '../types';
import { findComponent, useEditor } from '../store';
import { Field, isVariantFieldVisible, isVisualParameter, matchesParameterSearch, visualParameterGroup, visualParameterGroups, visualParameterHelp, visualParameterLabel, visualParameterOption } from './Fields';
import { MediaPicker } from './MediaPicker';
import { deviceLabel, fieldLabel } from '../i18n';
import type { ApiClient } from '../api';
import { PublishedThemePanel } from './PublishedThemePanel';
import './Inspector.css';

interface Props {
  api: ApiClient;
  document: PageDocument;
  definitions: Map<string, ComponentDefinition>;
  section: PageSection | null;
  canEdit: boolean;
  media?: MediaItem[];
  onUpload?: (file: File, alt: string) => Promise<void>;
  onDeleteSection: (id: string) => void;
}

type Tab = 'page' | 'section' | 'block';

const inputClass =
  'w-full min-h-9 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] leading-5 text-slate-900 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';
const labelClass = 'mb-1 block text-[13px] font-medium leading-5 text-slate-600';
const cardClass = 'rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm';

const DEVICES: Device[] = ['desktop', 'tablet', 'mobile'];

// EA_PERSIAN_COLOR_LABELS_V1 — presentation only.
const PAGE_COLOR_LABELS = {
  brand: 'رنگ اصلی برند',
  accent: 'رنگ تأکیدی',
  canvas: 'رنگ پس‌زمینه صفحه',
  surface: 'رنگ پس‌زمینه کارت‌ها',
  text: 'رنگ متن اصلی',
  muted: 'رنگ متن فرعی',
  border: 'رنگ حاشیه‌ها',
} as const;

// EA_INSPECTOR_LEFT_UI_REDESIGN_V1 - accessible, compact collapsible groups.
function Row({ title, children, defaultOpen = true }: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultOpen);
  return (
    <section className={`ea-inspector-group${expanded ? ' is-open' : ''}`}>
      <h3 className="ea-inspector-group-heading">
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}
          className="ea-inspector-group-toggle">
          <span className="ea-inspector-group-heading-text">{title}</span>
          <svg className="ea-inspector-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </h3>
      {expanded && <div className="ea-inspector-group-content">{children}</div>}
    </section>
  );
}

function PagePanel({ document, canEdit, media }: { document: PageDocument; canEdit: boolean; media?: MediaItem[] }) {
  const [ogOpen, setOgOpen] = useState(false);
  const setTitle = useEditor((state) => state.setTitle);
  const setSeo = useEditor((state) => state.setSeo);
  const setTheme = useEditor((state) => state.setTheme);
  const setSettings = useEditor((state) => state.setSettings);
  const tokens = document.theme?.tokens;
  const centralTheme = document.theme?.source === 'central';
  const mode = tokens?.mode ?? 'light';
  const colors = tokens?.colors?.[mode] ?? {};

  if (!tokens?.typography || !tokens.colors) {
    return <p className="text-sm text-slate-500">این صفحه از سند پوستهٔ قدیمی بدون گروه‌های توکن فعلی استفاده می‌کند. برای ویرایش، پیش‌نویس جدید بسازید یا پوسته اعمال کنید.</p>;
  }

  const patchTokens = (patch: Partial<ThemeTokens>): void => setTheme({ ...tokens, ...patch });
  const patchColors = (patch: Record<string, string>): void =>
    patchTokens({ colors: { ...tokens.colors, [mode]: { ...colors, ...patch } } });

  return (
    <div className="grid gap-3">
      <Row title="اطلاعات صفحه">
        <div>
          <label className={labelClass} htmlFor="page-title">عنوان</label>
          <input id="page-title" className={inputClass} maxLength={200} value={document.title} disabled={!canEdit}
            onChange={(event) => setTitle(event.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
          <span>زبان <strong className="block text-slate-900">{document.locale}</strong></span>
          <span>جهت <strong className="block text-slate-900">{document.direction}</strong></span>
        </div>
      </Row>

      <Row title="سئو و نمایش در جست‌وجو" defaultOpen={false}>
        <div>
          <label className={labelClass} htmlFor="seo-title">عنوان سئو</label>
          <input id="seo-title" className={inputClass} maxLength={120} value={document.seo.title} disabled={!canEdit}
            onChange={(event) => setSeo('title', event.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="seo-description">توضیحات متا</label>
          <textarea id="seo-description" rows={3} maxLength={320} className={inputClass} value={document.seo.description}
            disabled={!canEdit} onChange={(event) => setSeo('description', event.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="seo-keywords">کلیدواژه‌ها (با ویرگول جدا شوند)</label>
          <input id="seo-keywords" className={inputClass} value={document.seo.keywords.join(', ')} disabled={!canEdit}
            onChange={(event) => setSeo('keywords', event.target.value.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 20))} />
        </div>
        <div>
          <label className={labelClass} htmlFor="seo-canonical">نشانی کانونیکال</label>
          <input id="seo-canonical" className={inputClass} value={document.seo.canonical} disabled={!canEdit}
            onChange={(event) => setSeo('canonical', event.target.value)} />
        </div>
        <div>
          <label className={labelClass}>تصویر اجتماعی (Open Graph)</label>
          {document.seo.ogImage ? (
            <div className="flex items-center gap-2">
              <span className="truncate rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">{document.seo.ogImage.id}</span>
              <button type="button" className="text-xs font-medium text-indigo-700" disabled={!canEdit}
                onClick={() => setOgOpen(true)}>تغییر</button>
              <button type="button" className="text-xs font-medium text-red-700" disabled={!canEdit}
                onClick={() => setSeo('ogImage', null)}>حذف</button>
            </div>
          ) : (
            <button type="button" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700" disabled={!canEdit}
              onClick={() => setOgOpen(true)}>انتخاب تصویر اجتماعی</button>
          )}
          <MediaPicker open={ogOpen} onOpenChange={setOgOpen} items={media ?? []} title="انتخاب تصویر اجتماعی"
            onSelect={(item) => setSeo('ogImage', { id: item.id, alt: item.alt_text })} />
        </div>
        <div>
          <label className={labelClass} htmlFor="seo-robots">ربات‌ها</label>
          <select id="seo-robots" className={inputClass} value={document.seo.robots ?? 'index,follow'} disabled={!canEdit}
            onChange={(event) => setSeo('robots', event.target.value as NonNullable<PageDocument['seo']['robots']>)}>
            <option value="index,follow">index,follow</option>
            <option value="noindex,follow">noindex,follow</option>
            <option value="index,nofollow">index,nofollow</option>
            <option value="noindex,nofollow">noindex,nofollow</option>
          </select>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3" aria-label="پیش‌نمایش جست‌وجو">
          <p className="text-[11px] uppercase tracking-wide text-slate-500">پیش‌نمایش جست‌وجو</p>
          <p className="mt-1 truncate text-sm font-medium text-blue-800">{document.seo.title || document.title}</p>
          <p className="truncate text-[11px] text-emerald-700">{document.seo.canonical || 'نشانی کانونیکال تنظیم نشده است'}</p>
          <p className="mt-1 line-clamp-2 text-xs text-slate-600">{document.seo.description || 'هنوز توضیحات متایی وجود ندارد.'}</p>
          <p className="mt-2 text-[11px] text-slate-500">{document.seo.keywords.length} keyword(s)</p>
        </div>
      </Row>

      <Row title="رنگ‌ها و سبک کلی صفحه" defaultOpen={false}>
        {centralTheme && <p className="text-xs text-slate-600" role="status">پوسته مرکزی فعال است. این مقادیر، نسخه اختصاصی محفوظ صفحه هستند؛ برای تغییرشان ابتدا حالت اختصاصی را انتخاب کنید.</p>}
        <fieldset disabled={!canEdit || centralTheme} className="grid min-w-0 gap-3 border-0 p-0 disabled:opacity-60">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={labelClass} htmlFor="token-mode">حالت</label>
            <select id="token-mode" className={inputClass} value={mode} disabled={!canEdit}
              onChange={(event) => patchTokens({ mode: event.target.value as ThemeTokens['mode'] })}>
              <option value="light">روشن</option>
              <option value="dark">تیره</option>
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="token-shadow">سایه</label>
            <select id="token-shadow" className={inputClass} value={tokens.shadow} disabled={!canEdit}
              onChange={(event) => patchTokens({ shadow: event.target.value as ThemeTokens['shadow'] })}>
              <option value="soft">نرم</option>
              <option value="crisp">تیز</option>
              <option value="none">هیچ</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(['brand', 'accent', 'canvas', 'surface', 'text', 'muted', 'border'] as const).map((key) => (
            <label key={key} className="text-xs font-medium text-slate-600">
              {PAGE_COLOR_LABELS[key]}
              <span className="mt-1 flex items-center gap-2">
                <input type="color" aria-label={`${PAGE_COLOR_LABELS[key]} — انتخاب رنگ`} value={colors[key] ?? '#000000'} disabled={!canEdit}
                  onChange={(event) => patchColors({ [key]: event.target.value })}
                  className="h-9 w-10 rounded border border-slate-300" />
                <input dir="ltr" style={{ textAlign: 'left' }} aria-label={`${PAGE_COLOR_LABELS[key]} — کد رنگ`} className={inputClass} value={colors[key] ?? ''} disabled={!canEdit}
                  onChange={(event) => patchColors({ [key]: event.target.value })} />
              </span>
            </label>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-medium text-slate-600">اندازهٔ نمایش (پیکسل)<input type="number" min={32} max={140} className={inputClass} value={tokens.typography.display} disabled={!canEdit}
              onChange={(event) => patchTokens({ typography: { ...tokens.typography, display: Number(event.target.value) } })} />
          </label>
          <label className="text-xs font-medium text-slate-600">اندازهٔ پایه (پیکسل)<input type="number" min={13} max={22} className={inputClass} value={tokens.typography.base} disabled={!canEdit}
              onChange={(event) => patchTokens({ typography: { ...tokens.typography, base: Number(event.target.value) } })} />
          </label>
          <label className="text-xs font-medium text-slate-600">فاصله بین بخش‌ها (پیکسل)
            <input type="number" min={32} max={160} className={inputClass} value={tokens.spacing.section} disabled={!canEdit}
              onChange={(event) => patchTokens({ spacing: { ...tokens.spacing, section: Number(event.target.value) } })} />
          </label>
          <label className="text-xs font-medium text-slate-600">محتوا (پیکسل)<input type="number" min={960} max={1600} className={inputClass} value={tokens.layout.container} disabled={!canEdit}
              onChange={(event) => patchTokens({ layout: { ...tokens.layout, container: Number(event.target.value) } })} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <input type="checkbox" checked={tokens.motion.enabled} disabled={!canEdit}
            onChange={(event) => patchTokens({ motion: { ...tokens.motion, enabled: event.target.checked } })} />فعال‌کردن انیمیشن ورود</label>
        </fieldset>
      </Row>

      <Row title="چیدمان و پس‌زمینه صفحه" defaultOpen={false}>
        <label className="text-xs font-medium text-slate-600">پس‌زمینه<select className={inputClass} value={document.settings.background} disabled={!canEdit}
            onChange={(event) => setSettings('background', event.target.value as PageDocument['settings']['background'])}>
            <option value="canvas">بوم</option>
            <option value="surface">سطح</option>
            <option value="muted">محو</option>
          </select>
        </label>
        <label className="text-xs font-medium text-slate-600">عرض محتوا (پیکسل)<input type="number" min={960} max={1600} className={inputClass} value={document.settings.container} disabled={!canEdit}
            onChange={(event) => setSettings('container', Number(event.target.value))} />
        </label>
      </Row>
    </div>
  );
}

function SectionPanel({ section, canEdit, onDeleteSection }: { section: PageSection; canEdit: boolean; onDeleteSection: (id: string) => void }) {
  const updateSection = useEditor((state) => state.updateSection);
  const setLayout = useEditor((state) => state.setSectionLayout);
  const setDevices = useEditor((state) => state.setDevices);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  return (
    <div className="grid gap-3">
      <Row title="تنظیمات بخش">
        <label className="text-xs font-medium text-slate-600">برچسب<input className={inputClass} maxLength={80} value={section.label} disabled={!canEdit}
            onChange={(event) => updateSection(section.id, 'label', event.target.value)} />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-medium text-slate-600">عرض<select className={inputClass} value={section.layout.width} disabled={!canEdit}
              onChange={(event) => setLayout(section.id, 'width', event.target.value as PageSection['layout']['width'])}>
              <option value="contained">محدود</option>
              <option value="full">کامل</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">پس‌زمینه<select className={inputClass} value={section.layout.background} disabled={!canEdit}
              onChange={(event) => setLayout(section.id, 'background', event.target.value as PageSection['layout']['background'])}>
              <option value="none">هیچ</option>
              <option value="canvas">بوم</option>
              <option value="surface">سطح</option>
              <option value="accent">تأکیدی</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">ستون‌ها<input type="number" min={1} max={12} className={inputClass} value={section.layout.columns} disabled={!canEdit}
              onChange={(event) => setLayout(section.id, 'columns', Number(event.target.value))} />
          </label>
          <label className="text-xs font-medium text-slate-600">فاصلهٔ عمودی (۷۲ = پیش‌فرض تم)<input type="number" min={0} max={200} className={inputClass} value={section.layout.paddingY} disabled={!canEdit}
              onChange={(event) => setLayout(section.id, 'paddingY', Number(event.target.value))} />
          </label>
          <label className="text-xs font-medium text-slate-600">فاصلهٔ شبکه (۲۴ = پیش‌فرض تم)<input type="number" min={0} max={70} className={inputClass} value={section.layout.gap} disabled={!canEdit}
              onChange={(event) => setLayout(section.id, 'gap', Number(event.target.value))} />
          </label>
        </div>
        <fieldset>
          <legend className={labelClass}>قابل مشاهده در</legend>
          <div className="flex gap-3">
            {DEVICES.map((device) => (
              <label key={device} className="flex items-center gap-1.5 text-xs text-slate-700">
                <input type="checkbox" checked={section.visibility.devices.includes(device)} disabled={!canEdit}
                  onChange={(event) => {
                    const next = event.target.checked
                      ? [...section.visibility.devices, device]
                      : section.visibility.devices.filter((item) => item !== device);
                    if (next.length > 0) setDevices(section.id, next, 'section');
                  }} />
                {deviceLabel(device)}
              </label>
            ))}
          </div>
        </fieldset>
      </Row>
      <Row title="عملیات بخش" defaultOpen={false}>
        <div className="ea-inspector-danger">
          {!deleteConfirm ? (
            <button type="button" className="ea-inspector-danger-button" disabled={!canEdit}
              onClick={() => setDeleteConfirm(true)}>حذف این بخش</button>
          ) : (
            <div className="ea-inspector-danger-confirm" role="alert">
              این بخش و تمام بلوک‌های داخل آن حذف می‌شوند. آیا مطمئن هستید؟
              <div className="ea-inspector-danger-buttons">
                <button type="button" disabled={!canEdit} onClick={() => { setDeleteConfirm(false); onDeleteSection(section.id); }}>بله، حذف شود</button>
                <button type="button" onClick={() => setDeleteConfirm(false)}>انصراف</button>
              </div>
            </div>
          )}
        </div>
      </Row>
    </div>
  );
}

// EA_COMPONENT_PARAMETER_UPGRADE_V10: shared V8/V9 rules in the actual page inspector.
type ParameterTab = 'content' | 'appearance';
type ParameterEntry = [string, PropSchema];

function parameterTitle(key: string): string {
  return isVisualParameter(key) ? visualParameterLabel(key) : fieldLabel(key);
}

function parameterSearchTerms(key: string, schema: PropSchema): string[] {
  const terms = [key, parameterTitle(key), schema.type, visualParameterHelp(key) ?? ''];
  if (isVisualParameter(key)) {
    terms.push(visualParameterGroups.find((group) => group.id === visualParameterGroup(key))?.label ?? '');
  }
  if (schema.type === 'enum') {
    terms.push(...schema.values.flatMap((option) => [option, visualParameterOption(key, option)]));
  }
  if (schema.type === 'object' || schema.type === 'list') {
    for (const [child, rule] of Object.entries(schema.type === 'object' ? schema.fields : schema.item)) {
      terms.push(...parameterSearchTerms(child, rule));
    }
  }
  return terms;
}

function blockParameterModel(definition: ComponentDefinition, variant: string, props: Record<string, unknown>, query: string) {
  const effective = { ...definition.defaultProps, ...props };
  const visible = Object.entries(definition.schema).filter(([key]) => isVariantFieldVisible(definition.type, variant, key, effective));
  const content = visible.filter(([key]) => !isVisualParameter(key));
  const appearance = visible.filter(([key]) => isVisualParameter(key));
  const search = (entries: ParameterEntry[]) => entries.filter(([key, schema]) => matchesParameterSearch(query, ...parameterSearchTerms(key, schema)));
  return {
    effective,
    content,
    appearance,
    searchedContent: search(content),
    searchedAppearance: search(appearance),
    hidden: Object.keys(definition.schema).length - visible.length,
  };
}

function resetBlockParameter(definition: ComponentDefinition, props: Record<string, unknown>, key: string): Record<string, unknown> | null {
  if (!isVisualParameter(key) || !Object.prototype.hasOwnProperty.call(definition.schema, key) || !Object.prototype.hasOwnProperty.call(definition.defaultProps, key)) return null;
  const value = definition.defaultProps[key];
  if (value === undefined) return null;
  // Defaults are JSON values from the registry; do not share mutable media objects.
  return { ...props, [key]: JSON.parse(JSON.stringify(value)) as unknown };
}

function readOnlyParameter(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return `${value.length} مورد`;
  if (typeof value === 'object') return 'محتوای ساختاریافته (فقط‌خواندنی)';
  const text = String(value);
  return text.length > 200 ? `${text.slice(0, 200)}…` : text;
}

function BlockPanel({ document, definition, canEdit, media, onUpload }: { document: PageDocument; definition: ComponentDefinition; canEdit: boolean; media?: MediaItem[]; onUpload?: (file: File, alt: string) => Promise<void> }) {
  const selected = useEditor((state) => state.selected);
  const component = findComponent(document, selected);
  const setvariants = useEditor((state) => state.setvariants);
  const updateProps = useEditor((state) => state.updateProps);
  const setDesign = useEditor((state) => state.setDesign);
  const setResponsive = useEditor((state) => state.setResponsive);
  const setAnimation = useEditor((state) => state.setAnimation);
  const setA11y = useEditor((state) => state.setA11y);
  const setDevices = useEditor((state) => state.setDevices);
  const [breakpoint, setBreakpoint] = useState<Device>('desktop');
  const [parameterTab, setParameterTab] = useState<ParameterTab>('content');
  const [parameterQuery, setParameterQuery] = useState('');

  if (!component) return <p className="text-sm text-slate-500">یک بلوک را روی بوم انتخاب کنید.</p>;
  const override = component.responsive[breakpoint] ?? {};
  const parameterModel = blockParameterModel(definition, component.variant, component.props, parameterQuery);
  const isSearching = parameterQuery.trim() !== '';
  const searched = parameterTab === 'content' ? parameterModel.searchedContent : parameterModel.searchedAppearance;
  const activeCount = parameterTab === 'content' ? parameterModel.content.length : parameterModel.appearance.length;
  const groupedAppearance = visualParameterGroups.map((group) => ({
    ...group, entries: parameterModel.searchedAppearance.filter(([key]) => visualParameterGroup(key) === group.id),
  })).filter((group) => group.entries.length > 0);

  const renderParameter = ([key, schema]: ParameterEntry, visual: boolean) => {
    const value = parameterModel.effective[key];
    const hasDefault = Object.prototype.hasOwnProperty.call(definition.defaultProps, key) && definition.defaultProps[key] !== undefined;
    const canReset = visual && canEdit && hasDefault && JSON.stringify(value) !== JSON.stringify(definition.defaultProps[key]);
    return (
      <div key={key} className="min-w-0 space-y-1.5 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
        {!canEdit ? (
          <div className="break-words text-xs text-slate-600">
            <span className="block font-medium">{parameterTitle(key)}</span>
            <span>{schema.type === 'enum' && typeof value === 'string' ? visualParameterOption(key, value) : readOnlyParameter(value)}</span>
          </div>
        ) : (
          <Field schema={schema} path={key} value={value} media={media} onUpload={onUpload}
            onChange={(next) => { if (canEdit) updateProps(component.id, { ...component.props, [key]: next }); }} />
        )}
        {visual && canEdit && hasDefault && (
          <button type="button" disabled={!canReset} aria-label={`بازنشانی ${parameterTitle(key)}`}
            className="rounded-md px-2 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:opacity-40"
            onClick={() => {
              if (!canEdit) return;
              const next = resetBlockParameter(definition, component.props, key);
              if (next !== null) updateProps(component.id, next);
            }}>↶ بازگردانی پیش‌فرض</button>
        )}
      </div>
    );
  };

  return (
    <div className="grid gap-3">
      <Row title="نوع و گونه بلوک">
        <label className="text-xs font-medium text-slate-600">گونه
          <select className={inputClass} value={component.variant} disabled={!canEdit}
            onChange={(event) => setvariants(component.id, event.target.value)}>
            {definition.variants.map((variant) => (
              <option key={variant.id} value={variant.id}>{variant.label}</option>
            ))}
          </select>
        </label>
        <p className="text-[11px] leading-5 text-slate-500">{definition.description}</p>
      </Row>

      <section className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-2.5" aria-label="پارامترهای کامپوننت">
        <div role="group" aria-label="نوع پارامترها" className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          {([['content', 'محتوا', parameterModel.content.length], ['appearance', 'ظاهر و طراحی', parameterModel.appearance.length]] as const).map(([id, title, count]) => (
            <button key={id} type="button" aria-pressed={parameterTab === id}
              className={`min-w-0 rounded-md px-2 py-2 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ${parameterTab === id ? 'bg-white text-indigo-800 shadow-sm' : 'text-slate-600'}`}
              onClick={() => setParameterTab(id)}>{title} <span className="font-normal">({count})</span></button>
          ))}
        </div>
        <div className="ea-inspector-parameter-search">
          <div className="ea-inspector-search-heading"><span>جستجوی تنظیمات</span>{parameterQuery && <button type="button" className="rounded-md px-2 py-1 text-xs text-indigo-700 hover:bg-indigo-50" onClick={() => setParameterQuery('')} aria-label="پاک کردن جستجو">پاک‌کردن</button>}</div>
          <input type="search" aria-label="جستجوی پارامترهای بلوک" placeholder="جستجو…" value={parameterQuery}
            onChange={(event) => setParameterQuery(event.target.value)} className={`${inputClass} min-w-0 flex-1`} />
        </div>
        <p role="status" className="text-[11px] leading-5 text-slate-500">{searched.length} از {activeCount} پارامتر مرتبط{parameterModel.hidden > 0 ? ` · ${parameterModel.hidden} پارامتر نامرتبط با طرح یا تنظیمات فعلی پنهان است.` : ''}</p>
        {!canEdit && <p className="rounded-md bg-slate-50 p-2 text-xs text-slate-600">حالت فقط‌خواندنی؛ تنظیمات قابل تغییر نیستند.</p>}
        {searched.length === 0 && <p className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">{isSearching ? 'پارامتر مطابق جستجو یافت نشد؛ زبانه دیگر را نیز بررسی کنید.' : 'در این طرح پارامتری برای این زبانه وجود ندارد. تنظیمات عمومی بلوک در پایین قرار دارند.'}</p>}
        {parameterTab === 'content' ? (
          <div className="grid gap-3">{parameterModel.searchedContent.map((entry) => renderParameter(entry, false))}</div>
        ) : (
          <div className="grid gap-2">
            {groupedAppearance.map((group, index) => (
              <Row key={`${group.id}-${isSearching}`} title={`${group.label} (${group.entries.length})`} defaultOpen={isSearching || index === 0}>
                {group.entries.map((entry) => renderParameter(entry, true))}
              </Row>
            ))}
          </div>
        )}
      </section>

      <h3 className="px-1 text-xs font-semibold text-slate-500">تنظیمات عمومی بلوک</h3>

      <Row title="طراحی و فاصله‌گذاری" defaultOpen={false}>
        <div className="grid grid-cols-3 gap-2">
          <label className="text-xs font-medium text-slate-600">تراز<select className={inputClass} value={component.design.align} disabled={!canEdit}
              onChange={(event) => setDesign(component.id, 'align', event.target.value as typeof component.design.align)}>
              <option value="start">شروع</option>
              <option value="center">وسط</option>
              <option value="end">پایان</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">لحن<select className={inputClass} value={component.design.tone} disabled={!canEdit}
              onChange={(event) => setDesign(component.id, 'tone', event.target.value as typeof component.design.tone)}>
              <option value="default">پیش‌فرض</option>
              <option value="inverse">معکوس</option>
              <option value="accent">تأکیدی</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">فاصله<select className={inputClass} value={component.design.spacing} disabled={!canEdit}
              onChange={(event) => setDesign(component.id, 'spacing', event.target.value as typeof component.design.spacing)}>
              <option value="sm">کوچک</option>
              <option value="md">متوسط</option>
              <option value="lg">بزرگ</option>
            </select>
          </label>
        </div>
      </Row>

      <Row title="نمایش در موبایل و تبلت" defaultOpen={false}>
        <div className="flex gap-1" role="group" aria-label="نقطهٔ شکست">
          {DEVICES.map((device) => (
            <button key={device} type="button" aria-pressed={breakpoint === device} onClick={() => setBreakpoint(device)}
              className={`rounded-md px-2 py-1 text-xs font-medium ${breakpoint === device ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              {deviceLabel(device)}
            </button>
          ))}
        </div>
        <label className="text-xs font-medium text-slate-600">بازنویسی تراز<select className={inputClass} value={override.align ?? ''} disabled={!canEdit}
            onChange={(event) => setResponsive(component.id, breakpoint, event.target.value ? { ...override, align: event.target.value as 'start' | 'center' | 'end' } : { ...override, align: undefined })}>
            <option value="">ارث‌بری</option>
            <option value="start">شروع</option>
            <option value="center">وسط</option>
            <option value="end">پایان</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <input type="checkbox" checked={override.hide === true} disabled={!canEdit}
            onChange={(event) => setResponsive(component.id, breakpoint, { ...override, hide: event.target.checked })} />
          پنهان در {deviceLabel(breakpoint)}
        </label>
      </Row>

      <Row title="انیمیشن و حرکت" defaultOpen={false}>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-medium text-slate-600">پیش‌تنظیم<select className={inputClass} value={component.animation.preset === 'fade' ? 'muted' : component.animation.preset} disabled={!canEdit}
              onChange={(event) => setAnimation(component.id, 'preset', event.target.value as typeof component.animation.preset)}>
              <option value="none">هیچ</option>
              <option value="muted">محو</option>
              <option value="rise">بالا آمدن</option>
              <option value="slide">حرکت افقی</option>
              <option value="scale">بزرگ‌شدن</option>
              <option value="stagger">پله‌ای</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">مدت (میلی‌ثانیه)<input type="number" min={0} max={2000} step={20} className={inputClass} value={component.animation.duration} disabled={!canEdit}
              onChange={(event) => setAnimation(component.id, 'duration', Math.max(0, Math.min(2000, Math.round(Number(event.target.value) || 0))))} />
          </label>
          <label className="text-xs font-medium text-slate-600">تأخیر (میلی‌ثانیه)<input type="number" min={0} max={2000} step={20} className={inputClass} value={component.animation.delay} disabled={!canEdit}
              onChange={(event) => setAnimation(component.id, 'delay', Math.max(0, Math.min(2000, Math.round(Number(event.target.value) || 0))))} />
          </label>
          <label className="text-xs font-medium text-slate-600">شتاب حرکت<select className={inputClass} value={component.animation.easing === 'standard' ? 'calm' : component.animation.easing} disabled={!canEdit}
              onChange={(event) => setAnimation(component.id, 'easing', event.target.value as typeof component.animation.easing)}>
              <option value="calm">آرام</option>
              <option value="snappy">سریع و پویا</option>
            </select>
          </label>
        </div>
      </Row>

      <Row title="دسترس‌پذیری و نمایش" defaultOpen={false}>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-medium text-slate-600">نشانه<select className={inputClass} value={component.a11y.landmark} disabled={!canEdit}
              onChange={(event) => setA11y(component.id, 'landmark', event.target.value as typeof component.a11y.landmark)}>
              <option value="none">هیچ</option>
              <option value="region">ناحیه</option>
              <option value="complementary">تکمیلی</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">سطح عنوان<select className={inputClass} value={component.a11y.headingLevel} disabled={!canEdit}
              onChange={(event) => setA11y(component.id, 'headingLevel', Number(event.target.value) as 2 | 3 | 4)}>
              <option value={2}>h2</option>
              <option value={3}>h3</option>
              <option value={4}>h4</option>
            </select>
          </label>
        </div>
        <label className="text-xs font-medium text-slate-600">نام دسترس‌پذیر<input className={inputClass} maxLength={120} value={component.a11y.label} disabled={!canEdit}
            onChange={(event) => setA11y(component.id, 'label', event.target.value)} />
        </label>
        <fieldset>
          <legend className={labelClass}>قابل مشاهده در</legend>
          <div className="flex gap-3">
            {DEVICES.map((device) => (
              <label key={device} className="flex items-center gap-1.5 text-xs text-slate-700">
                <input type="checkbox" checked={component.visibility.devices.includes(device)} disabled={!canEdit}
                  onChange={(event) => {
                    const next = event.target.checked
                      ? [...component.visibility.devices, device]
                      : component.visibility.devices.filter((item) => item !== device);
                    if (next.length > 0) setDevices(component.id, next, 'component');
                  }} />
                {deviceLabel(device)}
              </label>
            ))}
          </div>
        </fieldset>
      </Row>
    </div>
  );
}

// EA_INSPECTOR_LEFT_UI_REDESIGN_V1: the actual visual LEFT panel in RTL layout.
export function Inspector({ api, document, definitions, section, canEdit, media, onUpload, onDeleteSection }: Props) {
  const selected = useEditor((state) => state.selected);
  const component = findComponent(document, selected);
  const definition = component ? definitions.get(component.type) ?? null : null;
  const [tab, setTab] = useState<Tab>('page');

  useEffect(() => {
    setTab(component ? 'block' : section ? 'section' : 'page');
  }, [component?.id, section?.id]);

  const visibleSection = useMemo(
    () => document.sections.find((item) => item.id === section?.id) ?? null,
    [document.sections, section?.id],
  );
  const componentSection = useMemo(() => component
    ? document.sections.find((item) => item.components.some((entry) => entry.id === component.id)) ?? null
    : null,
    [component?.id, document.sections],
  );
  const locationLabel = tab === 'block' && component
    ? `${document.title} / ${componentSection?.label || 'بخش'} / ${definition?.label || component.type}`
    : tab === 'section' && visibleSection ? `${document.title} / ${visibleSection.label || 'بخش'}` : document.title;
  const selectedTitle = tab === 'block' && component ? definition?.label || component.type
    : tab === 'section' ? visibleSection?.label || 'تنظیمات بخش' : document.title;

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'page', label: 'صفحه' },
    { id: 'section', label: 'بخش' },
    { id: 'block', label: 'بلوک' },
  ];

  return (
    <aside aria-label="تنظیمات صفحه، بخش و بلوک" className="ea-inspector-root" dir="rtl">
      <div className="ea-inspector-fixed-header">
        <div className="ea-inspector-topline">
          <span className="ea-inspector-logo" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 7h16M7 12h10M10 17h4" strokeLinecap="round" />
              <circle cx="8" cy="7" r="2" fill="currentColor" stroke="white" />
              <circle cx="16" cy="12" r="2" fill="currentColor" stroke="white" />
              <circle cx="12" cy="17" r="2" fill="currentColor" stroke="white" />
            </svg>
          </span>
          <span className="ea-inspector-heading">پنل تنظیمات</span>
          <span className="ea-inspector-caption">{canEdit ? 'Page Studio' : 'فقط‌خواندنی'}</span>
        </div>
        <div className="ea-inspector-context">
          <span className="ea-inspector-context-eyebrow">در حال مشاهده {tab === 'page' ? 'صفحه' : tab === 'section' ? 'بخش' : 'بلوک'}</span>
          <strong className="ea-inspector-context-title" title={selectedTitle}>{selectedTitle}</strong>
          <span className="ea-inspector-breadcrumb" title={locationLabel}>{locationLabel}</span>
        </div>
        <div role="tablist" aria-label="نوع تنظیمات" className="ea-inspector-tabs">
          {tabs.map((item) => (
            <button key={item.id} type="button" role="tab" aria-selected={tab === item.id}
              disabled={item.id === 'block' && !component}
              onClick={() => setTab(item.id)}
              className={`ea-inspector-tab${tab === item.id ? ' is-selected' : ''}`}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="ea-inspector-scroll" role="tabpanel" aria-label={`تنظیمات ${tabs.find((item) => item.id === tab)?.label ?? 'صفحه'}`}>
        {tab === 'page' && <PublishedThemePanel api={api} document={document} canEdit={canEdit} />}
        {tab === 'page' && <PagePanel document={document} canEdit={canEdit} media={media} />}
        {tab === 'section' && visibleSection && (
          <SectionPanel key={visibleSection.id} section={visibleSection} canEdit={canEdit} onDeleteSection={onDeleteSection} />
        )}
        {tab === 'section' && !visibleSection && <div className="ea-inspector-empty">برای ویرایش بخش، سربرگ یک بخش را روی بوم انتخاب کنید.</div>}
        {tab === 'block' && component && definition && (
          <BlockPanel key={component.id} document={document} definition={definition} canEdit={canEdit} media={media} onUpload={onUpload} />
        )}
        {tab === 'block' && (!component || !definition) && (
          <div className="ea-inspector-empty">
            {component ? `نوع بلوک ناشناخته است: ${component.type}` : 'برای ویرایش بلوک، آن را روی بوم انتخاب کنید.'}
          </div>
        )}
      </div>
    </aside>
  );
}
