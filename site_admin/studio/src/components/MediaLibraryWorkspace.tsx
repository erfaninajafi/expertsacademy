import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import type { MediaItem, MediaStats, MediaDeleteResult } from '../types';
import './MediaLibraryWorkspace.css';

type View = 'grid' | 'list';
type MediaFilter = 'all' | 'image' | 'video';

type Props = {
  items: MediaItem[];
  stats?: MediaStats;
  onDelete?: (ids: string[]) => Promise<MediaDeleteResult>;
  scanNotice?: string;
  onRefresh?: () => void;
  mode: 'manage' | 'select';
  kind?: 'image' | 'video';
  onSelect?: (item: MediaItem) => void;
  onUpload?: (file: File, alt: string) => Promise<MediaItem | void>;
  onMeta?: (id: string, alt: string, focalX: number, focalY: number) => Promise<void>;
  busy?: boolean;
  allowVideoUpload?: boolean;
};

const IMAGE_FORMATS = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'];
const VIDEO_FORMATS = ['video/mp4', 'video/webm'];
const MAX_IMAGE = 32 * 1024 * 1024;
const MAX_VIDEO = 256 * 1024 * 1024;

export function formatMediaBytes(value: unknown): string {
  if ((typeof value !== 'number' && typeof value !== 'string') || (typeof value === 'string' && !/^\d+$/.test(value))) return 'نامشخص';
  const bytes = Number(value);
  if (!Number.isSafeInteger(bytes) || bytes < 0) return 'نامشخص';
  const units = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];
  let amount = bytes;
  let unit = 0;
  while (amount >= 1024 && unit < units.length - 1) { amount /= 1024; unit++; }
  return `${amount.toLocaleString('fa-IR', { maximumFractionDigits: unit === 0 ? 0 : 2 })} ${units[unit]}`;
}

function isVideo(item: MediaItem) { return item.mime_type.startsWith('video/'); }
function isImage(item: MediaItem) { return item.mime_type.startsWith('image/'); }
function fileFormat(item: MediaItem): string {
  const subtype = item.mime_type.split('/')[1] ?? '';
  return subtype.replace('svg+xml', 'SVG').replace('jpeg', 'JPG').toUpperCase() || 'فایل';
}

function Thumbnail({ item, large = false }: { item: MediaItem; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [item.url, item.poster_url]);
  if (isVideo(item)) {
    return large ? (failed || !item.url ? (
      <div className="ea-media-thumb ea-media-thumb--missing" role="status">
        <span aria-hidden="true">▧</span><small>پخش ویدئو در دسترس نیست</small>
      </div>
    ) : (
      <video src={item.url} poster={item.poster_url || undefined} controls playsInline preload="metadata" className="ea-media-thumb ea-media-thumb--video"
        onError={() => setFailed(true)} aria-label={`پخش ویدئو: ${item.original_name}`} />
    )) : item.poster_url && !failed ? (
      <div className="ea-media-thumb ea-media-thumb--video-icon" aria-label="تصویر پیش‌نمایش ویدئو">
        <img src={item.poster_url} alt="" loading="lazy" onError={() => setFailed(true)} className="ea-media-thumb" />
        <span className="ea-media-play-icon" aria-hidden="true">▶</span>
      </div>
    ) : (
      <div className="ea-media-thumb ea-media-thumb--video-icon" aria-label="ویدئو">
        <span className="ea-media-play-icon" aria-hidden="true">▶</span>
        <span>ویدئو</span>
      </div>
    );
  }
  if (!isImage(item) || failed || !item.url) return (
    <div className="ea-media-thumb ea-media-thumb--missing" role="img" aria-label="پیش‌نمایش در دسترس نیست">
      <span aria-hidden="true">▧</span>
      <small>پیش‌نمایش موجود نیست</small>
    </div>
  );
  return <img src={item.url} alt={large ? item.alt_text || item.original_name : ''} loading="lazy"
    onError={() => setFailed(true)} className="ea-media-thumb" />;
}

