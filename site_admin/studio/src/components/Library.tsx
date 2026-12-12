import { useState } from 'react';
import type { ComponentDefinition } from '../types';
import { libraryCategory } from '../i18n';
import { VisualComponentGallery } from './VisualComponentGallery';
import { ComponentQuickPreview } from './ComponentQuickPreview';
import { LibraryFilters, useLibraryFilters, libraryStatusLabels } from './LibraryBrowser';

interface Props {
  components: ComponentDefinition[];
  canEdit: boolean;
  onAdd: (definition: ComponentDefinition) => void;
  galleryOpen: boolean;
  onGalleryOpenChange: (open: boolean) => void;
}
export function Library({ components, canEdit, onAdd, galleryOpen, onGalleryOpenChange }: Props) {
  const filters = useLibraryFilters(components);
  const [previewComponent, setPreviewComponent] = useState<ComponentDefinition | null>(null);
  return <section aria-label="کتابخانه کامپوننت" className="flex h-full min-h-0 flex-col gap-3" dir="rtl">
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
      <h2 className="text-sm font-bold text-slate-900">کتابخانه کامپوننت‌ها</h2>
      <p className="mt-1 text-xs text-slate-600">{components.length} کامپوننت · {components.reduce((n,c)=>n+c.variants.length,0)} طرح</p>
      <button type="button" onClick={() => onGalleryOpenChange(true)} className="mt-3 w-full rounded-lg bg-indigo-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500">▦ مشاهده گالری بصری</button>
    </div>
    <LibraryFilters filters={filters} compact />
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pb-4">
      {filters.groups.map(group => {
        const items = filters.visible.filter(item => libraryCategory(item.type) === group.id);
        return items.length ? <section key={group.id} aria-label={group.label}>
          <h3 className="mb-2 flex justify-between gap-2 text-xs font-semibold text-slate-500"><span>{group.label}</span><span>{items.length}</span></h3>
          <ul className="grid gap-2">{items.map(component => <li key={component.type}>
            <button type="button" onClick={() => setPreviewComponent(component)} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-right hover:border-indigo-400 hover:bg-indigo-50/30 focus-visible:outline-2 focus-visible:outline-indigo-500">
              <span className="flex flex-wrap items-center justify-between gap-1"><span className="text-sm font-semibold text-slate-900">{component.label}</span><span className="rounded bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{component.variants.length} طرح</span></span>
              <span className="mt-1 block break-words text-xs leading-5 text-slate-600">{component.description}</span>
              <span className="mt-2 flex flex-wrap justify-between gap-1 text-[11px] text-slate-500"><span dir="ltr">{component.type}</span><span>{component.status !== 'stable' ? libraryStatusLabels[component.status] : 'پیش‌نمایش ←'}</span></span>
            </button>
          </li>)}</ul>
        </section> : null;
      })}
      {!filters.visible.length && <p className="rounded-xl border border-dashed border-slate-300 p-4 text-xs leading-6 text-slate-600">نتیجه‌ای پیدا نشد. فیلترها را پاک کنید یا واژه دیگری وارد کنید.</p>}
    </div>
    <VisualComponentGallery open={galleryOpen} onOpenChange={onGalleryOpenChange} components={components} canEdit={canEdit} onAdd={onAdd} />
    <ComponentQuickPreview component={previewComponent} canEdit={canEdit} onClose={() => setPreviewComponent(null)} onAdd={onAdd} />
  </section>;
}
