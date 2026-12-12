import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';
import type { ComponentDefinition, Locale } from '../types';
import { libraryCategoryLabel } from '../i18n';
import { LibraryFilters, useLibraryFilters, chooseLibraryVariant, LibraryPreviewFrame, PreviewLanguage, VariantPicker, libraryStatusLabels } from './LibraryBrowser';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  components: ComponentDefinition[];
  canEdit: boolean;
  onAdd: (definition: ComponentDefinition) => void;
}
const BATCH_SIZE = 8;
const widths = { desktop: '100%', tablet: '834px', mobile: '390px' } as const;
export function VisualComponentGallery({ open, onOpenChange, components, canEdit, onAdd }: Props) {
  const filters = useLibraryFilters(components);
  const [locale,setLocale] = useState<Locale>('fa');
  const [limit,setLimit] = useState(BATCH_SIZE);
  const [variants,setVariants] = useState<Record<string,string>>({});
  const [focused,setFocused] = useState<string | null>(null);
  const [device,setDevice] = useState<keyof typeof widths>('desktop');
  const detail = components.find(item => item.type === focused);
  const selected = (item: ComponentDefinition) => item.variants.some(v => v.id === variants[item.type]) ? variants[item.type] : (item.variants[0]?.id ?? '');
  const pick = (item: ComponentDefinition, id: string) => setVariants(old => ({...old,[item.type]:id}));
  useEffect(() => { setLimit(BATCH_SIZE); }, [filters.query,filters.category,filters.status,open]);
  useEffect(() => { if (!open) setFocused(null); }, [open]);
  const add = (item: ComponentDefinition) => {
    if (!canEdit || !item.variants.some(v => v.id === selected(item))) return;
    onAdd(chooseLibraryVariant(item,selected(item))); onOpenChange(false);
  };
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[2600] bg-slate-950/65" />
      <Dialog.Content dir="rtl" className="fixed inset-x-2 bottom-[2vh] top-[2vh] z-[2601] mx-auto flex max-w-[90rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-right text-slate-900 shadow-2xl focus:outline-none sm:inset-x-5">
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <div className="min-w-0"><Dialog.Title className="text-lg font-bold">{detail ? detail.label : 'گالری بصری کامپوننت‌ها'}</Dialog.Title>
            <Dialog.Description className="mt-1 text-xs leading-5 text-slate-600">{detail ? detail.description : 'طرح مناسب را پیدا کنید، پیش‌نمایش بگیرید و به بخش انتخاب‌شده اضافه کنید.'}</Dialog.Description></div>
          <Dialog.Close asChild><button type="button" aria-label="بستن گالری" className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-100">بستن ×</button></Dialog.Close>
        </header>
        {detail ? <>
          <div className="shrink-0 space-y-3 border-b border-slate-200 bg-white p-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button type="button" onClick={() => setFocused(null)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50">بازگشت به گالری</button>
              <PreviewLanguage locale={locale} onChange={setLocale}/>
              <div role="group" aria-label="عرض پیش‌نمایش" className="flex flex-wrap gap-1 rounded-lg border border-slate-200 p-1 text-xs">
                {(['desktop','tablet','mobile'] as const).map(v => <button key={v} type="button" aria-pressed={device===v} onClick={()=>setDevice(v)} className={`rounded-md px-3 py-1.5 ${device===v?'bg-slate-900 text-white':'text-slate-600'}`}>{v==='desktop'?'عرض پنجره':v==='tablet'?'تبلت':'موبایل'}</button>)}
              </div>
            </div>
            <VariantPicker component={detail} value={selected(detail)} onChange={id=>pick(detail,id)}/>
          </div>
          <div className="min-h-0 flex-1 overflow-auto bg-slate-100 p-3 sm:p-6">
            <div className="mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" style={{width:widths[device],maxWidth:'100%'}}>
              <LibraryPreviewFrame key={`${detail.type}:${selected(detail)}:${locale}:${device}`} component={detail} variant={selected(detail)} locale={locale} full/>
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">پیش‌نمایش نمونه، فقط‌خواندنی است؛ عرض دستگاه از فضای موجود بیشتر نمی‌شود.</p>
          </div>
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200 p-3 sm:px-6"><span className="text-xs text-slate-600">{canEdit ? 'طرح انتخاب‌شده بدون تغییر رجیستری افزوده می‌شود.' : 'دسترسی فقط مشاهده'}</span><button type="button" disabled={!canEdit || !detail.variants.length} onClick={()=>add(detail)} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">افزودن این طرح به صفحه</button></footer>
        </> : <>
          <div className="shrink-0 space-y-2 border-b border-slate-200 bg-white p-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-slate-600">{components.length} کامپوننت در کتابخانه</span><PreviewLanguage locale={locale} onChange={setLocale}/></div>
            <LibraryFilters filters={filters}/>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto bg-slate-100 p-3 sm:p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filters.visible.slice(0,limit).map(item => <article key={item.type} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors hover:border-indigo-300">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 p-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">{libraryCategoryLabel(item.type)}</span><span className="text-[11px] text-slate-500">{item.status !== 'stable' ? libraryStatusLabels[item.status] : `${item.variants.length} طرح`}</span></div>
                <div className="border-y border-slate-100"><LibraryPreviewFrame key={`${item.type}:${selected(item)}:${locale}`} component={item} variant={selected(item)} locale={locale}/></div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div><h3 className="break-words text-sm font-bold text-slate-900">{item.label}</h3><p className="mt-1 text-xs leading-5 text-slate-600">{item.description}</p><span dir="ltr" className="mt-1 block text-right text-[11px] text-slate-500">{item.type}</span></div>
                  <div className="mt-auto"><VariantPicker component={item} value={selected(item)} onChange={id=>pick(item,id)}/></div>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={()=>{setFocused(item.type);setDevice('desktop');}} className="rounded-lg border border-slate-300 px-2 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">پیش‌نمایش بزرگ</button>
                    <button type="button" disabled={!canEdit || !item.variants.length} onClick={()=>add(item)} className="rounded-lg bg-indigo-600 px-2 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">افزودن طرح</button>
                  </div>
                </div>
              </article>)}
            </div>
            {!filters.visible.length && <div className="mx-auto mt-8 max-w-md rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center"><p className="text-sm text-slate-700">نتیجه‌ای پیدا نشد.</p><button type="button" onClick={filters.reset} className="mt-3 text-xs font-semibold text-indigo-700">پاک‌کردن فیلترها</button></div>}
            {limit < filters.visible.length && <div className="mt-5 text-center"><p className="mb-2 text-xs text-slate-500">نمایش {Math.min(limit,filters.visible.length)} از {filters.visible.length}</p><button type="button" onClick={()=>setLimit(old=>old+BATCH_SIZE)} className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium hover:border-indigo-400">نمایش {Math.min(BATCH_SIZE,filters.visible.length-limit)} مورد دیگر</button></div>}
          </div>
        </>}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
