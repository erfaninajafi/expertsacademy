// EA_STAGE22_SHARED_DOCUMENT_EDITOR_V1
// Schema-preserving shared editor. Plain text never stores markup; richtext stores HTML.
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { Extension } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { MediaPicker } from './MediaPicker';
import type { MediaItem } from '../types';
import { TextStyleKit } from '@tiptap/extension-text-style';
import Image from '@tiptap/extension-image';
import { TaskList, TaskItem } from '@tiptap/extension-list';
import { Modal } from './Dialogs';
import './TextEditorModal.css';

interface Props {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  title: string;
  value: string;
  kind: 'text' | 'richtext';
  maxLength: number;
  onSave: (next: string) => void;
  media?: MediaItem[];
  onUpload?: (file: File, alt: string) => Promise<void>;
}

const safeLink = (href: string): boolean =>
  /^(https?:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]+|#[a-z0-9_-]+|mailto:[^\s"'<>]+|tel:[^\s"'<>]+)$/i.test(href);

// EA_EDITOR_RICHTEXT_TOOLBAR_SAFE_V1
// Keep paragraph/heading layout in the HTML so reopening the editor preserves it.
// Uses the already-installed @tiptap/core; no extra extension package or lockfile change.
// Existing paragraph layout plus controlled indentation, used with TextStyleKit lineHeight.
const TextLayout = Extension.create({
  name: 'eaTextLayout',
  addGlobalAttributes() {
    return [{
      types: ['paragraph', 'heading'],
      attributes: {
        textAlign: {
          default: null,
          parseHTML: (element: HTMLElement) => {
            const value = (element.style.textAlign || element.getAttribute('align') || '').toLowerCase();
            return ['right', 'left', 'center', 'justify'].includes(value) ? value : null;
          },
          renderHTML: (attributes: Record<string, unknown>) => {
            const value = attributes.textAlign;
            return typeof value === 'string' && ['right', 'left', 'center', 'justify'].includes(value)
              ? { style: `text-align: ${value}` } : {};
          },
        },
        dir: {
          default: 'auto',
          parseHTML: (element: HTMLElement) => {
            const value = element.getAttribute('dir');
            return value === 'rtl' || value === 'ltr' ? value : 'auto';
          },
          renderHTML: (attributes: Record<string, unknown>) => ({
            dir: attributes.dir === 'rtl' || attributes.dir === 'ltr' ? attributes.dir : 'auto',
          }),
        },
        eaIndent: {
          default: 0,
          parseHTML: (element: HTMLElement) => {
            const raw = element.style.paddingInlineStart;
            const match = /^(\d{1,3})px$/.exec(raw);
            return match && Number(match[1]) <= 192 && Number(match[1]) % 24 === 0 ? Number(match[1]) : 0;
          },
          renderHTML: (attributes: Record<string, unknown>) => {
            const indent = Number(attributes.eaIndent);
            return Number.isInteger(indent) && indent > 0 && indent <= 192 && indent % 24 === 0
              ? { style: `padding-inline-start: ${indent}px` } : {};
          },
        },
      },
    }];
  },
});

// EA_RICHTEXT_PLAIN_TO_HTML_SAFE_V1
// Existing intro values are plain strings. Parse them as text, never as
// arbitrary HTML, until they have been edited with the rich text editor.
function prepareRichTextInput(value: string): string {
  if (!value.trim()) return '<p></p>';
  if (/^\s*<(?:p|h[2-4]|ul|ol|blockquote)\b/i.test(value)) {
    return value;
  }
  const escapeHtml = (part: string): string => part
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  return value.split(/\r\n|\r|\n/).map((line) => `<p>${escapeHtml(line)}</p>`).join('');
}

