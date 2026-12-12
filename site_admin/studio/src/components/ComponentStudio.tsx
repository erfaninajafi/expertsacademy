import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, type ApiClient } from '../api';
import type {
  ComponentContract,
  ComponentPreset,
  ComponentVersion,
  Locale,
  StudioComponent,
  StudioConfig,
} from '../types';
import { componentLabel, deviceLabel, fieldLabel, localizeComponent, variantLabel, libraryGroups, libraryCategory, libraryCategoryLabel, libraryComponentMatches } from '../i18n';
import { isVariantFieldVisible, isVisualParameter, visualParameterLabel, visualParameterOption, visualParameterHelp, readPresetObject, updatePresetParameter, visualParameterGroups, visualParameterGroup, matchesParameterSearch, resetVisualParameter } from './Fields';

type Tone = 'ok' | 'error' | 'info';
type Notify = (tone: Tone, message: string) => void;

interface Props {
  api: ApiClient;
  config: StudioConfig;
  notify: Notify;
}

const LIFECYCLE_LABELS: Record<string, string> = { all: 'همه', stable: 'پایدار', experimental: 'آزمایشی', deprecated: 'قدیمی' };
const ANIMATION_LABELS: Record<string, string> = { none: 'هیچ', muted: 'محو شدن (Fade)', rise: 'بالا آمدن', slide: 'لغزش', scale: 'بزرگ‌نمایی', stagger: 'پله‌ای' };
const TYPE_LABELS: Record<string, string> = { string: 'متن کوتاه', text: 'متن', richtext: 'متن غنی', url: 'نشانی', media: 'رسانه', number: 'عدد', boolean: 'بله/خیر', object: 'شیء', array: 'آرایه', color: 'رنگ' };

const PREVIEW_WIDTH = { mobile: '390px', tablet: '834px', desktop: '100%' } as const;

