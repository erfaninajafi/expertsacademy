import { useCallback, useEffect, useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import type { ApiClient } from '../api';
import type { DesignDraft, DesignPayload, Locale, StudioConfig, ThemeTokens } from '../types';
import { DesignSystemManager as LegacyDesignSystemManager } from './DesignSystemManager';
import { DESIGN_EXAMPLES, type DesignExample } from '../data/designExamples';
import './DesignSystemWorkbench.css';
import { DesignHelpDock } from './DesignHelpDock';

type Tone = 'ok' | 'error' | 'info';
type Props = { api: ApiClient; config: StudioConfig; notify: (tone: Tone, message: string) => void };
type Tab = 'fonts' | 'layout' | 'surfaces' | 'effects' | 'colors';
const GROUPS: Array<{ key: Tab; label: string; caption: string; icon: string }> = [
  { key: 'fonts', label: 'فونت و اندازه نوشته', caption: 'فونت فارسی، اندازه تیتر و متن', icon: 'Aa' },
  { key: 'layout', label: 'عرض و فاصله‌ها', caption: 'کانتینر، فاصله بخش و کارت', icon: '↔' },
  { key: 'surfaces', label: 'دکمه، کارت و سایه', caption: 'لبه‌ها، ارتفاع و عمق', icon: '▣' },
  { key: 'effects', label: 'پس‌زمینه و حرکت', caption: 'گرادیان، طرح و انیمیشن', icon: '✦' },
  { key: 'colors', label: 'رنگ‌های طراحی', caption: 'رنگ‌های حالت روشن و تیره', icon: '◉' },
];
const FONT_LABELS = { editorial: 'ادیتوریال', academy: 'آکادمی', manrope: 'منروپ', system: 'سیستمی' } as const;
const MIN_TEXT = 'مقدار را تغییر بده، نتیجه را در پیش‌نمایش ببین و سپس ذخیره کن.';
const explain: Record<Tab, string> = {
  fonts: 'فونت فارسی و لاتین، متن معمولی، تیتر بزرگ، تیترهای داخلی و ارتفاع خط را تعیین می‌کند. اندازه پایه برای پاراگراف و اندازه نمایش برای Hero کاربرد دارد.',
  layout: 'عرض محتوا روی همه بخش‌های contained اثر می‌گذارد؛ عرض مطالعه برای متن طولانی است. فاصله بخش‌ها، کارت‌ها و فاصله بین عناصر را جدا تنظیم کن.',
  surfaces: 'شکل دکمه، ارتفاع، گردی گوشه و سایه کارت‌ها را تغییر بده. سایه به اندازه کافی ملایم باشد تا توجه از محتوا منحرف نشود.',
  effects: 'پس‌زمینه ساده، شبکه‌ای یا گرادیان را انتخاب کن. حرکت، مدت و فاصله انیمیشن در این قسمت قابل تنظیم است. در حالت کاهش حرکت سیستم، انیمیشن نمایش داده نمی‌شود.',
  colors: 'رنگ‌های واقعی موجود در تم را برای حالت روشن یا تیره تغییر بده. پیش از ذخیره کنتراست متن و پس‌زمینه را بررسی کن.',
};

const clamp = (x: number, min: number, max: number): number => Math.min(max, Math.max(min, x));
function isColor(s: string): boolean { return /^#[0-9a-f]{6}$/i.test(s); }
function getColor(t: ThemeTokens, names: string[], fallback: string): string {
  const palette = t.colors[t.mode] ?? {};
  for (const name of names) { if (typeof palette[name] === 'string' && isColor(palette[name])) return palette[name]; }
  return fallback;
}
function clone<T,>(x: T): T { return JSON.parse(JSON.stringify(x)) as T; }
function makePreset(tokens: ThemeTokens, ex: DesignExample): ThemeTokens {
  const copy = clone(tokens);
  const o = ex.config;
  copy.typography = { ...copy.typography, ...o.typography };
  copy.spacing = { ...copy.spacing, ...o.spacing };
  copy.layout = { ...copy.layout, ...o.layout };
  copy.radius = { ...copy.radius, ...o.radius };
  copy.button = { ...copy.button, ...o.button };
  copy.background = { ...copy.background, ...o.background };
  copy.motion = { ...copy.motion, ...o.motion };
  copy.shadow = o.shadow;
  copy.mode = o.mode;
  // Preserve the server-owned color token schema and only change recognized keys.
  for (const mode of ['light', 'dark'] as const) {
    const palette = copy.colors[mode];
    if (!palette) continue;
    for (const [k, color] of Object.entries(o.palette)) {
      const aliases: Record<string, string[]> = {
        brand: ['brand', 'primary'], canvas: ['canvas', 'background'], surface: ['surface'],
        text: ['text', 'foreground'], muted: ['muted', 'secondary'], accent: ['accent'],
        border: ['border'], onBrand: ['onBrand', 'on_brand', 'on-brand'],
      };
      for (const alias of aliases[k] ?? [k]) if (Object.prototype.hasOwnProperty.call(palette, alias)) {
        const applied = mode === 'dark' ? ex.darkPalette[k as keyof typeof ex.darkPalette] ?? color : color;
        palette[alias] = applied;
      }
    }
  }
  return copy;
}

function NumberField({ label, value, min, max, step = 1, unit = 'px', help, onChange }:
  { label: string; value: number; min: number; max: number; step?: number; unit?: string; help?: string; onChange: (v: number) => void }) {
  const [typed, setTyped] = useState(String(value));
  useEffect(() => setTyped(String(value)), [value]);
  const commit = () => { const num = Number(typed); if (Number.isFinite(num)) onChange(clamp(num, min, max)); else setTyped(String(value)); };
  return <label className="dsw-number-field">
    <span><strong>{label}</strong>{help && <small>{help}</small>}</span>
    <span className="dsw-range-row">
      <input type="range" aria-label={`${label} — لغزنده`} min={min} max={max} step={step} value={clamp(value, min, max)} onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value))} />
      <input type="number" aria-label={label} min={min} max={max} step={step} value={typed}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setTyped(e.target.value)} onBlur={commit} onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') { e.currentTarget.blur(); } }} />
      <em>{unit}</em>
    </span>
  </label>;
}
function Choice<T extends string>({ label, value, options, onChange, help }: {
  label: string; value: T; options: Array<{ value: T; label: string }>; onChange: (v: T) => void; help?: string;
}) {
  return <label className="dsw-choice"><span><strong>{label}</strong>{help && <small>{help}</small>}</span>
    <select value={value} onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value as T)}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select></label>;
}
function Preview({ tokens, pageType }: { tokens: ThemeTokens; pageType: string }) {
  const brand = getColor(tokens, ['brand', 'primary'], '#365db1');
  const accent = getColor(tokens, ['accent'], '#f59c4c');
  const canvas = getColor(tokens, ['canvas', 'background'], '#f5f7fb');
  const surface = getColor(tokens, ['surface'], '#ffffff');
  const ink = getColor(tokens, ['text', 'foreground'], '#1d293b');
  const muted = getColor(tokens, ['muted', 'secondary'], '#657285');
  const title = pageType === 'dark' ? 'طراحی متفاوت، تجربه یکپارچه' : 'آموزش با طراحی حرفه‌ای';
  const font = tokens.typography.rtl === 'editorial' ? 'Georgia, Tahoma, serif' : 'Tahoma, Arial, sans-serif';
  const latinFont = tokens.typography.latin === 'editorial' ? 'Georgia,serif' : tokens.typography.latin === 'manrope' ? 'Arial,sans-serif' : 'system-ui,sans-serif';
  const buttonRadius = tokens.button.radius === 'قرصی' ? 100 : tokens.radius[tokens.button.radius === 'small' ? 'small' : tokens.button.radius === 'large' || tokens.button.radius === 'xl' ? 'large' : 'medium'];
  const motionActive = tokens.motion.enabled && tokens.motion.preset !== 'none';
  const radius = tokens.radius.large;
  const layoutStyle: React.CSSProperties = { width:`${Math.round(clamp(tokens.layout.container/1400*100,68,100))}%`,marginInline:'auto', background: canvas, color: ink, fontFamily: font, fontSize: tokens.typography.base,
    lineHeight: tokens.typography.lineHeight, borderRadius: 16, overflow: 'hidden', border: '1px solid #e0e5ef' };
  const buttonStyle: React.CSSProperties = { borderRadius: buttonRadius,
    background: tokens.button.style === 'solid' ? brand : 'transparent', border: `1px solid ${brand}`,
    color: tokens.button.style === 'solid' ? '#fff' : brand, minHeight: tokens.button.height,
    paddingInline: tokens.button.paddingX ?? 18, fontWeight: tokens.button.weight };
  const boxShadow = tokens.shadow === 'none' ? 'none' : tokens.shadow === 'crisp'
    ? '4px 4px 0 rgba(12,27,54,.18)' : '0 12px 30px rgba(28,42,72,.1)';
  const pattern: React.CSSProperties = tokens.background.pattern === 'grid'
    ? { backgroundImage: `linear-gradient(${brand}13 1px, transparent 1px),linear-gradient(90deg,${brand}13 1px,transparent 1px)`, backgroundSize: '22px 22px' }
    : tokens.background.pattern === 'grain' ? { backgroundImage: `radial-gradient(${brand}18 1px, transparent 1px)`, backgroundSize:'9px 9px' } : tokens.background.gradient === 'none' ? {} : { backgroundImage: `linear-gradient(130deg,${brand}16,${accent}${Math.round(tokens.background.overlay*100).toString(16).padStart(2,'0')},transparent)` };
  return <div dir="rtl" className="dsw-render" style={layoutStyle}>
    <div className="dsw-render-nav" style={{background:surface}}><strong>EXPERTS <span style={{color:brand}}>ACADEMY</span></strong><span>خانه　 دوره‌ها　 درباره ما</span></div>
    <div className="dsw-render-hero" style={{ ...pattern, padding: `min(6vw, ${clamp(tokens.spacing.section / 1.5, 28, 64)}px)` }}>
      <span className="dsw-render-overline" style={{color:brand,fontFamily:latinFont}}>EXPERTS ACADEMY · PAGE STUDIO</span>
      <h2 style={{fontSize:`clamp(25px, 3.8vw, ${Math.round(tokens.typography.display*(tokens.typography.scale/1.2))}px)`,lineHeight:1.16, margin:'10px 0 16px',maxWidth:650}}>{title}</h2>
      <p style={{maxWidth:`${Math.round(clamp(tokens.layout.reading/tokens.layout.container*100,42,90))}%`,color:muted}}>با تغییر هر گزینه، تفاوت فونت، فاصله‌ها، کارت‌ها و دکمه‌ها را همین‌جا ببین. این پیش‌نمایش بدون انتشار صفحه اجرا می‌شود.</p>
      <div style={{display:'flex',gap:tokens.spacing.unit*1.5,marginTop:22,flexWrap:'wrap'}}><button type="button" style={buttonStyle}>شروع یادگیری</button><button type="button" style={{...buttonStyle,background:surface,color:brand}}>مشاهده دوره‌ها</button></div>
    </div>
    <div className="dsw-render-cards" style={{background:surface,padding:clamp(tokens.spacing.card + 7,22,55),gap:tokens.spacing.gap,gridTemplateColumns:`repeat(${clamp(Math.round(tokens.layout.columns/4),1,3)},minmax(0,1fr))`}}>
      {['دوره‌های تخصصی','منتورینگ حرفه‌ای','آموزش کاربردی'].map((name,i) => <article key={`${name}-${tokens.motion.preset}-${tokens.motion.duration}-${tokens.motion.spacing}`}
        style={{background:i===1?canvas:surface,border:`1px solid ${brand}22`,padding:tokens.spacing.card,
          borderRadius:radius,boxShadow, minWidth:0, animation: motionActive ? `dsw-card-in ${tokens.motion.duration}ms ${i*80}ms both` : 'none', '--dsw-motion-distance':`${tokens.motion.spacing}px` } as React.CSSProperties}>
        <div style={{width:32,height:32,borderRadius:Math.min(radius,12),background:accent,marginBottom:15}} />
        <strong style={{fontSize:Math.min(tokens.typography.heading, 28)}}>{name}</strong>
        <p style={{color:muted,fontSize:Math.max(12,tokens.typography.base-2),marginBottom:0}}>نمونه کارت با شعاع گوشه، سایه و فاصله قابل تنظیم</p>
      </article>)}
    </div>
    <div className="dsw-render-footer" style={{background:brand,color:'#fff'}}>پیش‌نمایش سیستم طراحی — بدون تغییر صفحات منتشرشده</div>
  </div>;
}