// EA_EDITOR_DOCS_TOOLBAR_V1 — selected Google Docs toolbar actions with real Tiptap commands.
// Comments require a separate private annotation store; see disabled button tooltip.
type EaDocGlyph =
  | 'bold' | 'italic' | 'underline' | 'strike' | 'bullets' | 'numbers'
  | 'tasks' | 'indent' | 'outdent' | 'quote' | 'link' | 'image' | 'comment'
  | 'undo' | 'redo' | 'check' | 'close' | 'clear';

function EaDocIcon({ name }: { name: EaDocGlyph }) {
  const shapes: Record<EaDocGlyph, ReactNode> = {
    bold: <><path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z"/></>,
    italic: <><path d="M19 4H10M14 20H5M15 4 9 20"/></>,
    underline: <><path d="M6 4v6a6 6 0 0 0 12 0V4M4 21h16"/></>,
    strike: <><path d="M4 12h16M16.5 7C14 4 7 5 7 8m1 8c2 4 9 3 10 0"/></>,
    bullets: <><path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></>,
    numbers: <><path d="M10 6h11M10 12h11M10 18h11M3 4h2v5M3 13c0-2 3-2 3 0s-3 2-3 4h4M3 20h4"/></>,
    tasks: <><rect x="2.5" y="3.5" width="5" height="5" rx="1"/><path d="m3.5 6 1.5 1 2-3M11 6h11M3 14h5M11 14h11M3 21h5M11 21h11"/></>,
    indent: <><path d="M10 6h11M10 12h11M10 18h11m-18-9 4 3-4 3"/></>,
    outdent: <><path d="M10 6h11M10 12h11M10 18h11m-17-9-4 3 4 3"/></>,
    quote: <><path d="M11 5H5v7h5c0 4-2 6-5 7M21 5h-6v7h5c0 4-2 6-5 7"/></>,
    link: <><path d="M10 13a5 5 0 0 0 7 .1l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7M14 11a5 5 0 0 0-7-.1l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m3 17 5.5-5 4.5 4 3-3 5 4"/></>,
    comment: <><path d="M4 4h16v12H9l-5 4zM12 7v6M9 10h6"/></>,
    undo: <><path d="M9 14 4 9l5-5M4 9h9a7 7 0 0 1 7 7v2"/></>,
    redo: <><path d="m15 14 5-5-5-5M20 9h-9a7 7 0 0 0-7 7v2"/></>,
    check: <><path d="m5 12 4 4L19 6"/></>,
    close: <><path d="M5 5l14 14M19 5 5 19"/></>,
    clear: <><path d="M4 6h16M12 6v11M9 17h6M6 21 20 7"/></>,
  };
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {shapes[name]}
    </svg>
  );
}

type EaDocToolProps = { label: string; icon: EaDocGlyph; onClick: () => void; active?: boolean; disabled?: boolean; shortcut?: string };
function EaDocTool({ label, icon, onClick, active = false, disabled = false, shortcut }: EaDocToolProps) {
  return (
    <button type="button" aria-label={label} aria-pressed={active} disabled={disabled}
      title={shortcut ? `${label} — ${shortcut}` : label}
      className={`ea-docs-tool${active ? ' is-active' : ''}`}
      onMouseDown={(event) => event.preventDefault()} onClick={onClick}>
      <EaDocIcon name={icon} />
    </button>
  );
}

const EA_FONTS = [
  ['inherit', 'پیش‌فرض'], ['Arial', 'Arial'], ['Tahoma', 'Tahoma'],
  ['Verdana', 'Verdana'], ['Georgia', 'Georgia'],
  ['Times New Roman', 'Times New Roman'], ['Courier New', 'Courier New'],
] as const;
const EA_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72];
const EA_LINE_HEIGHTS = [['1', 'تک‌خط'], ['1.15', '۱٫۱۵'], ['1.5', '۱٫۵'], ['2', 'دوخط'], ['2.5', '۲٫۵'], ['3', 'سه‌خط']] as const;
const EA_ALIGNMENTS = [['right', 'راست‌چین'], ['center', 'وسط‌چین'], ['left', 'چپ‌چین'], ['justify', 'دوطرفه']] as const;