export function ComponentStudio({ api, config, notify }: Props) {
  const [catalogue, setCatalogue] = useState<StudioComponent[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [contract, setContract] = useState<ComponentContract | null>(null);
  const [contractFor, setContractFor] = useState<string | null>(null);
  const [showAllFields, setShowAllFields] = useState(false);
  const [presets, setPresets] = useState<ComponentPreset[]>([]);
  const [versions, setVersions] = useState<ComponentVersion[]>([]);
  const [variant, setvariants] = useState<string>('');
  const [locale, setLocale] = useState<Locale>('fa');
  const [viewport, setViewport] = useState<keyof typeof PREVIEW_WIDTH>('desktop');
  const [reload, setReload] = useState(0);
  // EA_CQ_CYCLE1_LANDING_LIVE_PREVIEW_V1: preview-only controls; never write a page or preset.
  const [landingSizePreview, setLandingSizePreview] = useState('default');
  const [landingAspectPreview, setLandingAspectPreview] = useState('default');
  const [landingFitPreview, setLandingFitPreview] = useState('cover');
  const [docs, setDocs] = useState('');
  const [a11y, setA11y] = useState('');
  const [tags, setTags] = useState('');
  const [lifecycle, setLifecycle] = useState<'stable' | 'experimental' | 'deprecated'>('stable');
  const [animation, setAnimation] = useState('rise');
  const [animationDuration, setAnimationDuration] = useState(480);
  const [motionSampleKey, setMotionSampleKey] = useState(0);
  const [presetName, setPresetName] = useState('');
  const [presetProps, setPresetProps] = useState('');
  const [parameterQuery, setParameterQuery] = useState('');
  const [parameterPanel, setParameterPanel] = useState<'appearance' | 'content'>('appearance');
  const [busy, setBusy] = useState<'meta' | 'preset' | 'load' | 'delete' | null>(null);
  const canPublish = config.capabilities.includes('publish');
  const requestId = useRef(0);
  const editingBusy = busy !== null && busy !== 'load';

  const component = useMemo(() => {
    const item = catalogue.find((entry) => entry.type === selected);
    return item ? { ...item, ...localizeComponent(item) } : null;
  }, [catalogue, selected]);
  // Only expose controls for the currently loaded contract and a known variant.
  const activeContract = contractFor === selected && contract?.variants.some((item) => item.id === variant) ? contract : null;
  const presetObject = useMemo(() => readPresetObject(presetProps), [presetProps]);
  const allFields = activeContract ? Object.entries(activeContract.schema) : [];
  const variantFields = allFields.filter(([key]) => isVariantFieldVisible(selected ?? '', variant, key));
  const visualFields = variantFields.flatMap(([key, rule]) => {
    if (!isVisualParameter(key) || rule.type !== 'enum' || !('values' in rule) || !Array.isArray(rule.values)) return [];
    const options = rule.values.filter((option: unknown): option is string => typeof option === 'string');
    return options.length ? [{ key, options }] : [];
  });
  const applicableVisualFields = visualFields.filter(({ key }) => isVariantFieldVisible(selected ?? '', variant, key, presetObject ?? undefined));
  const searchedVisualFields = applicableVisualFields.filter(({ key, options }) => matchesParameterSearch(parameterQuery, key, visualParameterLabel(key), visualParameterHelp(key) ?? '', visualParameterGroups.find((group) => group.id === visualParameterGroup(key))?.label ?? '', ...options.map((option) => visualParameterOption(key, option))));
  const groupedVisualFields = visualParameterGroups.map((group) => ({ ...group, fields: searchedVisualFields.filter(({ key }) => visualParameterGroup(key) === group.id) })).filter((group) => group.fields.length > 0);
  const contentFields = variantFields.filter(([key]) => !isVisualParameter(key));
  const searchedContentFields = contentFields.filter(([key, rule]) => matchesParameterSearch(parameterQuery, key, fieldLabel(key), rule.type));
  const simpleContentFields = searchedContentFields.filter(([, rule]) => rule.type === 'string' || rule.type === 'text' || rule.type === 'url');
  const advancedContentFields = searchedContentFields.filter(([, rule]) => rule.type !== 'string' && rule.type !== 'text' && rule.type !== 'url');

  const load = useCallback(async () => {
    setBusy('load');
    try {
      const response = await api.get<{ components: StudioComponent[]; categories: Array<{ id: string; label: string }> }>('components');
      setCatalogue(response.components);
      const first = selected ?? response.components[0]?.type ?? null;
      setSelected(first);
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'بارگذاری استودیوی کامپوننت ممکن نشد.');
    } finally {
      setBusy(null);
    }
  }, [api, notify, selected]);

  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const open = useCallback(async (type: string) => {
    const id = ++requestId.current;
    setContractFor(null);
    setPresets([]);
    setVersions([]);
    setBusy('load');
    try {
      const response = await api.get<{ contract: ComponentContract; presets: ComponentPreset[]; versions: ComponentVersion[] }>('component', { type });
      if (id !== requestId.current) return;
      setContract(response.contract);
      setContractFor(type);
      setShowAllFields(false);
      setParameterQuery('');
      setParameterPanel('appearance');
      setPresets(response.presets);
      setVersions(response.versions);
      setvariants(response.contract.variants[0]?.id ?? '');
      setDocs(response.contract.docs);
      setA11y(response.contract.a11y);
      setLifecycle(response.contract.status);
      setAnimation(response.contract.animation.preset);
      setAnimationDuration(Number(response.contract.animation.duration ?? 480));
      setPresetProps(JSON.stringify(response.contract.defaults, null, 2));
      setPresetName('');
    } catch (error) {
      if (id === requestId.current) notify('error', error instanceof Error ? error.message : 'بارگذاری قرارداد کامپوننت ممکن نشد.');
    } finally {
      if (id === requestId.current) setBusy(null);
    }
  }, [api, notify]);

  useEffect(() => {
    if (!selected) return;
    const item = catalogue.find((entry) => entry.type === selected);
    if (!item) return;
    setDocs(item.meta.docs);
    setA11y(item.meta.a11y);
    setTags(item.meta.tags.join(', '));
    setLifecycle(item.meta.status);
    setAnimation(item.meta.animation.preset);
    setAnimationDuration(Number(item.meta.animation.duration ?? 480));
    void open(selected);
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  const matched = useMemo(() => catalogue.filter((item) =>
    (status === 'all' || item.meta.status === status) && libraryComponentMatches(item, query, item.meta.tags)
  ), [catalogue, query, status]);
  const groups = useMemo(() => libraryGroups.map((group) => ({
    ...group, items: matched.filter((item) => libraryCategory(item.type) === group.id)
      .map((item) => ({ ...item, ...localizeComponent(item) }))
      .sort((a, b) => a.label.localeCompare(b.label, 'fa')),
  })), [matched]);
  const visibleGroups = groups.filter((group) => (category === 'all' || group.id === category) && group.items.length > 0);
  const visibleCount = visibleGroups.reduce((total, group) => total + group.items.length, 0);
  const variantCount = catalogue.reduce((total, item) => total + item.variants.length, 0);
  const chooseComponent = (type: string) => {
    if (type === selected || editingBusy) return;
    requestId.current += 1;
    setContractFor(null);
    setPresets([]);
    setVersions([]);
    setSelected(type);
  };

  const previewUrl = useMemo(() => {
    if (!selected || !activeContract) return '';
    const target = new URL(config.componentPreview, window.location.href);
    target.searchParams.set('type', selected);
    target.searchParams.set('variant', variant);
    target.searchParams.set('locale', locale);
    if (selected === 'landing') {
      target.searchParams.set('landingImageSize', landingSizePreview);
      target.searchParams.set('landingImageAspect', landingAspectPreview);
      target.searchParams.set('landingImageFit', landingFitPreview);
    }
    target.searchParams.set('reload', String(reload));
    return target.toString();
  }, [activeContract, config.componentPreview, landingSizePreview, landingAspectPreview, landingFitPreview, locale, reload, selected, variant]);

  const saveMeta = async (): Promise<void> => {
    if (!selected || !activeContract) return;
    setBusy('meta');
    try {
      await api.send('component_meta', 'PUT', {
        type: selected,
        status: lifecycle,
        docs,
        a11y,
        tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
        animation: { preset: animation, duration: animationDuration },
      });
      notify('ok', `${selected} metadata saved.`);
      await load();
    } catch (error) {
      if (error instanceof ApiError) notify('error', error.message);
      else notify('error', 'ذخیرهٔ اطلاعات کامپوننت انجام نشد.');
    } finally {
      setBusy(null);
    }
  };

  const createPreset = async (): Promise<void> => {
    if (!selected || !activeContract) return;
    const props = readPresetObject(presetProps);
    if (!props) {
      notify('error', 'ویژگی‌های پیش‌تنظیم باید JSON معتبر باشد.');
      return;
    }
    setBusy('preset');
    try {
      await api.send('preset', 'POST', { type: selected, name: presetName, variant, props });
      setPresetName('');
      const response = await api.get<{ presets: ComponentPreset[] }>('presets', { type: selected });
      setPresets(response.presets);
      notify('ok', 'پیش‌تنظیم ذخیره شد.');
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'ذخیرهٔ پیش‌تنظیم انجام نشد.');
    } finally {
      setBusy(null);
    }
  };

  const deletePreset = async (id: string): Promise<void> => {
    setBusy('delete');
    try {
      await api.send('preset_delete', 'POST', { id });
      setPresets((items) => items.filter((item) => item.id !== id));
      notify('info', 'پیش‌تنظیم حذف شد.');
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'حذف پیش‌تنظیم انجام نشد.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid gap-3 xl:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="min-w-0 rounded-xl border border-slate-200 bg-white p-3" aria-label="کتابخانه کامپوننت‌ها">
        <div className="flex items-start justify-between gap-2">
          <div><h2 className="text-base font-semibold">کتابخانه کامپوننت‌ها</h2><p className="mt-1 text-[11px] text-slate-500">{catalogue.length} کامپوننت · {variantCount} طرح</p></div>
          <button type="button" onClick={() => { setQuery(''); setCategory('all'); setStatus('all'); }} className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50">پاک‌کردن فیلترها</button>
        </div>
        <input type="search" dir="auto" aria-label="جست‌وجوی کامپوننت‌ها" placeholder="نام، کاربرد، نوع طرح یا تگ…" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-3 w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
        <div className="mt-2 grid gap-2">
          <label className="text-xs font-medium text-slate-700">دسته‌بندی
            <select aria-label="فیلتر بر اساس دسته" value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs">
              <option value="all">همهٔ دسته‌ها ({matched.length})</option>
              {groups.filter((group) => catalogue.some((item) => libraryCategory(item.type) === group.id)).map((group) => <option key={group.id} value={group.id}>{group.label} ({group.items.length})</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-700">وضعیت کامپوننت
            <select aria-label="فیلتر بر اساس چرخهٔ عمر" value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs">
              {['all', 'stable', 'experimental', 'deprecated'].map((item) => <option key={item} value={item}>{LIFECYCLE_LABELS[item] ?? item}</option>)}
            </select>
          </label>
        </div>
        <p role="status" className="my-3 text-xs text-slate-600">{visibleCount} نتیجه از {catalogue.length} کامپوننت</p>
        <div className="max-h-[64vh] space-y-4 overflow-y-auto pe-1">
          {visibleGroups.map((group) => (
            <section key={group.id} aria-label={group.label}>
              <h3 className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-slate-600"><span>{group.label}</span><span className="tabular-nums">{group.items.length}</span></h3>
              <ul className="space-y-2">
                {group.items.map((item) => (
                  <li key={item.type}>
                    <button type="button" disabled={editingBusy} onClick={() => chooseComponent(item.type)} aria-current={selected === item.type} className={`w-full rounded-lg border p-3 text-right transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:opacity-50 ${selected === item.type ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'}`}>
                      <span className="flex flex-wrap items-center justify-between gap-1"><span className="text-sm font-semibold text-slate-900">{item.label}</span><span className="text-[11px] text-slate-600">{item.variants.length} طرح</span></span>
                      <span className="mt-1 block break-words text-xs leading-5 text-slate-600">{item.description}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-500"><span dir="ltr">{item.type}</span>{item.meta.status !== 'stable' && <span>{LIFECYCLE_LABELS[item.meta.status] ?? item.meta.status}</span>}{selected === item.type && <span className="font-semibold text-indigo-700">انتخاب‌شده</span>}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {visibleCount === 0 && <p className="rounded-lg border border-dashed border-slate-300 p-4 text-xs leading-6 text-slate-600">{busy === 'load' && catalogue.length === 0 ? 'در حال بارگذاری…' : 'نتیجه‌ای یافت نشد. عبارت جستجو یا فیلترها را تغییر دهید.'}</p>}
        </div>
      </aside>

      <div className="min-w-0 space-y-3">
        {!component ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500" role="status">
            {busy === 'load' ? 'در حال بارگذاری…' : 'یک کامپوننت انتخاب کنید.'}
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex flex-wrap items-start gap-2">
                <div className="ml-auto">
                  <h3 className="text-lg font-semibold">{component.label}</h3>
                  <p className="text-xs text-slate-500">نسخهٔ v{component.version} · {libraryCategoryLabel(component.type)}</p>
                  <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600">{component.description}</p>
                </div>
                <a
                  href={`studio_gallery.php?type=${encodeURIComponent(component.type)}`}
                  onClick={(event) => {
                    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                    const source = new URL(window.location.href);
                    source.searchParams.set('view', 'components');
                    window.history.replaceState(window.history.state, '', source.toString());
                  }}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-400"
                >باز کردن در گالری</a>
              </div>
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between gap-2"><h4 className="text-xs font-semibold text-slate-700">انتخاب طرح کامپوننت</h4><span className="text-[11px] text-slate-500">{component.variants.length} طرح</span></div>
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="طرح‌های کامپوننت">
                {component.variants.map((item) => (
                  <button key={item.id} type="button" aria-pressed={!!activeContract && variant === item.id} disabled={!activeContract || editingBusy} onClick={() => setvariants(item.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${activeContract && variant === item.id ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'}`}>
                    {variantLabel(item.id, item.label)}
                  </button>
                ))}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3" role="group" aria-label="تنظیمات پیش‌نمایش">
                <button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')} className={`rounded-full px-2 py-1 text-[11px] ${locale === 'en' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>چپ‌به‌راست</button>
                <button type="button" aria-pressed={locale === 'fa'} onClick={() => setLocale('fa')} className={`rounded-full px-2 py-1 text-[11px] ${locale === 'fa' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>راست‌به‌چپ</button>
                <button type="button" onClick={() => setReload((value) => value + 1)} className="rounded-full bg-slate-100 px-2 py-1 text-[11px] text-slate-700">بارگذاری مجدد</button>
                <span className="mx-1 h-4 w-px bg-slate-200" />
                {(['mobile', 'tablet', 'desktop'] as const).map((item) => (
                  <button key={item} type="button" aria-pressed={viewport === item} onClick={() => setViewport(item)}
                    className={`rounded-full px-2 py-1 text-[11px] ${viewport === item ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{deviceLabel(item)}</button>
                ))}
              </div>
              {selected === 'landing' && (
                <section aria-label="آزمایش تنظیمات ظاهری بخش آغازین صفحه فرود" className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
                  <h4 className="text-sm font-bold text-slate-900">آزمایش تصویر در پیش‌نمایش</h4>
                  <p className="mt-1 text-xs leading-5 text-slate-700">این تنظیمات فقط برای دیدن نتیجه در استودیو هستند. برای ذخیره در صفحه، همین پارامترها را در ویرایشگر آن صفحه انتخاب کنید.</p>
                  {['waitlist', 'split-form', 'form-first', 'minimal', 'overlay'].includes(variant) ? (
                    <p className="mt-2 rounded-lg bg-white p-2 text-xs text-slate-700" role="status">در این گونه، تصویر در ستون قابل‌تغییر نمایش داده نمی‌شود؛ برای آزمایش اندازه، گونه Product، Event یا Proof را انتخاب کنید.</p>
                  ) : (
                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                      <label className="block text-xs font-medium text-slate-800">
                        <span className="mb-1 block">اندازه تصویر</span>
                        <select aria-label="اندازه تصویر در پیش‌نمایش" value={landingSizePreview} onChange={(event) => setLandingSizePreview(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-900">
                          <option value="default">پیش‌فرض</option><option value="small">کوچک</option><option value="medium">متوسط</option><option value="large">بزرگ</option><option value="extra-large">خیلی بزرگ</option><option value="full">تمام‌عرض زیر متن</option>
                        </select>
                      </label>
                      <label className="block text-xs font-medium text-slate-800">
                        <span className="mb-1 block">نسبت ابعاد</span>
                        <select aria-label="نسبت ابعاد تصویر در پیش‌نمایش" value={landingAspectPreview} onChange={(event) => setLandingAspectPreview(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-900">
                          <option value="default">پیش‌فرض</option><option value="landscape">افقی ۴:۳</option><option value="wide">عریض ۱۶:۹</option><option value="square">مربع</option><option value="portrait">عمودی</option>
                        </select>
                      </label>
                      <label className="block text-xs font-medium text-slate-800">
                        <span className="mb-1 block">جاگیری تصویر</span>
                        <select aria-label="جاگیری تصویر در پیش‌نمایش" value={landingFitPreview} onChange={(event) => setLandingFitPreview(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-900">
                          <option value="cover">پر کردن کادر</option><option value="contain">نمایش کامل تصویر</option>
                        </select>
                      </label>
                    </div>
                  )}
                </section>
              )}
              <div className="mt-2 flex justify-center overflow-x-auto rounded-lg border border-slate-200 bg-slate-50">
                {!previewUrl && busy === null && selected && <button type="button" onClick={() => void open(selected)} className="m-3 rounded-lg border border-slate-300 px-3 py-2 text-xs">تلاش مجدد</button>}
                {previewUrl ? <iframe key={`${previewUrl}-${reload}`} title="پیش‌نمایش کامپوننت" src={previewUrl} sandbox={selected === 'countdown' || selected === 'interactive-calculator' ? 'allow-scripts' : 'allow-same-origin'}
                  className="h-[52vh] shrink-0 border-0" style={{ minHeight: '360px', width: PREVIEW_WIDTH[viewport], maxWidth: '100%' }} /> : <p role="status" className="p-6 text-sm text-slate-500">{busy === 'load' ? 'در حال آماده‌سازی پیش‌نمایش…' : 'پیش‌نمایش در دسترس نیست.'}</p>}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">با همان رندر PHP و استایل سایت منتشرشده؛ پیش‌نمایش {locale === 'fa' ? 'راست‌به‌چپ' : 'چپ‌به‌راست'} با عرض {deviceLabel(viewport)}.</p>
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <h4 className="text-sm font-semibold">فراداده</h4>
                <div className="mt-2 space-y-2 text-xs">
                  <label className="block">
                    <span className="font-medium text-slate-700">چرخهٔ عمر</span>
                    <select value={lifecycle} onChange={(event) => setLifecycle(event.target.value as typeof lifecycle)} className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1">
                      {['stable', 'experimental', 'deprecated'].map((item) => <option key={item} value={item}>{LIFECYCLE_LABELS[item] ?? item}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">تگ‌ها</span>
                    <input value={tags} onChange={(event) => setTags(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1" />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">پیش‌تنظیم انیمیشن</span>
                    <select value={animation} onChange={(event) => setAnimation(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1">
                      {['none', 'muted', 'rise', 'slide', 'scale', 'stagger'].map((item) => <option key={item} value={item}>{ANIMATION_LABELS[item] ?? item}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">مدت انیمیشن (میلی‌ثانیه)</span>
                    <input type="number" min={0} max={2000} step={10} disabled={animation === 'none'} value={animationDuration}
                      onChange={(event) => setAnimationDuration(Math.max(0, Math.min(2000, Number(event.target.value) || 0)))}
                      className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1" />
                  </label>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <style>{`@keyframes eaStudioFade{from{opacity:0}to{opacity:1}} @keyframes eaStudioRise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}} @keyframes eaStudioSlide{from{opacity:0;transform:translateX(var(--ea-preview-x,12px))}to{opacity:1;transform:none}} @keyframes eaStudioScale{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}} @media(prefers-reduced-motion:reduce){.ea-studio-motion-sample{animation:none!important}}`}</style>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">نمونه حرکت (بدون ذخیره)</span>
                      <button type="button" className="rounded-md border bg-white px-2 py-1" onClick={() => setMotionSampleKey((key) => key + 1)}>اجرای مجدد</button>
                    </div>
                    <div key={`${motionSampleKey}-${animation}-${animationDuration}-${locale}`} dir={locale === 'fa' ? 'rtl' : 'ltr'} className="mt-3 grid grid-cols-3 gap-2" style={{overflow:'hidden'}}>
                      {[0, 1, 2].map((index) => <div key={index} className="ea-studio-motion-sample rounded-md bg-indigo-100 p-3 text-center text-indigo-900" style={{
                        animation: animation === 'none' ? 'none' : `${({ muted:'eaStudioFade', rise:'eaStudioRise', slide:'eaStudioSlide', scale:'eaStudioScale', stagger:'eaStudioRise' } as Record<string,string>)[animation] ?? 'eaStudioRise'} ${animationDuration}ms ease-out ${animation === 'stagger' ? index * 70 : 0}ms both`,
                        ...(locale === 'fa' ? { '--ea-preview-x': '-12px' } : {}),
                      }}>{index + 1}</div>)}
                    </div>
                    <p className="mt-2 text-[11px] leading-5 text-slate-600">نمونه مستقل برای مقایسه حرکت است؛ انیمیشن صفحه واقعی هنگام ورود به محدوده دید به فایل اجرایی سایت وابسته است.</p>
                  </div>
                  <label className="block">
                    <span className="font-medium text-slate-700">مستندات</span>
                    <textarea value={docs} onChange={(event) => setDocs(event.target.value)} rows={5} className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1 font-mono text-[11px]" />
                  </label>
                  <label className="block">
                    <span className="font-medium text-slate-700">نکات دسترس‌پذیری</span>
                    <textarea value={a11y} onChange={(event) => setA11y(event.target.value)} rows={4} className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1 text-[11px]" />
                  </label>
                  <button type="button" disabled={!canPublish || busy !== null || !activeContract} onClick={() => void saveMeta()} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40">
                    {busy === 'meta' ? 'در حال ذخیره…' : 'ذخیرهٔ فراداده'}
                  </button>
                  {!canPublish && <p className="text-[11px] text-slate-500">برای تغییر فرادادهٔ کامپوننت، دسترسی انتشار لازم است.</p>}
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <h4 className="text-sm font-semibold">قرارداد</h4>
                  {contract && (
                    <dl className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
                      <dt className="text-slate-500">رندرکننده</dt><dd className="font-medium">PHP · {contract.renderer}</dd>
                      <dt className="text-slate-500">دارایی‌ها</dt><dd className="font-medium">{contract.assets.css}</dd>
                      <dt className="text-slate-500">واکنش‌گرا</dt><dd className="font-medium">{contract.responsive.breakpoints.map((item) => deviceLabel(item)).join(' · ')}</dd>
                      <dt className="text-slate-500">راست‌به‌چپ</dt><dd className="font-medium">{contract.rtl ? 'پشتیبانی‌شده' : 'پشتیبانی‌نشده'}</dd>
                      <dt className="text-slate-500">نسخه</dt><dd className="font-medium">v{contract.version}</dd>
                      <dt className="text-slate-500">وضعیت</dt><dd className="font-medium">{LIFECYCLE_LABELS[contract.status] ?? contract.status}</dd>
                    </dl>
                  )}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                    <span>{variantFields.length} ویژگی مرتبط از {allFields.length} ویژگی قرارداد</span>
                    <label className="inline-flex cursor-pointer items-center gap-1"><input type="checkbox" checked={showAllFields} onChange={(event) => setShowAllFields(event.target.checked)} /> نمایش قرارداد کامل</label>
                  </div>
                  <div className="mt-2 max-h-56 overflow-y-auto rounded border border-slate-100">
                    <table className="w-full text-right text-[11px]">
                      <thead className="bg-slate-50 text-slate-500"><tr><th className="p-1">ویژگی</th><th className="p-1">نوع</th></tr></thead>
                      <tbody>
                        {(showAllFields ? allFields : variantFields).map(([key, rule]) => (
                          <tr key={key} className="border-t border-slate-100">
                            <td className="p-1 font-mono">{isVisualParameter(key) ? visualParameterLabel(key) : fieldLabel(key)}{'required' in rule && rule.required ? ' *' : ''}</td>
                            <td className="p-1 text-slate-600">{TYPE_LABELS[rule.type] ?? rule.type}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <h4 className="text-sm font-semibold">پیش‌تنظیم‌ها</h4>
                  <div className="mt-2 space-y-1">
                    <input value={presetName} onChange={(event) => setPresetName(event.target.value)} placeholder="نام پیش‌تنظیم" className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs" />
                    {activeContract && (
                      <div className="my-2 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <h5 className="text-sm font-bold">تنظیمات پیش‌تنظیم · {variantLabel(variant, variant)}</h5>
                        <p className="text-[11px] leading-5 text-slate-600">تنظیمات به طرح انتخابی وابسته‌اند. مقادیر پنهان حفظ می‌شوند. تغییرات این پنل فقط پیش‌تنظیم را آماده می‌کنند و به پیش‌نمایش نمونه بالا متصل نیستند.</p>
                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200 p-1" role="group" aria-label="نوع تنظیمات">
                          {([['appearance', 'ظاهر'], ['content', 'محتوا']] as const).map(([id, title]) => (
                            <button key={id} type="button" aria-pressed={parameterPanel === id} onClick={() => setParameterPanel(id)} className={`rounded-md px-2 py-2 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ${parameterPanel === id ? 'bg-white text-indigo-800 shadow-sm' : 'text-slate-600'}`}>{title}</button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <input type="search" value={parameterQuery} onChange={(event) => setParameterQuery(event.target.value)} aria-label="جستجوی تنظیمات" placeholder="جستجو در عنوان، نام یا گزینه‌ها…" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
                          {parameterQuery && <button type="button" onClick={() => setParameterQuery('')} className="rounded border bg-white px-2 py-2 text-xs">پاک کردن</button>}
                        </div>
                        {presetObject === null ? <p role="status" className="text-xs text-amber-800">ابتدا JSON پیش‌تنظیم را به یک شیء معتبر تبدیل کنید. مقادیر فعلی تغییر نکرده‌اند.</p> : parameterPanel === 'appearance' ? (
                          <>
                            <p role="status" className="text-[11px] text-slate-600">{searchedVisualFields.length} از {applicableVisualFields.length} تنظیم ظاهری انتخابی</p>
                            {groupedVisualFields.length === 0 && <p className="text-xs text-slate-600">تنظیم ظاهری انتخابی مطابق جستجو برای این طرح وجود ندارد.</p>}
                            {groupedVisualFields.map((group, index) => (
                              <details key={`${selected}-${variant}-${group.id}-${Boolean(parameterQuery.trim())}`} open={Boolean(parameterQuery.trim()) || index === 0} className="rounded-lg border border-slate-200 bg-white">
                                <summary className="cursor-pointer rounded-lg px-3 py-3 text-xs font-bold text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">{group.label} <span className="ms-1 font-normal text-slate-500">({group.fields.length})</span></summary>
                                <div className="space-y-4 border-t border-slate-100 p-3">
                                  {group.fields.map(({ key, options }) => {
                                    const value = presetObject[key];
                                    const defaults = activeContract.defaults as Record<string, unknown>;
                                    const defaultValue = defaults[key];
                                    const selectedValue = typeof value === 'string' && options.includes(value) ? value : typeof defaultValue === 'string' && options.includes(defaultValue) ? defaultValue : '';
                                    const invalid = value !== undefined && (typeof value !== 'string' || !options.includes(value));
                                    const canReset = typeof defaultValue === 'string' && options.includes(defaultValue) && value !== undefined && value !== defaultValue;
                                    return <div key={key} className="min-w-0">
                                      <label className="block text-xs font-medium text-slate-700">
                                        <span className="mb-1 block">{visualParameterLabel(key)}</span>
                                        <select value={invalid ? '' : selectedValue} disabled={!canPublish || busy !== null} onChange={(event) => setPresetProps((raw) => updatePresetParameter(raw, key, event.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200">
                                          {(invalid || !selectedValue) && <option value="" disabled>{invalid ? 'مقدار فعلی نامعتبر است؛ یک گزینه انتخاب کنید' : 'انتخاب نشده'}</option>}
                                          {options.map((option) => <option key={option} value={option}>{visualParameterOption(key, option)}</option>)}
                                        </select>
                                      </label>
                                      <div className="mt-1 flex flex-wrap items-start justify-between gap-2">
                                        {visualParameterHelp(key) && <p className="min-w-0 flex-1 text-[11px] leading-5 text-slate-500">{visualParameterHelp(key)}</p>}
                                        <button type="button" disabled={!canPublish || busy !== null || !canReset} aria-label={`بازنشانی ${visualParameterLabel(key)}`} onClick={() => setPresetProps((raw) => resetVisualParameter(raw, key, defaults))} className="rounded px-1 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-40">پیش‌فرض</button>
                                      </div>
                                    </div>;
                                  })}
                                </div>
                              </details>
                            ))}
                            {variantFields.some(([key, rule]) => isVisualParameter(key) && rule.type !== 'enum' && isVariantFieldVisible(selected ?? '', variant, key, presetObject)) && <p className="text-[11px] leading-5 text-slate-600">تنظیمات غیرانتخابی مانند تصویر پس‌زمینه فعلاً از بخش JSON در دسترس‌اند.</p>}
                            <p className="text-[11px] text-slate-500">بازنشانی فقط همان گزینه را تغییر می‌دهد؛ محتوا و تنظیمات سایر طرح‌ها حفظ می‌شوند.</p>
                          </>
                        ) : (
                          <>
                            <p role="status" className="text-[11px] text-slate-600">{searchedContentFields.length} از {contentFields.length} ویژگی محتوایی مرتبط</p>
                            {searchedContentFields.length === 0 && <p className="text-xs text-slate-600">محتوای مطابق جستجو یافت نشد.</p>}
                            {simpleContentFields.map(([key, rule]) => {
                              const defaults = activeContract.defaults as Record<string, unknown>;
                              const current = presetObject[key] === undefined ? defaults[key] : presetObject[key];
                              const invalid = current !== undefined && typeof current !== 'string';
                              const value = typeof current === 'string' ? current : '';
                              const max = 'max' in rule && typeof rule.max === 'number' ? rule.max : undefined;
                              const change = (next: string) => setPresetProps((raw) => {
                                const props = readPresetObject(raw);
                                return props ? JSON.stringify({ ...props, [key]: next }, null, 2) : raw;
                              });
                              const disabled = !canPublish || busy !== null || invalid;
                              return <label key={key} className="block text-xs font-medium text-slate-700">
                                <span className="mb-1 block">{fieldLabel(key)}{'required' in rule && rule.required ? ' *' : ''}</span>
                                {rule.type === 'text' ? <textarea dir="auto" value={value} maxLength={max} rows={3} disabled={disabled} onChange={(event) => change(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" /> : <input dir={rule.type === 'url' ? 'ltr' : 'auto'} inputMode={rule.type === 'url' ? 'url' : undefined} value={value} maxLength={max} disabled={disabled} onChange={(event) => change(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />}
                                {invalid && <span className="block text-amber-800">نوع مقدار فعلی را در JSON بررسی کنید.</span>}
                              </label>;
                            })}
                            {advancedContentFields.length > 0 && <details open={Boolean(parameterQuery.trim())} className="rounded-lg border border-slate-200 bg-white p-3"><summary className="cursor-pointer text-xs font-medium">محتوای پیشرفته ({advancedContentFields.length})</summary><p className="mt-2 text-[11px] leading-5 text-slate-600">رسانه، متن غنی، فهرست‌ها و ساختارهای پیچیده فعلاً از بخش JSON پایین قابل ویرایش‌اند.</p><ul className="mt-2 space-y-1 text-xs text-slate-700">{advancedContentFields.map(([key, rule]) => <li key={key}>{fieldLabel(key)} <span className="text-slate-500">· {TYPE_LABELS[rule.type] ?? rule.type}</span></li>)}</ul></details>}
                          </>
                        )}
                      </div>
                    )}
                    <details className="rounded-md border border-slate-200 p-2" >
                      <summary className="cursor-pointer text-xs font-medium text-slate-700">تمام مقادیر پیش‌تنظیم (JSON)</summary>
                      <textarea value={presetProps} onChange={(event) => setPresetProps(event.target.value)} rows={6} aria-label="ویژگی‌های JSON پیش‌تنظیم" className="mt-2 w-full rounded-md border border-slate-300 px-2 py-1 font-mono text-[10px]" />
                    </details>
                    <button type="button" disabled={!canPublish || busy !== null || !activeContract || !presetObject || presetName.trim() === ''} onClick={() => void createPreset()} className="rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-semibold text-white disabled:opacity-40">
                      {busy === 'preset' ? 'در حال ذخیره…' : 'ذخیرهٔ پیش‌تنظیم'}
                    </button>
                  </div>
                  <ul className="mt-2 divide-y divide-slate-100">
                    {presets.map((preset) => (
                      <li key={preset.id} className="flex items-center justify-between gap-2 py-1 text-[11px]">
                        <span className="min-w-0"><span className="block truncate font-medium">{preset.name}</span><span className="text-slate-500">{preset.variant}</span></span>
                        <button type="button" disabled={!canPublish || busy !== null || !activeContract} onClick={() => void deletePreset(preset.id)} className="rounded px-1.5 py-0.5 text-red-700 hover:bg-red-50 disabled:opacity-40">حذف</button>
                      </li>
                    ))}
                    {presets.length === 0 && <li className="py-1 text-[11px] text-slate-500">هنوز پیش‌تنظیمی وجود ندارد.</li>}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <h4 className="text-sm font-semibold">تاریخچهٔ نسخه‌ها</h4>
                  <ul className="mt-1 divide-y divide-slate-100">
                    {versions.map((version) => (
                      <li key={`${version.type_key}-${version.version}`} className="py-1 text-[11px]">
                        <span className="font-medium">v{version.version}</span> · {componentLabel(version.label, version.label)}
                        <span className="block text-slate-500">{version.released_at}{version.notes ? ` · ${version.notes}` : ''}</span>
                      </li>
                    ))}
                    {versions.length === 0 && <li className="py-1 text-[11px] text-slate-500">نسخهٔ منتشرشده‌ای ثبت نشده است.</li>}
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