export function DesignSystemManager({ api, config, notify }: Props) {
  const [locale, setLocale] = useState<Locale>('fa');
  const [draft, setDraft] = useState<DesignDraft | null>(null);
  const [tokens, setTokens] = useState<ThemeTokens | null>(null);
  const [baseline, setBaseline] = useState('');
  const [active, setActive] = useState<Tab>('fonts');
  const [busy, setBusy] = useState(false);
  const [legacy, setLegacy] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpTab, setHelpTab] = useState<'guide' | 'examples'>('guide');
  const [helpSelectedId, setHelpSelectedId] = useState(DESIGN_EXAMPLES[0].id);
  const openHelp = useCallback((tab: 'guide' | 'examples', selectedId?: string) => {
    setHelpTab(tab);
    if (selectedId) setHelpSelectedId(selectedId);
    setHelpOpen(true);
  }, []);
  const closeHelp = useCallback(() => setHelpOpen(false), []);
  const dirty = tokens !== null && baseline !== '' && JSON.stringify(tokens) !== baseline;

  const load = useCallback(async (nextLocale: Locale) => {
    setBusy(true);
    try {
      const response = await api.get<DesignPayload>('design', { locale: nextLocale });
      setDraft(response.working);
      setTokens(clone(response.working.tokens));
      setBaseline(JSON.stringify(response.working.tokens));
    } catch (error) { notify('error', error instanceof Error ? error.message : 'دریافت تنظیمات طراحی ناموفق بود.'); }
    finally { setBusy(false); }
  }, [api, notify]);
  useEffect(() => { void load(locale); }, [locale, load]);

  const update = (section: keyof ThemeTokens, patch: unknown) => setTokens(old => old ? ({
    ...old, [section]: typeof patch === 'object' && patch !== null && !Array.isArray(patch)
      ? { ...(old[section] as object), ...patch } : patch,
  } as ThemeTokens) : old);
  const updateGroup = <K extends keyof ThemeTokens>(group: K, field: string, value: unknown): void => {
    setTokens(prev => {
      if (!prev) return prev;
      const base = prev[group];
      if (!base || typeof base !== 'object') return prev;
      return { ...prev, [group]: { ...base, [field]: value } };
    });
  };
  async function save(): Promise<void> {
    if (!tokens || !draft || !dirty) return;
    setBusy(true);
    try {
      const response = await api.send<{ draft: DesignDraft }>('design','PUT',{tokens, expectedVersion:draft.version},draft.id);
      setDraft(response.draft); setTokens(clone(response.draft.tokens)); setBaseline(JSON.stringify(response.draft.tokens));
      notify('ok','تنظیمات طراحی ذخیره شد؛ برای اعمال در سایت عمومی باید آن را منتشر کنی.');
    } catch (error) { notify('error',error instanceof Error ? error.message : 'ذخیره تنظیمات ناموفق بود.'); }
    finally { setBusy(false); }
  }
  async function publish(): Promise<void> {
    if (!draft || dirty) { notify('error','ابتدا تغییرات را ذخیره کن و سپس انتشار را بزن.'); return; }
    if (!window.confirm('انتشار، تم فعال صفحات عمومی را تغییر می‌دهد. ادامه می‌دهی؟')) return;
    setBusy(true);
    try { await api.send('design_publish','POST',{expectedVersion:draft.version},draft.id);
      notify('ok','سیستم طراحی منتشر شد. نتیجه را در صفحه عمومی بررسی کن.'); await load(locale);
    } catch (error) { notify('error', error instanceof Error ? error.message : 'انتشار ناموفق بود.'); }
    finally { setBusy(false); }
  }
  function selectPreset(ex: DesignExample): boolean {
    if (!tokens) return false;
    if (dirty && !window.confirm('تغییرات ذخیره‌نشده جایگزین تنظیمات نمونه خواهند شد. ادامه می‌دهی؟')) return false;
    setTokens(makePreset(tokens,ex));
    notify('info',`پیکربندی «${ex.name}» فقط در پیش‌نمایش اعمال شد؛ برای نگهداری، ذخیره کن.`);
    return true;
  }
  function undoLocal(): void { if (baseline) setTokens(JSON.parse(baseline) as ThemeTokens); }
  function exportConfig(): void {
    if (!tokens) return;
    const blob = new Blob([JSON.stringify(tokens,null,2)],{type:'application/json;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=`expertsacademy-design-${locale}.json`;a.click();URL.revokeObjectURL(url);
  }
  if (legacy) return <div className="dsw-root" dir="rtl"><button type="button" className="dsw-return" onClick={()=>setLegacy(false)}>بازگشت به محیط طراحی جدید</button>
    <LegacyDesignSystemManager api={api} config={config} notify={notify}/>
    <DesignHelpDock examples={DESIGN_EXAMPLES} isOpen={helpOpen} tab={helpTab} selectedId={helpSelectedId}
      canApply={false} onOpen={openHelp} onClose={closeHelp} onTabChange={setHelpTab}
      onSelectedChange={setHelpSelectedId} onApplySample={selectPreset}/>
  </div>;

  return <div className="dsw-root" dir="rtl">
    <header className="dsw-topbar">
      <div><p className="dsw-kicker">EXPERTS ACADEMY / DESIGN SYSTEM</p><h2>مدیریت سیستم طراحی</h2>
        <p>یکبار تنظیم کن، در تمام صفحات استفاده کن · تغییرات تا زمان انتشار عمومی نمی‌شوند</p></div>
      <div className="dsw-actions">
        <select value={locale} aria-label="زبان تم" onChange={(e: ChangeEvent<HTMLSelectElement>)=>{ if(dirty&&!window.confirm('تغییرات ذخیره نشده است. زبان را تغییر می‌دهی؟'))return;setLocale(e.target.value as Locale); }}>
          <option value="fa">فارسی (RTL)</option><option value="en">English (LTR)</option></select>
        <button type="button" className="dsw-quiet" onClick={exportConfig} disabled={!tokens}>خروجی JSON</button>
        <button type="button" className="dsw-quiet" onClick={()=>{ if(dirty&&!window.confirm('تغییرات ذخیره‌نشده حذف شوند؟'))return;void load(locale);}} disabled={busy}>بارگذاری مجدد</button>
        <button type="button" className="dsw-save" onClick={()=>void save()} disabled={!draft||!dirty||busy}>{busy?'در حال پردازش…':'ذخیره پیش‌نویس'}</button>
        <button type="button" className="dsw-publish" onClick={()=>void publish()} disabled={!draft||dirty||busy}>انتشار تم</button>
      </div>
    </header>
    <div className="dsw-status"><span>{draft ? `پیش‌نویس «${draft.name}» · نسخه ${draft.version}`:'در حال بارگذاری…'}</span>
      <span className={dirty?'dsw-dirty':'dsw-saved'}>{dirty?'● تغییر ذخیره‌نشده':'✓ همگام با پیش‌نویس'}</span>
      <button type="button" onClick={undoLocal} disabled={!dirty}>بازگشت تغییرات این صفحه</button></div>
    {tokens ? <div className="dsw-grid">
      <aside className="dsw-left" aria-label="گروه‌های تنظیمات">
        <h3>تنظیمات پایه</h3>
        <nav>{GROUPS.map(g=><button type="button" key={g.key} aria-current={active===g.key?'page':undefined}
          className={`dsw-nav ${active===g.key?'is-active':''}`} onClick={()=>setActive(g.key)}>
          <span className="dsw-nav-icon">{g.icon}</span><span><strong>{g.label}</strong><small>{g.caption}</small></span><b>‹</b></button>)}</nav>
        <div className="dsw-tip"><strong>راهنمای سریع</strong><p>{explain[active]}</p></div>
        <button className="dsw-legacy" type="button" onClick={()=>setLegacy(true)}>تنظیمات و امکانات نسخه قبلی</button>
      </aside>
      <div className="dsw-fields">
        <div className="dsw-section-heading"><span>تنظیمات قابل ویرایش</span><h3>{GROUPS.find(g=>g.key===active)?.label}</h3><p>{MIN_TEXT}</p></div>
        {active==='fonts' && <div className="dsw-field-stack">
          <Choice label="فونت فارسی" value={tokens.typography.rtl} onChange={v=>updateGroup('typography','rtl',v)} options={Object.entries(FONT_LABELS).map(([v,label])=>({value:v as ThemeTokens['typography']['rtl'],label}))}/>
          <Choice label="فونت لاتین" value={tokens.typography.latin} onChange={v=>updateGroup('typography','latin',v)} options={Object.entries(FONT_LABELS).map(([v,label])=>({value:v as ThemeTokens['typography']['latin'],label}))}/>
          <NumberField label="اندازه متن اصلی" help="برای پاراگراف‌ها" value={tokens.typography.base} min={12} max={24} unit="px" onChange={v=>updateGroup('typography','base',v)}/>
          <NumberField label="اندازه تیتر نمایشی" help="تیتر بالای صفحه" value={tokens.typography.display} min={38} max={110} unit="px" onChange={v=>updateGroup('typography','display',v)}/>
          <NumberField label="اندازه تیتر داخلی" value={tokens.typography.heading} min={22} max={64} unit="px" onChange={v=>updateGroup('typography','heading',v)}/>
          <NumberField label="مقیاس اندازه‌ها" value={tokens.typography.scale} min={1.05} max={1.5} step={.01} unit="×" onChange={v=>updateGroup('typography','scale',v)}/>
          <NumberField label="ارتفاع خط" value={tokens.typography.lineHeight} min={1.2} max={2.2} step={.05} unit="×" onChange={v=>updateGroup('typography','lineHeight',v)}/>
        </div>}
        {active==='layout' && <div className="dsw-field-stack">
          <NumberField label="حداکثر عرض محتوا" value={tokens.layout.container} min={800} max={1680} step={20} onChange={v=>updateGroup('layout','container',v)}/>
          <NumberField label="حداکثر عرض متن مطالعه" value={tokens.layout.reading} min={480} max={900} step={20} onChange={v=>updateGroup('layout','reading',v)}/>
          <NumberField label="تعداد ستون‌های شبکه" value={tokens.layout.columns} min={1} max={12} unit="ستون" onChange={v=>updateGroup('layout','columns',v)}/>
          <NumberField label="واحد پایه فاصله" value={tokens.spacing.unit} min={2} max={16} onChange={v=>updateGroup('spacing','unit',v)}/>
          <NumberField label="فاصله عمودی بخش‌ها" value={tokens.spacing.section} min={24} max={160} step={4} onChange={v=>updateGroup('spacing','section',v)}/>
          <NumberField label="فاصله داخلی کارت" value={tokens.spacing.card} min={8} max={64} onChange={v=>updateGroup('spacing','card',v)}/>
          <NumberField label="فاصله بین اجزا" value={tokens.spacing.gap} min={4} max={64} onChange={v=>updateGroup('spacing','gap',v)}/>
          <NumberField label="شعاع کارت" value={tokens.radius.large} min={0} max={48} onChange={v=>updateGroup('radius','large',v)}/>
        </div>}
        {active==='surfaces' && <div className="dsw-field-stack">
          <Choice label="ظاهر دکمه" value={tokens.button.style} onChange={v=>updateGroup('button','style',v)} options={[{value:'solid',label:'توپر'},{value:'outline',label:'دورخط'}]}/>
          <Choice label="شعاع دکمه" value={tokens.button.radius??'medium'} onChange={v=>updateGroup('button','radius',v)} options={[
            {value:'small',label:'کم'}, {value:'medium',label:'متوسط'}, {value:'large',label:'زیاد'}, {value:'xl',label:'خیلی زیاد'}, {value:'قرصی',label:'قرصی'}]}/>
          <NumberField label="ارتفاع دکمه" value={tokens.button.height} min={32} max={72} onChange={v=>updateGroup('button','height',v)}/>
          <NumberField label="فاصله افقی داخل دکمه" value={tokens.button.paddingX??18} min={8} max={48} onChange={v=>updateGroup('button','paddingX',v)}/>
          <NumberField label="ضخامت متن دکمه" value={tokens.button.weight} min={400} max={800} step={100} unit="" onChange={v=>updateGroup('button','weight',v)}/>
          <Choice label="سایه کارت‌ها" value={tokens.shadow} onChange={v=>update('shadow',v)} options={[{value:'soft',label:'نرم'},{value:'crisp',label:'مشخص'},{value:'none',label:'بدون سایه'}]}/>
          <NumberField label="شعاع عناصر کوچک" value={tokens.radius.small} min={0} max={32} onChange={v=>updateGroup('radius','small',v)}/>
          <NumberField label="شعاع عناصر متوسط" value={tokens.radius.medium} min={0} max={40} onChange={v=>updateGroup('radius','medium',v)}/>
        </div>}
        {active==='effects' && <div className="dsw-field-stack">
          <Choice label="طرح پس‌زمینه" value={tokens.background.pattern} onChange={v=>updateGroup('background','pattern',v)} options={[{value:'none',label:'ساده'},{value:'grid',label:'شبکه‌ای'},{value:'grain',label:'بافت لطیف'}]}/>
          <Choice label="گرادیان" value={tokens.background.gradient} onChange={v=>updateGroup('background','gradient',v)} options={[{value:'none',label:'بدون گرادیان'},{value:'dawn',label:'روشن (Dawn)'},{value:'midnight',label:'تیره (Midnight)'}]}/>
          <NumberField label="شدت لایه پس‌زمینه" value={tokens.background.overlay} min={0} max={tokens.background.overlay>1?100:1} step={tokens.background.overlay>1?1:.05} unit={tokens.background.overlay>1?'%':'×'} onChange={v=>updateGroup('background','overlay',v)}/>
          <label className="dsw-toggle"><span><strong>انیمیشن فعال باشد</strong><small>قابل کاهش با تنظیمات سیستم کاربر</small></span>
            <input type="checkbox" checked={tokens.motion.enabled} onChange={(e: ChangeEvent<HTMLInputElement>)=>updateGroup('motion','enabled',e.target.checked)}/></label>
          <Choice label="نوع حرکت" value={tokens.motion.preset} onChange={v=>updateGroup('motion','preset',v)} options={[{value:'none',label:'بدون حرکت'},{value:'reveal',label:'نمایان‌شدن'},{value:'stagger',label:'پله‌ای'},{value:'emphasis',label:'تأکیدی'}]}/>
          <NumberField label="زمان انیمیشن" value={tokens.motion.duration} min={120} max={2000} step={20} unit="ms" onChange={v=>updateGroup('motion','duration',v)}/>
          <NumberField label="فاصله حرکت" value={tokens.motion.spacing} min={0} max={80} onChange={v=>updateGroup('motion','spacing',v)}/>
          <Choice label="شتاب حرکت" value={tokens.motion.easing} onChange={v=>updateGroup('motion','easing',v)} options={[{value:'calm',label:'آرام'},{value:'snappy',label:'سریع'}]}/>
        </div>}
        {active==='colors' && <div className="dsw-field-stack">
          <Choice label="حالت رنگ" value={tokens.mode} onChange={v=>update('mode',v)} options={[{value:'light',label:'روشن'},{value:'dark',label:'تیره'}]}/>
          {Object.entries(tokens.colors[tokens.mode]??{}).map(([key,color])=><label key={key} className="dsw-color-field"><span>{key}</span>
            <input type="color" aria-label={key} value={isColor(color)?color:'#777777'} onChange={(e: ChangeEvent<HTMLInputElement>)=>setTokens(prev=>prev?({...prev,colors:{...prev.colors,[prev.mode]:{...prev.colors[prev.mode],[key]:e.target.value}}}):prev)}/>
            <code>{color}</code></label>)}
        </div>}
      </div>
      <section className="dsw-right"><div className="dsw-preview-title"><div><strong>پیش‌نمایش زنده</strong><span>بدون تغییر صفحه واقعی</span></div>
        <span className="dsw-preview-badge">{tokens.mode==='dark'?'تیره':'روشن'}</span></div>
        <Preview tokens={tokens} pageType={tokens.mode}/>
        <p className="dsw-note">نمایش این قسمت یک نمونه شبیه‌سازی‌شده است؛ نتیجه نهایی هر کامپوننت پس از ذخیره و انتشار باید در پیش‌نمایش واقعی بررسی شود.</p>
        <div className="dsw-bottom-note"><strong>راهنمای کامل و ۲۰ صفحه نمونه</strong> از دکمه شناور «راهنما و ۲۰ نمونه» در پایین سمت چپ در دسترس هستند. هر نمونه را همان‌جا ببین، JSON آن را بررسی کن و فقط در صورت تمایل روی «آزمایش تنظیمات» بزن.</div>
      </section>
    </div> : <div className="dsw-loading">در حال دریافت تنظیمات سیستم طراحی…</div>}
    <DesignHelpDock examples={DESIGN_EXAMPLES} isOpen={helpOpen} tab={helpTab} selectedId={helpSelectedId}
      canApply={tokens!==null && !busy} onOpen={openHelp} onClose={closeHelp} onTabChange={setHelpTab}
      onSelectedChange={setHelpSelectedId} onApplySample={selectPreset}/>
  </div>;
}