const portableImageUrl = (src: string): string => {
  try {
    const absolute = new URL(src, window.location.origin);
    if (absolute.origin === window.location.origin) return absolute.pathname + absolute.search;
  } catch { /* Input validation will reject malformed URLs. */ }
  return src;
};

const safeImage = (src: string): boolean => {
  if (src.length > 2000 || /[\s"'<>]/.test(src)) return false;
  if (/^https?:\/\/[^\s"'<>]+$/i.test(src)) return true;
  return /^\/(?!\/)[a-z0-9._~!$&()*+,;=:@%/?#-]+$/i.test(src);
};

function RichTextArea({ initialValue, onChange, media, onUpload }: {
  initialValue: string;
  onChange: (html: string) => void;
  media?: MediaItem[];
  onUpload?: (file: File, alt: string) => Promise<void>;
}) {
  const [, updateToolbar] = useState(0);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkHref, setLinkHref] = useState('');
  const [linkError, setLinkError] = useState('');
  const [imageOpen, setImageOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageError, setImageError] = useState('');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        horizontalRule: false, codeBlock: false, code: false,
        link: { openOnClick: false, autolink: false, linkOnPaste: false },
      }),
      TextLayout,
      TextStyleKit.configure({ lineHeight: { types: ['heading', 'paragraph'] } }),
      Image.configure({ inline: false, allowBase64: false, HTMLAttributes: { loading: 'lazy', decoding: 'async' } }),
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: prepareRichTextInput(initialValue),
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    editorProps: { attributes: {
      class: 'ea-document-editor__paper', dir: 'rtl', lang: 'fa',
      'aria-label': 'محتوای متنی صفحه',
    } },
    onUpdate: ({ editor: next }) => onChange(next.getHTML()),
    onTransaction: () => updateToolbar((value) => value + 1),
  });

  if (!editor) return <div className="ea-document-editor__loading">در حال آماده‌سازی ویرایشگر…</div>;

  const blockType = editor.isActive('heading') ? 'heading' : 'paragraph';
  const block = editor.getAttributes(blockType);
  const style = editor.getAttributes('textStyle');
  const paragraphStyle = editor.isActive('heading', { level: 2 }) ? 'h2'
    : editor.isActive('heading', { level: 3 }) ? 'h3'
      : editor.isActive('heading', { level: 4 }) ? 'h4' : 'paragraph';
  const fontValue = String(style.fontFamily || 'inherit');
  const rawSize = parseInt(String(style.fontSize || '11pt'), 10);
  const fontSize = Math.max(8, Math.min(72, Number.isFinite(rawSize) ? rawSize : 11));
  const activeColor = /^#[0-9a-f]{6}$/i.test(String(style.color ?? '')) ? String(style.color) : '#243147';
  const activeHighlight = /^#[0-9a-f]{6}$/i.test(String(style.backgroundColor ?? ''))
    ? String(style.backgroundColor) : '#fff2a8';
  const listItem = editor.isActive('taskList') ? 'taskItem' : 'listItem';
  const inList = editor.isActive('bulletList') || editor.isActive('orderedList') || editor.isActive('taskList');
  const fontPt = (pt: number) => editor.chain().focus().setFontSize(`${Math.max(8, Math.min(72, pt))}pt`).run();
  const blockAttribute = (attribute: string, value: unknown) => {
    editor.chain().focus().updateAttributes(blockType, { [attribute]: value }).run();
  };
  const updateIndent = (direction: 1 | -1) => {
    if (inList) {
      if (direction === 1) editor.chain().focus().sinkListItem(listItem).run();
      else editor.chain().focus().liftListItem(listItem).run();
      return;
    }
    const current = Number(block.eaIndent ?? 0);
    blockAttribute('eaIndent', Math.max(0, Math.min(192, current + direction * 24)));
  };
  const openLinkEditor = () => {
    setImageOpen(false);
    setLinkHref(String(editor.getAttributes('link').href ?? ''));
    setLinkError('');
    setLinkOpen(true);
  };
  const applyLink = () => {
    const href = linkHref.trim();
    if (!safeLink(href)) {
      setLinkError('آدرس باید لینک امن سایت، https، ایمیل یا تلفن باشد.');
      return;
    }
    if (editor.state.selection.empty && !editor.isActive('link')) {
      editor.chain().focus().insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    }
    setLinkOpen(false);
  };
  const insertImage = () => {
    const src = portableImageUrl(imageSrc.trim());
    if (!safeImage(src)) {
      setImageError('فقط آدرس HTTPS/HTTP یا مسیر داخلی سایت مجاز است.');
      return;
    }
    editor.chain().focus().insertContent({ type: 'image', attrs: { src, alt: imageAlt.slice(0, 300) } }).run();
    setImageOpen(false);
    setImageSrc('');
    setImageAlt('');
  };
  const chooseTextType = (value: string) => {
    if (value === 'paragraph') editor.chain().focus().setParagraph().run();
    if (value === 'h2') editor.chain().focus().setHeading({ level: 2 }).run();
    if (value === 'h3') editor.chain().focus().setHeading({ level: 3 }).run();
    if (value === 'h4') editor.chain().focus().setHeading({ level: 4 }).run();
  };
  const clearFormatting = () => {
    editor.chain().focus().unsetAllMarks().clearNodes().run();
    editor.chain().focus().updateAttributes('paragraph', { textAlign: null, dir: 'auto', lineHeight: null, eaIndent: 0 }).run();
  };

  return (
    <div className="ea-document-editor ea-document-editor--docs" onKeyDown={(event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); openLinkEditor();
      }
      if (event.key === 'Escape') { setLinkOpen(false); setImageOpen(false); }
    }}>
      <div className="ea-docs-toolbar" role="toolbar" aria-label="ابزارهای ویرایش متن">
        <div className="ea-docs-toolbar__row">
          <div className="ea-docs-select-wrap ea-docs-select-wrap--style">
            <select aria-label="نوع متن" title="نوع متن" value={paragraphStyle}
              onChange={(event) => chooseTextType(event.target.value)}>
              <option value="paragraph">متن معمولی</option>
              <option value="h2">عنوان ۲</option>
              <option value="h3">عنوان ۳</option>
              <option value="h4">عنوان ۴</option>
            </select>
          </div>
          <span className="ea-docs-divider" aria-hidden="true" />
          <div className="ea-docs-select-wrap ea-docs-select-wrap--font">
            <select aria-label="نوع فونت" title="نوع فونت" value={fontValue}
              onChange={(event) => {
                if (event.target.value === 'inherit') editor.chain().focus().unsetFontFamily().run();
                else editor.chain().focus().setFontFamily(event.target.value).run();
              }}>
              {EA_FONTS.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          </div>
          <span className="ea-docs-divider" aria-hidden="true" />
          <div className="ea-docs-size" role="group" aria-label="اندازه متن">
            <button type="button" aria-label="کاهش اندازه فونت" title="کاهش اندازه فونت"
              onMouseDown={(event) => event.preventDefault()} onClick={() => fontPt(fontSize - 1)}>−</button>
            <select aria-label="اندازه فونت" title="اندازه فونت" value={EA_SIZES.includes(fontSize) ? String(fontSize) : 'custom'}
              onChange={(event) => fontPt(Number(event.target.value))}>
              {!EA_SIZES.includes(fontSize) && <option value="custom">{fontSize}</option>}
              {EA_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
            <button type="button" aria-label="افزایش اندازه فونت" title="افزایش اندازه فونت"
              onMouseDown={(event) => event.preventDefault()} onClick={() => fontPt(fontSize + 1)}>+</button>
          </div>
          <span className="ea-docs-divider" aria-hidden="true" />
          <div className="ea-docs-group" role="group" aria-label="قالب‌بندی حروف">
            <EaDocTool label="پررنگ" icon="bold" shortcut="Ctrl+B" active={editor.isActive('bold')}
              onClick={() => { editor.chain().focus().toggleBold().run(); }} />
            <EaDocTool label="مورب" icon="italic" shortcut="Ctrl+I" active={editor.isActive('italic')}
              onClick={() => { editor.chain().focus().toggleItalic().run(); }} />
            <EaDocTool label="زیرخط" icon="underline" shortcut="Ctrl+U" active={editor.isActive('underline')}
              onClick={() => { editor.chain().focus().toggleUnderline().run(); }} />
            <EaDocTool label="خط‌خورده" icon="strike" active={editor.isActive('strike')}
              onClick={() => { editor.chain().focus().toggleStrike().run(); }} />
          </div>
          <span className="ea-docs-divider" aria-hidden="true" />
          <div className="ea-docs-colors" role="group" aria-label="رنگ متن و پس‌زمینه">
            <label className="ea-docs-color" title="رنگ متن">
              <span aria-hidden="true" className="ea-docs-color__letter">A</span>
              <input type="color" aria-label="رنگ متن" value={activeColor}
                onChange={(event) => editor.chain().focus().setColor(event.target.value).run()} />
            </label>
            <label className="ea-docs-color ea-docs-color--highlight" title="رنگ هایلایت">
              <span aria-hidden="true">▰</span>
              <input type="color" aria-label="رنگ هایلایت" value={activeHighlight}
                onChange={(event) => editor.chain().focus().setBackgroundColor(event.target.value).run()} />
            </label>
          </div>
          <span className="ea-docs-divider" aria-hidden="true" />
          <div className="ea-docs-group" role="group" aria-label="لینک و تصویر">
            <EaDocTool icon="link" label="لینک" shortcut="Ctrl+K" active={linkOpen || editor.isActive('link')} onClick={openLinkEditor} />
            <EaDocTool icon="image" label="افزودن تصویر با نشانی URL" active={imageOpen}
              onClick={() => { setLinkOpen(false); setImageError(''); setImageOpen(true); }} />
            <EaDocTool icon="comment" label="نظر: نیازمند سامانه ذخیره و مدیریت نظرات" disabled
              onClick={() => { /* Comments need private annotation storage. */ }} />
          </div>
        </div>
        <div className="ea-docs-toolbar__row ea-docs-toolbar__row--secondary">
          <div className="ea-docs-select-wrap ea-docs-select-wrap--align">
            <select aria-label="تراز متن" title="تراز متن" value={String(block.textAlign || 'right')}
              onChange={(event) => blockAttribute('textAlign', event.target.value)}>
              {EA_ALIGNMENTS.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          </div>
          <div className="ea-docs-select-wrap ea-docs-select-wrap--spacing">
            <select aria-label="فاصله خطوط" title="فاصله خطوط" value={String(block.lineHeight || '2')}
              onChange={(event) => editor.chain().focus().setLineHeight(event.target.value).run()}>
              {EA_LINE_HEIGHTS.map(([value, name]) => <option key={value} value={value}>فاصله {name}</option>)}
            </select>
          </div>
          <span className="ea-docs-divider" aria-hidden="true" />
          <div className="ea-docs-group" role="group" aria-label="فهرست‌ها">
            <EaDocTool icon="tasks" label="چک‌لیست" active={editor.isActive('taskList')}
              onClick={() => { editor.chain().focus().toggleTaskList().run(); }} />
            <EaDocTool icon="bullets" label="فهرست بولت‌دار" active={editor.isActive('bulletList')}
              onClick={() => { editor.chain().focus().toggleBulletList().run(); }} />
            <EaDocTool icon="numbers" label="فهرست شماره‌دار" active={editor.isActive('orderedList')}
              onClick={() => { editor.chain().focus().toggleOrderedList().run(); }} />
            <EaDocTool icon="outdent" label="کاهش تورفتگی" disabled={inList && !editor.can().liftListItem(listItem)} onClick={() => updateIndent(-1)} />
            <EaDocTool icon="indent" label="افزایش تورفتگی" disabled={inList && !editor.can().sinkListItem(listItem)} onClick={() => updateIndent(1)} />
            <EaDocTool icon="clear" label="پاک‌کردن قالب‌بندی" onClick={clearFormatting} />
          </div>
          <span className="ea-docs-divider" aria-hidden="true" />
          <div className="ea-docs-direction" role="group" aria-label="جهت نوشتار">
            {(['rtl', 'ltr', 'auto'] as const).map((direction) => (
              <button type="button" key={direction} onMouseDown={(event) => event.preventDefault()}
                className={String(block.dir ?? 'auto') === direction ? 'is-active' : ''}
                aria-pressed={String(block.dir ?? 'auto') === direction} title={`جهت نوشتار ${direction}`}
                onClick={() => blockAttribute('dir', direction)}>{direction === 'auto' ? 'خودکار' : direction.toUpperCase()}</button>
            ))}
          </div>
          <div className="ea-docs-toolbar__spacer" />
          <div className="ea-docs-group" role="group" aria-label="عملیات">
            <EaDocTool icon="quote" label="نقل‌قول" active={editor.isActive('blockquote')}
              onClick={() => { editor.chain().focus().toggleBlockquote().run(); }} />
            <EaDocTool icon="undo" label="واگرد" shortcut="Ctrl+Z" disabled={!editor.can().undo()}
              onClick={() => { editor.chain().focus().undo().run(); }} />
            <EaDocTool icon="redo" label="بازانجام" shortcut="Ctrl+Shift+Z" disabled={!editor.can().redo()}
              onClick={() => { editor.chain().focus().redo().run(); }} />
          </div>
        </div>
      </div>

      {linkOpen && <div className="ea-docs-panel" role="group" aria-label="ویرایش لینک">
        <label htmlFor="ea-docs-link">نشانی لینک</label>
        <input id="ea-docs-link" dir="ltr" autoFocus value={linkHref} placeholder="https://example.com"
          onChange={(event) => { setLinkHref(event.target.value); setLinkError(''); }}
          onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); applyLink(); } }} />
        <button type="button" onClick={applyLink}>ثبت لینک</button>
        {editor.isActive('link') && <button type="button" onClick={() => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); setLinkOpen(false); }}>حذف لینک</button>}
        <button type="button" onClick={() => setLinkOpen(false)}>بستن</button>
        {linkError && <p className="ea-docs-error" role="alert">{linkError}</p>}
      </div>}
      {imageOpen && <div className="ea-docs-panel" role="group" aria-label="درج تصویر">
        <label htmlFor="ea-docs-image">آدرس تصویر</label>
        <input id="ea-docs-image" dir="ltr" autoFocus value={imageSrc}
          placeholder="https://example.com/image.png یا /upload_site/..."
          onChange={(event) => { setImageSrc(event.target.value); setImageError(''); }} />
        <input aria-label="متن جایگزین تصویر" value={imageAlt} maxLength={300}
          placeholder="توضیح تصویر (alt)" onChange={(event) => setImageAlt(event.target.value)} />
        <button type="button" onClick={insertImage}>درج با لینک</button>
        <button type="button" onClick={() => setGalleryOpen(true)}>انتخاب از رسانه‌های سایت</button>
        <button type="button" onClick={() => setImageOpen(false)}>بستن</button>
        {imageError && <p className="ea-docs-error" role="alert">{imageError}</p>}
      </div>}

      <MediaPicker
        open={galleryOpen}
        onOpenChange={setGalleryOpen}
        items={media ?? []}
        busy={galleryBusy}
        onUpload={onUpload ? async (file, alt) => {
          setGalleryBusy(true);
          try { await onUpload(file, alt); }
          finally { setGalleryBusy(false); }
        } : undefined}
        onSelect={(item) => {
          const src = portableImageUrl(item.url);
          if (!safeImage(src)) {
            setImageError('آدرس رسانه انتخاب‌شده قابل درج در متن نیست.');
            setGalleryOpen(false);
            return;
          }
          editor.chain().focus().insertContent({ type: 'image', attrs: {
            src, alt: item.alt_text || item.original_name || '',
          } }).run();
          setGalleryOpen(false);
          setImageOpen(false);
        }}
      />
      <div className="ea-document-editor__work-area ea-docs-work-area">
        <div className="ea-document-editor__work-head">
          <span className="ea-document-editor__work-label"><span className="ea-document-editor__work-indicator" /> محتوای صفحه</span>
          <span className="ea-document-editor__work-help">متن را انتخاب کنید و ابزار دلخواه را اعمال کنید.</span>
        </div>
        <EditorContent editor={editor} className="ea-document-editor__content" />
      </div>
    </div>
  );
}

