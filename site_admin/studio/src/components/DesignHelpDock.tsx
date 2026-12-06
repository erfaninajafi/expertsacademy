import { createPortal } from 'react-dom';
import type { ChangeEvent, MouseEvent, SyntheticEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { DesignExample } from '../data/designExamples';
import './DesignHelpDock.css';
import { GUIDE_DOCUMENT, sampleDocument } from './DesignHelpDocuments';

type HelpTab = 'guide' | 'examples';
type Props = {
  examples: DesignExample[];
  isOpen: boolean;
  tab: HelpTab;
  selectedId: string;
  canApply: boolean;
  onOpen: (tab: HelpTab, selectedId?: string) => void;
  onClose: () => void;
  onTabChange: (tab: HelpTab) => void;
  onSelectedChange: (selectedId: string) => void;
  onApplySample: (sample: DesignExample) => boolean;
};

// Labels intentionally match the visible controls in DesignSystemWorkbench.tsx.
const LABELS: Array<{section:string; fields:Array<[string,string,string]>}> = [
  {section:'فونت و اندازه نوشته',fields:[
    ['typography.rtl','فونت فارسی','font'],['typography.latin','فونت لاتین','font'],
    ['typography.base','اندازه متن اصلی','px'],['typography.display','اندازه تیتر نمایشی','px'],
    ['typography.heading','اندازه تیتر داخلی','px'],['typography.scale','مقیاس اندازه‌ها','×'],
    ['typography.lineHeight','ارتفاع خط','×']]},
  {section:'عرض و فاصله‌ها',fields:[
    ['layout.container','حداکثر عرض محتوا','px'],['layout.reading','حداکثر عرض متن مطالعه','px'],
    ['layout.columns','تعداد ستون‌های شبکه','ستون'],['spacing.unit','واحد پایه فاصله','px'],
    ['spacing.section','فاصله عمودی بخش‌ها','px'],['spacing.card','فاصله داخلی کارت','px'],
    ['spacing.gap','فاصله بین اجزا','px'],['radius.large','شعاع کارت','px']]},
  {section:'دکمه، کارت و سایه',fields:[
    ['button.style','ظاهر دکمه','buttonStyle'],['button.radius','شعاع دکمه','buttonRadius'],
    ['button.height','ارتفاع دکمه','px'],['button.paddingX','فاصله افقی داخل دکمه','px'],
    ['button.weight','ضخامت متن دکمه',''],['shadow','سایه کارت‌ها','shadow'],
    ['radius.small','شعاع عناصر کوچک','px'],['radius.medium','شعاع عناصر متوسط','px']]},
  {section:'پس‌زمینه و حرکت',fields:[
    ['background.pattern','طرح پس‌زمینه','pattern'],['background.gradient','گرادیان','gradient'],
    ['background.overlay','شدت لایه پس‌زمینه','overlay'],['motion.enabled','انیمیشن فعال باشد','boolean'],
    ['motion.preset','نوع حرکت','motion'],['motion.duration','زمان انیمیشن','ms'],
    ['motion.spacing','فاصله حرکت','px'],['motion.easing','شتاب حرکت','easing']]},
  {section:'رنگ‌های طراحی',fields:[['mode','حالت رنگ','mode']]},
];
const CHOICES: Record<string,Record<string,string>> = {
  font:{editorial:'ادیتوریال',academy:'آکادمی',manrope:'منروپ',system:'سیستمی'},
  buttonStyle:{solid:'توپر',outline:'دورخط'},
  buttonRadius:{small:'کم',medium:'متوسط',large:'زیاد',xl:'خیلی زیاد','قرصی':'قرصی'},
  shadow:{soft:'نرم',crisp:'مشخص',none:'بدون سایه'},
  pattern:{none:'ساده',grid:'شبکه‌ای',grain:'بافت لطیف'},
  gradient:{none:'بدون گرادیان',dawn:'روشن (Dawn)',midnight:'تیره (Midnight)'},
  motion:{none:'بدون حرکت',reveal:'نمایان‌شدن',stagger:'پله‌ای',emphasis:'تأکیدی'},
  easing:{calm:'آرام',snappy:'سریع'},mode:{light:'روشن',dark:'تیره'},
};
function getSetting(data: DesignExample['config'], key: string): unknown {
  const parts=key.split('.');
  let value: unknown=data;
  for (const part of parts) {
    if (!value || typeof value !== 'object') return undefined;
    value=(value as Record<string,unknown>)[part];
  }
  return value;
}
function visibleValue(value: unknown, kind: string): string {
  if (kind==='boolean') return value ? 'بله (فعال)' : 'خیر (غیرفعال)';
  if (kind==='overlay') return `${value} (مقدار تنظیم)`;
  const raw=String(value ?? '—');
  if (CHOICES[kind]) return CHOICES[kind][raw] ?? raw;
  if (kind==='px') return `${raw} پیکسل`;
  if (kind==='ms') return `${raw} میلی‌ثانیه`;
  if (kind==='×') return `${raw} برابر`;
  if (kind==='ستون') return `${raw} ستون`;
  return raw;
}
function friendlyConfig(example: DesignExample): string {
  return LABELS.map(group => `${group.section}\n${group.fields.map(([key,name,kind])=>`  ${name}: ${visibleValue(getSetting(example.config,key),kind)}`).join('\n')}`).join('\n\n');
}

// Guide and demos are embedded in the compiled admin bundle. This avoids direct
// HTTP access to /site_admin/design-examples/, which may be denied by Apache.

export function DesignHelpDock({ examples, isOpen, tab, selectedId, canApply,
  onOpen, onClose, onTabChange, onSelectedChange, onApplySample }: Props) {
  const [query, setQuery] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const selected = examples.find(ex => ex.id === selectedId) ?? examples[0];
  const filtered = useMemo(() => examples.filter(ex =>
    `${ex.name} ${ex.category} ${ex.id}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [examples, query]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), summary, a[href], [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.getClientRects().length > 0);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      (previousFocus ?? triggerRef.current)?.focus();
    };
  }, [isOpen, onClose]);

  useEffect(() => { setShowConfig(false); setCopyStatus(''); }, [selectedId]);

  function attachHelpNavigation(frame: HTMLIFrameElement): void {
    // Documents are static and locally bundled (see DesignHelpDocuments).
    // The iframe allows SAME ORIGIN only, NOT scripts, so the parent can
    // intercept educational links without granting script execution.
    const childDocument = frame.contentDocument;
    if (!childDocument) return;
    childDocument.addEventListener('click', event => {
      const target = event.target as Element | null;
      const href = target?.closest?.('a[href]')?.getAttribute('href')?.trim() ?? '';
      if (!href || href.startsWith('#')) return;
      const matched = examples.find(ex => `${ex.id}.html` === href);
      if (matched) {
        event.preventDefault();
        onSelectedChange(matched.id);
        onTabChange('examples');
      } else if (href === 'guide.html') {
        event.preventDefault();
        onTabChange('guide');
      } else if (href === 'index.html' || href === 'catalog.json') {
        event.preventDefault();
        onTabChange('examples');
      }
    });
  }

  async function copyConfig(): Promise<void> {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(friendlyConfig(selected));
      setCopyStatus('تنظیمات فارسی کپی شد');
    } catch { setCopyStatus('کپی خودکار ممکن نشد؛ متن تنظیمات را انتخاب و کپی کن.'); }
  }

  const content = <>
    <button ref={triggerRef} type="button" className="ea-dsh-fab" aria-haspopup="dialog"
      aria-expanded={isOpen} aria-label="راهنمای سیستم طراحی و ۲۰ صفحه نمونه"
      onClick={() => onOpen('guide')}>
      <span className="ea-dsh-fab-icon" aria-hidden="true">?</span>
      <span>راهنما و ۲۰ نمونه</span>
    </button>
    {isOpen && <div className="ea-dsh-backdrop" onMouseDown={(event: MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="ea-dsh-title"
        className="ea-dsh-dialog" dir="rtl">
        <header className="ea-dsh-header">
          <div className="ea-dsh-heading">
            <span className="ea-dsh-eyebrow">EXPERTSACADEMY · DESIGN SYSTEM</span>
            <h2 id="ea-dsh-title">آموزش سیستم طراحی و نمونه‌های واقعی</h2>
            <p>همه محتوا داخل پنل ادمین نمایش داده می‌شود؛ نمونه‌ها روی سایت منتشر نمی‌شوند.</p>
          </div>
          <button ref={closeRef} type="button" className="ea-dsh-close" onClick={onClose}
            aria-label="بستن راهنما">✕ <span>بستن</span></button>
        </header>
        <nav className="ea-dsh-tabs" aria-label="بخش‌های راهنما">
          <button type="button" aria-pressed={tab === 'guide'} className={tab === 'guide' ? 'is-active' : ''}
            onClick={() => onTabChange('guide')}>راهنمای کاربردی</button>
          <button type="button" aria-pressed={tab === 'examples'} className={tab === 'examples' ? 'is-active' : ''}
            onClick={() => onTabChange('examples')}>۲۰ صفحه نمونه <span className="ea-dsh-count">۲۰</span></button>
        </nav>
        <div className="ea-dsh-body">
          {tab === 'guide' ? <div className="ea-dsh-guide">
            <aside className="ea-dsh-guide-aside">
              <h3>چطور استفاده کنم؟</h3>
              <p>در راهنما با تنظیم دقیق فونت، فواصل، دکمه‌ها، کارت‌ها، سایه، پس‌زمینه و حرکت آشنا شو.</p>
              <div className="ea-dsh-steps">
                <div><b>۱</b> گروه تنظیمات را انتخاب کن</div>
                <div><b>۲</b> تغییرات را در پیش‌نمایش ببین</div>
                <div><b>۳</b> یکی از ۲۰ نمونه را بررسی کن</div>
                <div><b>۴</b> فقط در صورت تأیید ذخیره کن</div>
              </div>
              <button type="button" className="ea-dsh-primary" onClick={() => onTabChange('examples')}>رفتن به نمونه‌ها</button>
            </aside>
            <iframe className="ea-dsh-frame" title="راهنمای کامل سیستم طراحی" srcDoc={GUIDE_DOCUMENT}
              onLoad={(event: SyntheticEvent<HTMLIFrameElement>) => attachHelpNavigation(event.currentTarget)}
              sandbox="allow-same-origin" referrerPolicy="no-referrer" />
          </div> : <div className="ea-dsh-examples">
            <aside className="ea-dsh-sidebar" aria-label="فهرست صفحات نمونه">
              <label htmlFor="ea-dsh-search">انتخاب نمونه</label>
              <input id="ea-dsh-search" type="search" value={query} onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}
                placeholder="جست‌وجو در ۲۰ طرح…" />
              <div className="ea-dsh-sample-list">
                {filtered.map((ex, index) => <button key={ex.id} type="button"
                  aria-current={selected?.id === ex.id ? 'page' : undefined}
                  className={selected?.id === ex.id ? 'is-active' : ''}
                  onClick={() => onSelectedChange(ex.id)}>
                  <span className="ea-dsh-num">{String(examples.indexOf(ex) + 1).padStart(2, '0')}</span>
                  <span><strong>{ex.name}</strong><small>{ex.category}</small></span>
                  <span aria-hidden="true">‹</span>
                </button>)}
                {filtered.length === 0 && <p className="ea-dsh-empty">نمونه‌ای با این عبارت پیدا نشد.</p>}
              </div>
            </aside>
            <div className="ea-dsh-preview">
              {selected && <>
                <div className="ea-dsh-preview-bar">
                  <div><h3>{selected.name}</h3><span>{selected.category} · پیش‌نمایش مستقل</span></div>
                  <div className="ea-dsh-preview-actions">
                    <button type="button" className="ea-dsh-secondary" aria-expanded={showConfig}
                      onClick={() => setShowConfig(v => !v)}>{showConfig ? 'بستن تنظیمات' : 'تنظیمات این طرح چطور ساخته شده؟'}</button>
                    <button type="button" className="ea-dsh-primary" disabled={!canApply}
                      title={!canApply ? 'در حالت ویرایش سیستم طراحی فعال می‌شود' : 'فقط اعمال محلی؛ بدون ذخیره و انتشار'}
                      onClick={() => { if (onApplySample(selected)) onClose(); }}>
                      آزمایش تنظیمات
                    </button>
                  </div>
                </div>
                {showConfig && <div className="ea-dsh-config">
                  <div className="ea-dsh-config-head"><strong>راهنمای ساخت این صفحه در سیستم طراحی</strong>
                    <button type="button" onClick={() => { void copyConfig(); }}>کپی تنظیمات فارسی</button></div>
                  <p style={{fontSize:13,margin:'8px 0 16px',lineHeight:2}}>در «سیستم طراحی» بخش نوشته‌شده را باز کن و هر پارامتر را روی مقدار پیشنهادی قرار بده. این اعداد فقط برای آزمایش همین نمونه هستند و چیزی را منتشر نمی‌کنند.</p>
                  {copyStatus && <p role="status">{copyStatus}</p>}
                  <div style={{display:'grid',gap:12,maxHeight:360,overflowY:'auto',padding:4}}>
                    {LABELS.map(group => <section key={group.section} style={{border:'1px solid #dce4ee',background:'#fff',color:'#243247',borderRadius:12,padding:14}}>
                      <h4 style={{fontSize:15,fontWeight:800,margin:'0 0 10px',color:'#1c3f75'}}>بخش: {group.section}</h4>
                      <div style={{display:'grid',gap:8}}>
                        {group.fields.map(([key,name,kind])=><div key={key} style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8,paddingBottom:7,borderBottom:'1px solid #edf0f5'}}>
                          <span style={{fontSize:14,fontWeight:600,lineHeight:1.85,color:'#243247'}}>{name}</span><strong dir="auto" style={{fontSize:14,fontWeight:800,lineHeight:1.85,color:'#174a88'}}>{visibleValue(getSetting(selected.config,key),kind)}</strong>
                        </div>)}
                      </div>
                    </section>)}
                  </div>
                </div>}
                <iframe key={selected.id} className="ea-dsh-frame" title={`صفحه نمونه ${selected.name}`}
                  srcDoc={sampleDocument(selected.id)} onLoad={(event: SyntheticEvent<HTMLIFrameElement>) => attachHelpNavigation(event.currentTarget)}
                  sandbox="allow-same-origin" referrerPolicy="no-referrer" />
              </>}
            </div>
          </div>}
        </div>
        <footer className="ea-dsh-footer"><span>راهنمای داخلی پنل ادمین · ۲۰ صفحه آموزشی · بدون تغییر اطلاعات سایت</span>
          <span>ESC برای بستن</span></footer>
      </section>
    </div>}
  </>;

  return createPortal(content, document.body);
}