export function MediaLibraryWorkspace({ items, stats, mode, kind = 'image', onSelect, onUpload,
  onMeta, onDelete, scanNotice, onRefresh, busy = false, allowVideoUpload = false }: Props) {
  const [query, setQuery] = useState('');
  const [unusedOnly, setUnusedOnly] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [deleting, setDeleting] = useState(false);
  const deleteLock = useRef(false);
  const [filter, setFilter] = useState<MediaFilter>('all');
  const [view, setView] = useState<View>('grid');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortByName, setSortByName] = useState(false);
  const [uploadAlt, setUploadAlt] = useState('');
  const [editedAlt, setEditedAlt] = useState('');
  const [focalX, setFocalX] = useState(50);
  const [focalY, setFocalY] = useState(50);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const inProgress = busy || uploading || saving || deleting;
  const selecting = mode === 'select';
  const filterKind: MediaFilter = selecting ? kind : filter;
  const permitted = selecting && kind === 'video' ? VIDEO_FORMATS
    : selecting || !allowVideoUpload ? IMAGE_FORMATS : [...IMAGE_FORMATS, ...VIDEO_FORMATS];
  const accept = permitted.join(',');
  const images = useMemo(() => items.filter(isImage).length, [items]);
  const videos = useMemo(() => items.filter(isVideo).length, [items]);
  const visible = useMemo(() => {
    const normalize = (text: string) => text.toLocaleLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200d]/g, ' ').replace(/\s+/g, ' ').trim();
    const needle = normalize(query);
    const filtered = items.filter(item => (
      (!unusedOnly || selecting || item.in_use === false) &&
      (filterKind === 'all' || (filterKind === 'image' ? isImage(item) : isVideo(item))) &&
      (needle === '' || normalize(`${item.original_name} ${item.alt_text || ''} ${item.mime_type}`).includes(needle))
    ));
    if (sortByName) filtered.sort((a, b) => a.original_name.localeCompare(b.original_name, 'fa'));
    return filtered;
  }, [items, filterKind, query, sortByName, unusedOnly, selecting]);
  const selected = useMemo(() => visible.find(item => item.id === selectedId) ?? null, [visible, selectedId]);

  useEffect(() => {
    if (selected) {
      setEditedAlt(selected.alt_text || '');
      setFocalX(selected.focal_x ?? 50);
      setFocalY(selected.focal_y ?? 50);
    }
  }, [selected?.id, selected?.alt_text, selected?.focal_x, selected?.focal_y]);

  const selectable = visible.filter(item => item.in_use === false).map(item => item.id);
  const selectedIds = checked.filter(id => selectable.includes(id));
  const allChecked = selectable.length > 0 && selectedIds.length === selectable.length;
  useEffect(() => { setChecked([]); }, [items, query, filter, unusedOnly]);
  const canDelete = !selecting && Boolean(onDelete) && !inProgress;
  function toggle(id: string) {
    if (!canDelete || !selectable.includes(id)) return;
    setChecked(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]);
  }
  async function remove(ids: string[]) {
    if (!canDelete || !onDelete || deleteLock.current || ids.length === 0 || ids.some(id => !selectable.includes(id))) return;
    if (!window.confirm(`حذف دائمی ${ids.length.toLocaleString('fa-IR')} رسانه؟ فایل اصلی و نسخه‌های جانبی پاک می‌شوند و امکان بازیابی از کتابخانه وجود ندارد. ارجاع‌های خارج از Studio باید قبلاً بررسی شده باشند.`)) return;
    deleteLock.current = true; setDeleting(true); setError(''); setNote('');
    try {
      const result = await onDelete(ids);
      setChecked([]); setSelectedId(null);
      if (result.cleanupFailedIds.length) setError(`حذف منطقی ${result.deletedIds.length} رسانه ثبت شد؛ پاک‌سازی فیزیکی ${result.cleanupFailedIds.length} رسانه کامل نشد. گزارش سرور را بررسی کنید.`);
      else setNote(`${result.deletedIds.length.toLocaleString('fa-IR')} رسانه حذف شد؛ ${result.removedFiles.toLocaleString('fa-IR')} فایل فیزیکی پاک شد.`);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'حذف تأیید نشد؛ فهرست را تازه‌سازی کنید.'); }
    finally { deleteLock.current = false; setDeleting(false); }
  }

  function selectMedia(item: MediaItem) {
    setSelectedId(item.id);
    setError('');
    setNote('');
  }

  async function copy(value: string, what: string) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard');
      await navigator.clipboard.writeText(value);
      setNote(`${what} کپی شد.`);
      setError('');
    } catch {
      setError('کپی خودکار ممکن نیست. از نشانی یا شناسه موجود در جزئیات استفاده کنید.');
    }
  }

  async function uploadFile(file?: File) {
    if (!file || !onUpload || inProgress) return;
    setError('');
    setNote('');
    if (!permitted.includes(file.type)) {
      setError('فرمت فایل پشتیبانی نمی‌شود. فرمت‌های مجاز در بخش بارگذاری نوشته شده‌اند.');
      return;
    }
    const limit = file.type.startsWith('video/') ? MAX_VIDEO : MAX_IMAGE;
    if (file.size === 0 || file.size > limit) {
      setError(`حجم ${file.type.startsWith('video/') ? 'ویدئو' : 'تصویر'} باید ${file.type.startsWith('video/') ? 'حداکثر ۲۵۶' : 'حداکثر ۳۲'} مگابایت باشد.`);
      return;
    }
    setUploading(true);
    try {
      const uploaded = await onUpload(file, uploadAlt.trim());
      if (uploaded && uploaded.id) {
        setQuery('');
        if (!selecting) setFilter('all');
        setSelectedId(uploaded.id);
        setNote('فایل به کتابخانه اضافه شد؛ از بخش جزئیات می‌توانید آن را بررسی کنید.');
      } else {
        // Older upload callbacks report errors in the application toast, not via a return value.
        setNote('درخواست آپلود پایان یافت. نتیجه را در پیام سیستم و فهرست رسانه‌ها بررسی کنید.');
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'بارگذاری فایل موفق نبود.');
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    void uploadFile(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    void uploadFile(event.dataTransfer.files?.[0]);
  }

  async function saveMetadata() {
    if (!selected || !onMeta || inProgress) return;
    setError('');
    setNote('');
    setSaving(true);
    try {
      await onMeta(selected.id, editedAlt.trim(), focalX, focalY);
      setNote('درخواست ذخیره اطلاعات رسانه انجام شد.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ذخیره اطلاعات رسانه ناموفق بود.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ea-media-workspace" dir="rtl">
      <div className="ea-media-head">
        <div>
          <h3>کتابخانه رسانه‌ها</h3>
          <p>{selecting ? 'رسانه دلخواه را انتخاب کنید؛ جزئیات آن در کنار فهرست نمایش داده می‌شود.' : 'فایل‌ها را جست‌وجو، مشاهده و مدیریت کنید.'}</p>
        </div>
        <div className="ea-media-stats" aria-label="تعداد رسانه‌های دریافت‌شده">
          <span><strong>{images}</strong> تصویر</span>
          <span><strong>{videos}</strong> ویدئو</span>
          {!selecting && stats && <span title="مجموع حجم ثبت‌شده فایل‌های اصلی فعال؛ بدون نسخه‌های بهینه، پوستر و فایل‌های حذف‌شده"><strong>{formatMediaBytes(stats.totalBytes)}</strong> حجم فایل‌های اصلی</span>}
        </div>
      </div>
      {!selecting && <div className="ea-media-management">
        {stats?.diskBytes !== undefined && <p>حجم فایل‌های فعال روی دیسک (شامل پوستر و نسخه‌های بهینه): <strong>{formatMediaBytes(stats.diskBytes)}</strong>{Boolean(stats.unknownDiskCount) && ` · ${stats.unknownDiskCount} مورد نامشخص`}</p>}
        <p>وابستگی‌ها در محتوای ذخیره‌شده Studio و تاریخچه بررسی می‌شوند؛ لینک‌های خارج از Studio قابل تشخیص نیستند.</p>
        {scanNotice && <p role="status">{scanNotice}</p>}
        <div className="ea-media-bulk">
          <label><input type="checkbox" checked={unusedOnly} disabled={inProgress || !items.some(item => item.in_use !== undefined)} onChange={e => setUnusedOnly(e.target.checked)} /> فقط استفاده‌نشده</label>
          <label><input type="checkbox" checked={allChecked} disabled={!canDelete || selectable.length === 0} onChange={() => setChecked(allChecked ? [] : selectable)} /> انتخاب همه موارد قابل حذف در فهرست ({selectable.length.toLocaleString('fa-IR')})</label>
          <button type="button" className="ea-media-danger" disabled={!canDelete || selectedIds.length === 0} onClick={() => void remove(selectedIds)}>حذف انتخاب‌شده‌ها ({selectedIds.length.toLocaleString('fa-IR')})</button>
          {onRefresh && <button type="button" className="ea-media-secondary" disabled={inProgress} onClick={onRefresh}>بازبینی وابستگی‌ها</button>}
        </div>
      </div>}
      <div className="ea-media-toolbar">
        <div className="ea-media-search-row">
          <label className="ea-media-search"><span aria-hidden="true">⌕</span>
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setSelectedId(null); }}
              placeholder="جست‌وجوی نام یا توضیح…" aria-label="جست‌وجو در رسانه‌ها" disabled={inProgress} />
          </label>
          {query && <button type="button" className="ea-media-secondary" disabled={inProgress} onClick={() => { setQuery(''); setSelectedId(null); }}>پاک‌کردن</button>}
        </div>
        {!selecting && <div className="ea-media-filters" aria-label="نوع فایل">
          {([['all', `همه (${items.length})`], ['image', `تصاویر (${images})`], ['video', `ویدئوها (${videos})`]] as const).map(([key, text]) => (
            <button type="button" key={key} aria-pressed={filter === key}
              disabled={inProgress} className={filter === key ? 'is-active' : ''} onClick={() => { setFilter(key); setSelectedId(null); }}>{text}</button>
          ))}
        </div>}
        <label className="ea-media-sort">مرتب‌سازی
          <select value={sortByName ? 'name' : 'default'} onChange={(e) => setSortByName(e.target.value === 'name')}>
            <option value="default">ترتیب کتابخانه</option>
            <option value="name">نام فایل</option>
          </select>
        </label>
        <div className="ea-media-layout" role="group" aria-label="نوع نمایش">
          <button type="button" className={view === 'grid' ? 'is-active' : ''} onClick={() => setView('grid')}
            aria-pressed={view === 'grid'} title="نمای شبکه‌ای">▦</button>
          <button type="button" className={view === 'list' ? 'is-active' : ''} onClick={() => setView('list')}
            aria-pressed={view === 'list'} title="نمای فهرستی">☷</button>
        </div>
      </div>
      <div className="ea-media-results" role="status">{visible.length.toLocaleString('fa-IR')} فایل {query ? 'مطابق جستجو' : 'در فهرست'}
        {!selecting && stats && <> · کل رسانه‌های فعال: {stats.totalCount.toLocaleString('fa-IR')}{stats.totalCount > items.length && ' (فقط بخشی از کتابخانه بارگذاری شده است)'}</>}
      </div>
      <div className="ea-media-columns">
        <div className="ea-media-main">
          {visible.length > 0 ? (
            <ul className={`ea-media-gallery ea-media-gallery--${view}`} aria-label="فایل‌های رسانه">
              {visible.map((item) => (
                <li key={item.id}>
                  {!selecting && <div className="ea-media-selection">
                    <label><input type="checkbox" aria-label={`انتخاب ${item.original_name}`} checked={selectedIds.includes(item.id)} disabled={!canDelete || item.in_use !== false} onChange={() => toggle(item.id)} /> {item.in_use === false ? 'استفاده‌نشده' : item.in_use === true ? 'محافظت‌شده' : 'بررسی‌نشده'}</label>
                  </div>}
                  <button type="button" className={`ea-media-item ${selectedId === item.id ? 'is-selected' : ''}`}
                    disabled={inProgress} aria-pressed={selectedId === item.id}
                    onClick={() => selectMedia(item)} title={item.original_name}>
                    <div className="ea-media-item-image"><Thumbnail item={item} />
                      <span className="ea-media-format">{fileFormat(item)}</span>
                    </div>
                    <div className="ea-media-item-text">
                      <strong>{item.original_name}</strong>
                      <small>{item.width && item.height ? `${item.width} × ${item.height} پیکسل` : item.mime_type} · {formatMediaBytes(item.size_bytes)}</small>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="ea-media-empty">
              <div aria-hidden="true">▧</div>
              <strong>{query ? 'رسانه‌ای پیدا نشد' : 'رسانه‌ای در این بخش وجود ندارد'}</strong>
              <p>{query ? 'عبارت دیگری جست‌وجو کنید یا فیلتر را تغییر دهید.' : 'می‌توانید از قسمت بارگذاری یک فایل جدید اضافه کنید.'}</p>
            </div>
          )}
        </div>
        <aside className="ea-media-side" aria-label="جزئیات رسانه">
          {selected ? (
            <>
              <div className="ea-media-side-preview"><Thumbnail key={selected.id} item={selected} large /></div>
              <h4 title={selected.original_name}>{selected.original_name}</h4>
              <dl className="ea-media-meta">
                <div><dt>نوع فایل</dt><dd>{selected.mime_type}</dd></div>
                <div><dt>حجم فایل اصلی</dt><dd>{formatMediaBytes(selected.size_bytes)}</dd></div>
                {selected.width && selected.height && <div><dt>ابعاد</dt><dd>{selected.width} × {selected.height}</dd></div>}
              </dl>
              {!selecting && <div className="ea-media-management-detail">
                <p>حجم روی دیسک: {formatMediaBytes(selected.disk_bytes)}</p>
                <p>{selected.in_use === false ? 'در محتوای ذخیره‌شده Studio ارجاعی یافت نشد.' : selected.in_use === true ? 'حذف مجاز نیست: ' + (selected.usage_sources ?? []).map(key => ({page_history:'صفحات و تاریخچه', usage_index:'نمایه استفاده', templates:'قالب‌ها', presets:'پیش‌تنظیم‌ها', themes:'تم‌ها', theme_drafts:'پیش‌نویس تم', component_versions:'نسخه کامپوننت', proposals:'پیشنهادها', component_docs:'مستندات', unsafe_storage:'مسیر یا حجم نامعتبر'} as Record<string,string>)[key] ?? key).join('، ') : 'وابستگی بررسی نشده است.'}</p>
                <button type="button" className="ea-media-danger" disabled={!canDelete || selected.in_use !== false} onClick={() => void remove([selected.id])}>حذف دائمی این رسانه</button>
              </div>}
              {selecting && onSelect && (
                <button type="button" className="ea-media-primary" disabled={inProgress}
                  onClick={() => onSelect(selected)}>{kind === 'video' ? 'انتخاب این ویدئو' : 'انتخاب این تصویر'}</button>
              )}
              <div className="ea-media-detail-actions">
                <button type="button" onClick={() => void copy(selected.url, 'لینک رسانه')}>کپی لینک</button>
                <button type="button" onClick={() => void copy(selected.id, 'شناسه رسانه')}>کپی شناسه</button>
              </div>
              <details className="ea-media-technical"><summary>مشاهده اطلاعات فنی</summary>
                <label>شناسه رسانه<input readOnly value={selected.id} dir="ltr" /></label>
                <label>آدرس فایل<input readOnly value={selected.url} dir="ltr" /></label>
              </details>
              {!selecting && onMeta && (
                <div className="ea-media-edit">
                  <label>متن جایگزین / توضیح رسانه
                    <input value={editedAlt} disabled={inProgress} maxLength={500} onChange={(e) => setEditedAlt(e.target.value)} placeholder="این تصویر یا ویدئو درباره چیست؟" />
                  </label>
                  {isImage(selected) && (
                    <div className="ea-media-focal"><p>مرکز نمایش تصویر (درصد)</p>
                      <label>افقی <input type="number" min="0" max="100" disabled={inProgress} value={focalX}
                        onChange={(e) => setFocalX(Math.min(100, Math.max(0, Number(e.target.value))))} /></label>
                      <label>عمودی <input type="number" min="0" max="100" disabled={inProgress} value={focalY}
                        onChange={(e) => setFocalY(Math.min(100, Math.max(0, Number(e.target.value))))} /></label>
                    </div>
                  )}
                  <button className="ea-media-secondary" type="button" disabled={inProgress} onClick={() => void saveMetadata()}>
                    {saving ? 'در حال ذخیره…' : 'ذخیره اطلاعات'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="ea-media-no-selection"><span aria-hidden="true">▧</span>
              <strong>جزئیات رسانه</strong>
              <p>برای دیدن پیش‌نمایش بزرگ‌تر، اطلاعات فایل و گزینه‌های مرتبط، یک رسانه انتخاب کنید.</p>
            </div>
          )}
        </aside>
      </div>
      {onUpload && (
        <div className="ea-media-upload">
          <div className={`ea-media-drop ${dragging ? 'is-dragging' : ''}`}
            onDragOver={(event) => { event.preventDefault(); if (!inProgress) setDragging(true); }}
            onDragLeave={() => setDragging(false)} onDrop={handleDrop}>
            <div className="ea-media-upload-icon" aria-hidden="true">↑</div>
            <div className="ea-media-upload-copy"><strong>افزودن فایل جدید</strong>
              <span>فایل را اینجا رها کنید یا از دستگاه انتخاب کنید.</span>
              <small>{selecting && kind === 'video' ? 'MP4، WebM · حداکثر ۲۵۶ مگابایت' : allowVideoUpload && !selecting ? 'JPG، PNG، WebP، AVIF، SVG (تا ۳۲ مگابایت) · MP4، WebM (تا ۲۵۶ مگابایت)' : 'JPG، PNG، WebP، AVIF، SVG · حداکثر ۳۲ مگابایت'}</small>
            </div>
            <button type="button" className="ea-media-secondary" disabled={inProgress} onClick={() => fileRef.current?.click()}>
              انتخاب فایل
            </button>
            <input ref={fileRef} type="file" accept={accept} hidden onChange={handleFileChange} disabled={inProgress} aria-label="انتخاب فایل برای بارگذاری" />
          </div>
          <label className="ea-media-upload-alt">توضیح فایل (اختیاری)
            <input value={uploadAlt} maxLength={300} onChange={(e) => setUploadAlt(e.target.value)}
              placeholder="مثلاً تصویر معرفی دوره ریاضی" disabled={inProgress} />
          </label>
          {inProgress && <p role="status" className="ea-media-note">در حال پردازش درخواست…</p>}
        </div>
      )}
      {error && <div className="ea-media-error" role="alert">{error}</div>}
      {note && <div className="ea-media-note" role="status">{note}</div>}
    </div>
  );
}
