import { useEffect, useState } from 'react';
import type { ComponentDefinition, Device, PageDocument } from '../types';
import { useEditor } from '../store';
import { componentLabel, deviceLabel, variantLabel } from '../i18n';
import './LayersPanel.css';

interface Props {
  document: PageDocument;
  definitions: Map<string, ComponentDefinition>;
  selected: string | null;
  activeSection: string | null;
  canEdit: boolean;
  onSelectComponent: (id: string, sectionId: string) => void;
  onSelectSection: (id: string) => void;
}
const DEVICES: Device[] = ['desktop', 'tablet', 'mobile'];
const normalize = (value: string) => value.toLocaleLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[\u200c\u200d]/g, ' ').replace(/[۰-۹]/g, n => String(n.charCodeAt(0)-1776)).replace(/[٠-٩]/g, n => String(n.charCodeAt(0)-1632)).replace(/\s+/g, ' ').trim();
const matches = (text: string, query: string) => normalize(query).split(' ').filter(Boolean).every(word => normalize(text).includes(word));
function DeviceIcon({ device }: { device: Device }) {
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {device === 'desktop' ? <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></> : device === 'tablet' ? <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/></> : <><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M11 18h2"/></>}
  </svg>;
}
function DeviceToggles({ name, devices, canEdit, onChange }: { name: string; devices: Device[]; canEdit: boolean; onChange: (devices: Device[]) => void }) {
  return <div className="ea-layer-devices" role="group" aria-label={`نمایش ${name} در دستگاه‌ها`}>
    {DEVICES.map(device => {
      const visible = devices.includes(device);
      const last = visible && devices.length === 1;
      const label = `${name} — ${deviceLabel(device)}: ${visible ? 'نمایان' : 'پنهان'}`;
      return <button key={device} type="button" aria-pressed={visible} aria-label={label} title={last ? `${label}؛ حداقل یک دستگاه باید نمایان بماند` : label} disabled={!canEdit || last}
        onClick={() => { if (canEdit && !last) onChange(visible ? devices.filter(item => item !== device) : [...devices, device]); }}><DeviceIcon device={device}/></button>;
    })}
  </div>;
}
function MoveButtons({ name, canEdit, up, down, onMove }: { name: string; canEdit: boolean; up: boolean; down: boolean; onMove: (direction: -1 | 1) => void }) {
  return <div className="ea-layer-move" role="group" aria-label={`ترتیب ${name}`}>
    <button type="button" aria-label={`انتقال ${name} به بالا`} title="انتقال به بالا" disabled={!canEdit || !up} onClick={() => { if (canEdit && up) onMove(-1); }}>↑</button>
    <button type="button" aria-label={`انتقال ${name} به پایین`} title="انتقال به پایین" disabled={!canEdit || !down} onClick={() => { if (canEdit && down) onMove(1); }}>↓</button>
  </div>;
}

/** Filter the presentation only. Original indices are retained for reordering. */
export function layerResults(document: PageDocument, definitions: Map<string, ComponentDefinition>, query: string) {
  return document.sections.map((section, sectionIndex) => {
    const title = section.label || `بخش ${sectionIndex + 1}`;
    const whole = matches(title, query);
    const components = section.components.map((component, position) => {
      const definition = definitions.get(component.type);
      const name = componentLabel(component.type, definition?.label ?? component.type);
      const variant = variantLabel(component.variant, definition?.variants.find(item => item.id === component.variant)?.label ?? component.variant);
      return { component, position, name, variant };
    }).filter(({ component, name, variant }) => whole || matches(`${title} ${name} ${variant} ${component.type} ${component.variant}`, query));
    return { section, sectionIndex, title, components, matched: whole || components.length > 0 };
  }).filter(item => item.matched);
}

export function LayersPanel({ document, definitions, selected, activeSection, canEdit, onSelectComponent, onSelectSection }: Props) {
  const moveSection = useEditor(state => state.moveSection);
  const moveComponent = useEditor(state => state.moveComponent);
  const setDevices = useEditor(state => state.setDevices);
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const searching = normalize(query) !== '';
  const results = layerResults(document, definitions, query);
  const total = document.sections.reduce((sum, section) => sum + section.components.length, 0);
  const resultCount = results.reduce((sum, item) => sum + item.components.length, 0);
  useEffect(() => {
    if (!activeSection) return;
    setCollapsed(previous => { if (!previous.has(activeSection)) return previous; const next = new Set(previous); next.delete(activeSection); return next; });
  }, [activeSection, selected]);
  return <section className="ea-layers" aria-label="لایه‌ها">
    <div className="ea-layers-heading"><h2>ساختار صفحه</h2><span>{document.sections.length} بخش · {total} بلوک</span></div>
    {!canEdit && <p className="ea-layers-readonly">فقط‌خواندنی</p>}
    <label className="ea-layers-search"><span>جستجوی لایه‌ها</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="جستجو…" /></label>
    <div className="ea-layers-tools">
      <button type="button" disabled={searching || !results.length} onClick={() => setCollapsed(new Set())}>بازکردن همه</button>
      <button type="button" disabled={searching || !results.length} onClick={() => setCollapsed(new Set(document.sections.map(section => section.id)))}>جمع‌کردن همه</button>
      {query && <button type="button" onClick={() => setQuery('')}>پاک‌کردن</button>}
    </div>
    {searching && <p className="ea-layers-status" role="status">{results.length} بخش · {resultCount} بلوک یافت شد. جابه‌جایی پس از پاک‌کردن جستجو فعال می‌شود.</p>}
    {!results.length && <p className="ea-layers-empty">{searching ? 'لایه‌ای مطابق جستجو پیدا نشد.' : 'صفحه هنوز بخشی ندارد.'}</p>}
    <ul className="ea-layer-list" aria-label="لایه‌های صفحه">
      {results.map(({ section, sectionIndex, title, components }) => {
        const expanded = searching || !collapsed.has(section.id);
        return <li key={section.id} data-testid="layer-section" className="ea-layer-section" data-active={activeSection === section.id}>
          <div className="ea-layer-header">
            <div className="ea-layer-title-row">
              <button type="button" className="ea-layer-expand" aria-expanded={expanded} disabled={searching} aria-label={`${expanded ? 'جمع‌کردن' : 'بازکردن'} ${title}`} onClick={() => setCollapsed(previous => { const next = new Set(previous); if (next.has(section.id)) next.delete(section.id); else next.add(section.id); return next; })}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={expanded ? 'm6 9 6 6 6-6' : 'm15 6-6 6 6 6'} strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button type="button" className="ea-layer-title" aria-current={activeSection === section.id ? 'true' : undefined} onClick={() => onSelectSection(section.id)}>{title}</button>
              <span className="ea-layer-count">{section.components.length}</span>
            </div>
            <div className="ea-layer-actions"><DeviceToggles name={title} devices={section.visibility.devices} canEdit={canEdit} onChange={devices => setDevices(section.id, devices, 'section')}/><MoveButtons name={title} canEdit={canEdit && !searching} up={sectionIndex > 0} down={sectionIndex < document.sections.length-1} onMove={direction => moveSection(section.id, direction)}/></div>
          </div>
          {expanded && (!components.length ? <p className="ea-layer-empty">بلوکی در این بخش نیست.</p> : <ul className="ea-layer-children" aria-label={`بلوک‌های ${title}`}>
            {components.map(({ component, position, name, variant }) => <li key={component.id} data-testid="layer-component" className="ea-layer-block" data-active={selected === component.id}>
              <button type="button" className="ea-layer-title ea-layer-block-title" aria-current={selected === component.id ? 'true' : undefined} onClick={() => onSelectComponent(component.id, section.id)}><span>{name}</span><small>{variant}</small></button>
              <div className="ea-layer-actions"><DeviceToggles name={`${name} ${variant}`} devices={component.visibility.devices} canEdit={canEdit} onChange={devices => setDevices(component.id, devices, 'component')}/><MoveButtons name={`${name} ${variant}`} canEdit={canEdit && !searching} up={position > 0} down={position < section.components.length-1} onMove={direction => moveComponent(component.id, direction)}/></div>
            </li>)}
          </ul>)}
        </li>;
      })}
    </ul>
  </section>;
}