export function TextEditorModal({ open, onOpenChange, title, value, kind, maxLength, onSave, media, onUpload }: Props) {
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);
  const overLimit = Array.from(draft).length > maxLength;
  const save = (): void => {
    if (overLimit) return;
    onSave(draft);
    onOpenChange(false);
  };
  return (
    <Modal open={open} onOpenChange={onOpenChange} wide title={`ویرایش ${title}`}
      description={kind === 'richtext'
        ? 'متن با قالب‌بندی محدود و سازگار با نمایش ایمن سایت ذخیره می‌شود.'
        : 'این فیلد در ساختار فعلی سایت متن ساده است؛ قالب‌بندی HTML در آن ذخیره نمی‌شود.'}
      footer={<>
        <button type="button" className="ea-document-editor__cancel" onClick={() => onOpenChange(false)}>انصراف</button>
        <button type="button" className="ea-document-editor__save" disabled={overLimit} onClick={save}>ثبت متن در کامپوننت</button>
      </>}
    >
      <section dir="rtl" className="ea-document-editor__shell" aria-label={`نوشتن ${title}`}>
        {kind === 'richtext' ? (
          <RichTextArea key={title} initialValue={value} onChange={setDraft} media={media} onUpload={onUpload} />
        ) : (
          <div className="ea-document-editor__plain">
            <label htmlFor="ea-document-editor-plain" className="ea-document-editor__mode">متن ساده (بدون HTML)</label>
            <textarea id="ea-document-editor-plain" rows={14} dir="rtl" spellCheck
              className="ea-document-editor__plain-input" value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={`متن ${title} را اینجا بنویسید…`} />
          </div>
        )}
        <div className="ea-document-editor__status" aria-live="polite">
          <span>{Array.from(draft.replace(/<[^>]*>/g, ' ')).length.toLocaleString('fa-IR')} نویسهٔ نمایشی</span>
          <span className={overLimit ? 'ea-document-editor__overflow' : ''}>
            {Array.from(draft).length.toLocaleString('fa-IR')} از {maxLength.toLocaleString('fa-IR')} نویسهٔ مجاز
          </span>
        </div>
        {overLimit && <p className="ea-document-editor__overflow" role="alert">متن از سقف مجاز فیلد بیشتر است؛ کوتاه‌ترش کنید.</p>}
        <p className="ea-document-editor__hint">تا زمانی که «ثبت متن در کامپوننت» را نزنید، تغییرات این پنجره وارد صفحه نمی‌شوند. پس از آن نیز ذخیرهٔ پیش‌نویس صفحه لازم است.</p>
      </section>
    </Modal>
  );
}
