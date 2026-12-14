import { useId, useRef, useState } from 'react';
import type { MediaItem, PropSchema } from '../types';
import { MediaPicker } from './MediaPicker';
import { fieldLabel } from '../i18n';
import { TextEditorModal } from './TextEditorModal';

interface FieldProps {
  schema: PropSchema;
  value: unknown;
  path: string;
  onChange: (value: unknown) => void;
  media?: MediaItem[];
  onUpload?: (file: File, alt: string) => Promise<void>;
}

// EA_HERO_IMAGE_CONTROLS_V1: human-readable names for no-code page editing.
const heroImageControlLabels: Record<string, string> = {
  imageSize: 'اندازه تصویر',
  imageAspect: 'نسبت ابعاد تصویر',
  imageFit: 'نحوه نمایش تصویر',
};
const heroImageControlOptions: Record<string, Record<string, string>> = {
  imageSize: {
    default: 'پیش‌فرض همین طرح', compact: 'کوچک', balanced: 'متعادل',
    large: 'بزرگ', dominant: 'خیلی بزرگ', full: 'تمام‌عرض زیر متن',
  },
  imageAspect: {
    default: 'پیش‌فرض همین طرح', landscape: 'افقی (۴:۳)', wide: 'عریض (۱۶:۹)',
    square: 'مربع (۱:۱)', portrait: 'عمودی (۳:۴)',
  },
  imageFit: {
    cover: 'پرکردن کادر (با برش لبه‌ها)',
    contain: 'نمایش کامل تصویر (بدون برش)',
  },
};
const heroImageControlHelp: Record<string, string> = {
  imageSize: 'اندازه تصویر را در همین کامپوننت تغییر می‌دهد. برای تصویر خیلی بزرگ، عرض بلوک در چیدمان صفحه نیز باید کافی باشد.',
  imageAspect: 'شکل کادر تصویر؛ مناسب برای عکس افقی، مربعی یا عمودی.',
  imageFit: 'اگر بخش‌هایی از تصویر بریده می‌شود، «نمایش کامل تصویر» را انتخاب کنید.',
};

// EA_LANDING_MEDIA_LAYOUT_V1: plain Persian control names for nontechnical editors.
const landingVisualControlLabels: Record<string, string> = {
  landingImageSize: 'اندازه تصویر (صفحه فرود)',
  landingImageAspect: 'شکل و نسبت تصویر',
  landingImageFit: 'جاگیری تصویر در کادر',
  landingTitleSize: 'اندازه تیتر صفحه فرود',
};
const landingVisualControlOptions: Record<string, Record<string, string>> = {
  landingImageSize: {
    default: 'پیش‌فرض طرح', small: 'کوچک (۳۰٪ عرض)', medium: 'متوسط (۴۲٪ عرض)',
    large: 'بزرگ (۵۰٪ عرض)', 'extra-large': 'خیلی بزرگ (۵۸٪ عرض)',
    full: 'تمام‌عرض زیر متن',
  },
  landingImageAspect: {
    default: 'پیش‌فرض طرح (۴:۳)', landscape: 'افقی (۴:۳)',
    wide: 'عریض (۱۶:۹)', square: 'مربع (۱:۱)', portrait: 'عمودی (۳:۴)',
  },
  landingImageFit: {
    cover: 'پرکردن کادر (با برش کناره‌ها)',
    contain: 'نمایش کامل تصویر (بدون برش)',
  },
  landingTitleSize: {
    default: 'پیش‌فرض طرح', comfortable: 'متعادل و خواناتر', compact: 'کوچک‌تر',
  },
};
const landingVisualControlHelp: Record<string, string> = {
  landingImageSize: 'اندازه عکس را فقط در «بخش آغازین صفحه فرود» تغییر می‌دهد. برای عکس بزرگِ سراسری گزینه «تمام‌عرض زیر متن» را بزنید.',
  landingImageAspect: 'کادر عکس را متناسب با شکل آن انتخاب کنید؛ عکس واقعی باید از کتابخانه رسانه انتخاب شده باشد.',
  landingImageFit: 'اگر قسمتی از عکس بریده می‌شود، «نمایش کامل تصویر» را انتخاب کنید.',
  landingTitleSize: 'اگر عنوان انگلیسی در کادر کوچک بد می‌شکند، این گزینه را روی «متعادل و خواناتر» بگذارید.',
};


// EA_COMPONENT_PARAMETER_UPGRADE_V1
const parameterLabels: Record<string, string> = {
  "mediaTextImageSize": "اندازه تصویر نسبت به متن",
  "mediaTextImageAspect": "نسبت ابعاد تصویر",
  "mediaTextImageFit": "نحوه نمایش تصویر",
  "sliderAutoplay": "پخش خودکار",
  "sliderInterval": "فاصله تغییر اسلاید (ثانیه)",
  "sliderArrows": "فلش‌های پیمایش",
  "sliderDots": "نشانگر اسلایدها",
  "galleryColumns": "حداکثر تعداد ستون‌ها (فقط طرح Grid)",
  "galleryImageAspect": "نسبت ابعاد عکس‌های گالری",
  "galleryImageFit": "نحوه نمایش عکس‌های گالری",
  "cardColumns": "حداکثر تعداد ستون‌های کارت‌ها",
  "cardGap": "فاصله بین کارت‌ها",
  "cardDensity": "فضای داخلی کارت‌ها",
  "typeHeadingSize": "اندازه عنوان اصلی",
  "typeHeadingWeight": "ضخامت عنوان اصلی",
  "typeBodySize": "اندازه متن توضیحات",
  "typeLineHeight": "فاصله خطوط متن",
  "typeReadingWidth": "حداکثر عرض متن",
  "buttonSize": "اندازه دکمه‌ها",
  "buttonShape": "شکل گوشه دکمه‌ها",
  "buttonWidth": "عرض دکمه‌ها",
  "buttonAlign": "تراز دکمه‌ها",
  "buttonPrimaryStyle": "ظاهر دکمه اصلی",
  "buttonSecondaryStyle": "ظاهر دکمه ثانویه",
  "surfacePreset": "رنگ و پس‌زمینه کامپوننت",
  "surfaceText": "کنتراست متن توضیحات",
  "overlayStrength": "تیرگی روی تصویر پس‌زمینه",
  "backgroundImage": "تصویر پس‌زمینه مستقل (Overlay)",
  "panelBorder": "حاشیه قاب کامپوننت",
  "panelRadius": "گردی گوشه‌های قاب",
  "panelShadow": "سایه قاب کامپوننت",
  "panelPadding": "فاصله داخلی قاب",
  "panelMargin": "فاصله خارجی عمودی قاب",
  "cardHover": "افکت کارت هنگام عبور ماوس",
  "buttonHover": "افکت دکمه هنگام عبور ماوس",
  "imageHover": "افکت تصویر هنگام عبور ماوس"
};
const parameterOptions: Record<string, string> = {
  "balanced": "متعادل (۵۰٪)",
  "compact": "کوچک (۳۵٪)",
  "large": "بزرگ (۶۵٪)",
  "full": "تمام‌عرض",
  "landscape": "افقی (۴:۳)",
  "wide": "عریض (۱۶:۹)",
  "square": "مربع (۱:۱)",
  "portrait": "عمودی (۳:۴)",
  "cover": "پر کردن کادر (با برش)",
  "contain": "نمایش کامل (بدون برش)",
  "auto": "خودکار",
  "2": "۲ ستون",
  "3": "۳ ستون",
  "4": "۴ ستون",
  "1": "۱ ستون",
  "default": "پیش‌فرض (طرح فعلی)",
  "tight": "کم",
  "regular": "استاندارد سیستم طراحی",
  "airy": "زیاد",
  "dense": "فشرده",
  "spacious": "جادار",
  "type-small": "کوچک",
  "type-medium": "متوسط",
  "type-large": "بزرگ",
  "type-normal": "معمولی (۴۰۰)",
  "type-semibold": "نیمه‌ضخیم (۶۰۰)",
  "type-bold": "ضخیم (۷۰۰)",
  "type-tight": "کم (۱٫۵)",
  "type-comfortable": "راحت (۱٫۸)",
  "type-relaxed": "زیاد (۲٫۱)",
  "type-narrow": "باریک",
  "type-standard": "استاندارد سیستم طراحی",
  "type-wide": "تمام عرض موجود",
  "btn-small": "کوچک",
  "btn-medium": "متوسط",
  "btn-large": "بزرگ",
  "btn-square": "گوشه صاف",
  "btn-rounded": "گرد مطابق سیستم طراحی",
  "btn-pill": "قرصی",
  "btn-full": "تمام‌عرض",
  "btn-start": "ابتدای سطر",
  "btn-center": "وسط",
  "btn-end": "انتهای سطر",
  "btn-solid": "توپر",
  "btn-outline": "خطی",
  "surface-light": "روشن",
  "surface-soft": "ملایم از رنگ برند",
  "surface-gradient": "گرادیان ملایم",
  "surface-dark": "تیره",
  "surface-strong": "کنتراست بیشتر",
  "overlay-60": "۶۰٪",
  "overlay-75": "۷۵٪",
  "overlay-90": "۹۰٪",
  "panel-border-none": "بدون حاشیه",
  "panel-border-line": "خط ظریف",
  "panel-border-accent": "خط رنگ برند",
  "panel-radius-none": "صاف",
  "panel-radius-small": "گردی کم",
  "panel-radius-medium": "گردی متوسط",
  "panel-radius-large": "گردی زیاد",
  "panel-shadow-none": "بدون سایه",
  "panel-shadow-soft": "سایه ملایم",
  "panel-shadow-strong": "سایه برجسته",
  "panel-pad-none": "بدون فاصله",
  "panel-pad-small": "کم",
  "panel-pad-medium": "متوسط",
  "panel-pad-large": "زیاد",
  "panel-margin-none": "بدون فاصله",
  "panel-margin-small": "کم",
  "panel-margin-medium": "متوسط",
  "panel-margin-large": "زیاد",
  "hover-none": "بدون افکت حرکتی",
  "hover-lift": "حرکت ملایم به بالا",
  "hover-shadow": "سایه برجسته",
  "hover-outline": "حاشیه رنگ برند",
  "hover-brightness": "تیرگی ملایم",
  "hover-zoom": "بزرگ‌نمایی ملایم"
};
const parameterHelp: Record<string, string> = {
  "mediaTextImageSize": "در فضای باریک، تصویر و متن زیر هم قرار می‌گیرند. ترتیب از واریانت انتخابی پیروی می‌کند.",
  "galleryColumns": "در عرض کم تعداد ستون‌ها خودکار کاهش می‌یابد. این تنظیم در طرح Strip اثری ندارد.",
  "cardColumns": "فقط در واریانت‌های کارتی/Grid/Tiers (و Compact در Feature Grid). در عرض کم، تعداد ستون‌ها خودکار کاهش می‌یابد.",
  "cardGap": "فقط در طرح کارتی؛ فاصله از مقدار سیستم طراحی محاسبه می‌شود.",
  "cardDensity": "فقط در طرح کارتی؛ فضای داخلی محتوای کارت را تغییر می‌دهد، نه اندازه یا تعداد تصاویر.",
  "typeHeadingSize": "اندازه عنوان اصلی را متناسب با فضای موجود تغییر می‌دهد؛ سطح معنایی H1 تا H6 ثابت می‌ماند.",
  "typeHeadingWeight": "وزن واقعی به فونت‌های نصب‌شده بستگی دارد.",
  "typeBodySize": "فقط متن توضیحات یا محتوای اصلی؛ اندازه‌های صریح داخل ویرایشگر متن حفظ می‌شوند.",
  "typeLineHeight": "فاصله خطوط متن توضیحات؛ عنوان و دکمه‌ها تغییر نمی‌کنند.",
  "typeReadingWidth": "حداکثر عرض متن، نه عرض کل کامپوننت. در Rich Text دو ستونه عمداً غیرفعال است.",
  "buttonSize": "فقط دکمه‌های لینک‌دار این کامپوننت؛ حداقل ارتفاع ۴۴ پیکسل در حالت کوچک.",
  "buttonShape": "گرد مطابق سیستم طراحی از شعاع متوسط سیستم مرکزی پیروی می‌کند.",
  "buttonWidth": "تمام‌عرض هر دکمه را در عرض گروه خود نمایش می‌دهد؛ در این حالت تراز افقی اثر ندارد.",
  "buttonAlign": "تراز نسبت به گروه دکمه و جهت زبان. در CTA، تراز صریح گروه را به سطر مستقل منتقل می‌کند.",
  "buttonPrimaryStyle": "فقط ظاهر لینک اصلی، نه آدرس یا عملکرد آن؛ دکمه ارسال فرم تغییر نمی‌کند.",
  "buttonSecondaryStyle": "فقط در صورت وجود لینک ثانویه. در Landing فرم انتظار بدون گروه لینک، این تنظیم اثری ندارد.",
  "surfacePreset": "پیش‌فرض ظاهر قبلی را حفظ می‌کند. ترکیب‌های آماده رنگ متن و لینک‌ها را هم هماهنگ می‌کنند؛ گرادیان و رنگ ملایم از رنگ‌های مرکزی استفاده می‌کنند.",
  "surfaceText": "فقط همراه پس‌زمینه انتخابی غیرپیش‌فرض؛ توضیحات را هم‌رنگ متن اصلی می‌کند.",
  "overlayStrength": "فقط در واریانت Overlay از Cinematic Hero؛ درصد بیشتر یعنی تصویر تیره‌تر و متن خواناتر.",
  "backgroundImage": "فقط در واریانت Overlay. اگر انتخاب نشود، تصویر اصلی کامپوننت استفاده می‌شود.",
  "panelBorder": "فقط حاشیه بیرونی قاب؛ رنگ خط از سیستم طراحی گرفته می‌شود.",
  "panelRadius": "گردی قاب از سیستم طراحی مرکزی؛ گردی دکمه و تصویر مستقل است.",
  "panelShadow": "سایه مستقل قاب، بدون تغییر سایه کارت‌های داخلی.",
  "panelPadding": "فاصله بین محتوا و لبه قاب؛ از فاصله مرکزی کارت و عرض صفحه محاسبه می‌شود.",
  "panelMargin": "فاصله عمودی بیرون قاب، جدا از فاصله بین سکشن‌ها. مقدار از فاصله مرکزی محاسبه می‌شود."
};

// EA_COMPONENT_PARAMETER_UPGRADE_V8: UI-only applicability; never prune saved props.
const cardVariants: Record<string, readonly string[]> = {
  'feature-grid': ['cards', 'compact'], 'course-list': ['grid'],
  services: ['cards'], team: ['grid'], resources: ['cards'], pricing: ['tiers'],
};
const nonCardVariants: Record<string, readonly string[]> = {
  'course-list': ['list'], services: ['numbered', 'list'], team: ['list', 'spotlight', 'editorial'],
  resources: ['list', 'rows'], pricing: ['comparison', 'spotlight'],
};
const cardControls = ['cardColumns', 'cardGap', 'cardDensity', 'cardHover'];
const linkButtonControls = ['buttonHover', 'buttonSize', 'buttonShape', 'buttonWidth', 'buttonAlign', 'buttonPrimaryStyle', 'buttonSecondaryStyle'];
const landingFormVariants = ['waitlist', 'split-form', 'form-first'];

// Unknown variants stay editable. Only known renderer restrictions are hidden.
export function isVariantFieldVisible(type: string, variant: string, key: string, props?: Readonly<Record<string, unknown>>): boolean {
  if (!variant) return true;
  if (Object.prototype.hasOwnProperty.call(cardVariants, type) && cardControls.includes(key)) {
    return cardVariants[type].includes(variant) || !(nonCardVariants[type] ?? []).includes(variant);
  }
  if (type === 'gallery') {
    if (key.startsWith('slider')) return variant === 'fullscreen-slider';
    if (key === 'galleryColumns' && variant !== 'grid') return false;
    if (variant === 'fullscreen-slider' && ['galleryImageAspect', 'imageHover'].includes(key)) return false;
  }
  if (type === 'rich-text' && key === 'typeReadingWidth' && variant === 'two-column') return false;
  if (type === 'hero-cinematic') {
    if (['backgroundImage', 'overlayStrength'].includes(key) && ['split', 'minimal'].includes(variant)) return false;
    if (['image', 'badge'].includes(key) && variant === 'minimal') return false;
  }
  if (type === 'landing') {
    if (['image', 'landingImageSize', 'landingImageAspect', 'landingImageFit'].includes(key) && [...landingFormVariants, 'minimal'].includes(variant)) return false;
    if (['landingImageSize', 'landingImageAspect'].includes(key) && variant === 'overlay') return false;
    if (linkButtonControls.includes(key) && variant === 'waitlist') return false;
  }
  if (props) {
    if (key === 'buttonAlign' && props.buttonWidth === 'btn-full') return false;
    if (key === 'surfaceText' && !['surface-light', 'surface-soft', 'surface-gradient', 'surface-dark'].includes(String(props.surfacePreset ?? 'default'))) return false;
  }
  return true;
}

export function isVisualParameter(key: string): boolean {
  return [parameterLabels, heroImageControlLabels, landingVisualControlLabels].some((labels) => Object.prototype.hasOwnProperty.call(labels, key));
}

export function visualParameterLabel(key: string): string {
  return parameterLabels[key] ?? heroImageControlLabels[key] ?? landingVisualControlLabels[key] ?? key;
}

export function visualParameterOption(key: string, option: string): string {
  return Object.prototype.hasOwnProperty.call(parameterLabels, key)
    ? (parameterOptions[option] ?? option)
    : (landingVisualControlOptions[key]?.[option] ?? heroImageControlOptions[key]?.[option] ?? option);
}

export function visualParameterHelp(key: string): string | undefined {
  return parameterHelp[key] ?? landingVisualControlHelp[key] ?? heroImageControlHelp[key];
}

export function readPresetObject(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as Record<string, unknown> : null;
  } catch { return null; }
}

export function updatePresetParameter(raw: string, key: string, value: string): string {
  const props = readPresetObject(raw);
  if (!props || !isVisualParameter(key)) return raw;
  return JSON.stringify({ ...props, [key]: value }, null, 2);
}
// END EA_COMPONENT_PARAMETER_UPGRADE_V8

// EA_COMPONENT_PARAMETER_UPGRADE_V9: grouping and search shared with future editors.
export const visualParameterGroups = [
  { id: 'media', label: 'تصویر و رسانه' },
  { id: 'cards', label: 'کارت‌ها و ستون‌بندی' },
  { id: 'typography', label: 'تایپوگرافی و خوانایی متن' },
  { id: 'buttons', label: 'دکمه‌ها' },
  { id: 'surface', label: 'رنگ و پس‌زمینه' },
  { id: 'frame', label: 'قاب، سایه و فاصله‌گذاری' },
  { id: 'other', label: 'سایر تنظیمات ظاهری' },
] as const;

export function visualParameterGroup(key: string): typeof visualParameterGroups[number]['id'] {
  if (key === 'galleryColumns' || key.startsWith('card')) return 'cards';
  if (key === 'landingTitleSize' || key.startsWith('type')) return 'typography';
  if (key.startsWith('button')) return 'buttons';
  if (key.startsWith('surface') || key === 'backgroundImage' || key === 'overlayStrength') return 'surface';
  if (key.startsWith('panel')) return 'frame';
  if (/^(image|landingImage|mediaTextImage|galleryImage)/.test(key)) return 'media';
  return 'other';
}

export function matchesParameterSearch(query: string, ...parts: string[]): boolean {
  const normalize = (value: string) => value.toLowerCase().replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200d]/g, ' ').replace(/\s+/g, ' ').trim();
  const text = normalize(parts.join(' '));
  return normalize(query).split(' ').every((token) => text.includes(token));
}

// Reset only the requested visual property. Never reconstruct the whole preset.
export function resetVisualParameter(raw: string, key: string, defaults: Readonly<Record<string, unknown>>): string {
  const props = readPresetObject(raw);
  if (!props || !isVisualParameter(key) || !Object.prototype.hasOwnProperty.call(defaults, key)) return raw;
  return JSON.stringify({ ...props, [key]: defaults[key] }, null, 2);
}
// END EA_COMPONENT_PARAMETER_UPGRADE_V9

const label = (path: string): string => {
  const leaf = path.split('.').pop() ?? path;
  if (parameterLabels[leaf]) return parameterLabels[leaf];
  if (landingVisualControlLabels[leaf]) return landingVisualControlLabels[leaf];
  if (heroImageControlLabels[leaf]) return heroImageControlLabels[leaf];
  return fieldLabel(leaf.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' '));
};

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';

// EA_INSPECTOR_LEFT_UI_REDESIGN_V1: visual media selector; technical ID stays available behind details.
function MediaField({ value, onChange, path, media, onUpload }: Omit<FieldProps, 'schema'>) {
  const record = (value ?? {}) as { id?: string; alt?: string };
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  // EA_VIDEO_OPTIONAL_POSTER_NULL_FIX_V1_20261206:
  // An optional media reference must be null when removed, never {id: ''}.
  // Keep the remove button for malformed objects left by older versions.
  const isVideoPoster = path.split('.').pop() === 'poster';
  const hasMediaObject = value !== null && typeof value === 'object' && !Array.isArray(value);
  const selected = media?.find((item) => item.id === record.id);
  const upload = onUpload
    ? async (file: File, alt: string): Promise<void> => {
        setBusy(true);
        try { await onUpload(file, alt); } finally { setBusy(false); }
      }
    : undefined;

  return (
    <div className="ea-field-media">
      <div className="ea-field-media-preview">
        {selected ? (
          <img src={selected.url} alt={record.alt || selected.alt_text || ''} className="ea-field-media-image" />
        ) : (
          <div className="ea-field-media-empty" aria-hidden="true">
            <span className="ea-field-media-placeholder-icon">▧</span>
            <span>{path.split('.').pop() === 'poster'
              ? 'پوستر جداگانه لازم نیست؛ از فریم ویدئو استفاده می‌شود'
              : 'هنوز تصویری انتخاب نشده است'}</span>
          </div>
        )}
      </div>
      <div className="ea-field-media-actions">
        <button type="button" aria-label={`انتخاب تصویر ${label(path)}`} onClick={() => setOpen(true)} className="ea-field-media-choose">
          {path.split('.').pop() === 'poster'
            ? (selected ? 'جایگزینی پوستر اختصاصی' : 'انتخاب پوستر اختصاصی (اختیاری)')
            : (selected ? 'جایگزینی تصویر' : 'انتخاب تصویر')}
        </button>
        {hasMediaObject && <button type="button" className="ea-field-media-remove"
          onClick={() => onChange(null)}>{isVideoPoster ? 'حذف پوستر اختصاصی' : 'حذف تصویر'}</button>}
      </div>
      {selected && <span className="ea-field-media-filename" title={selected.original_name}>{selected.original_name}</span>}
      {isVideoPoster && <p className="text-[12px] leading-5 text-emerald-800">
        تصویر پوستر اختیاری است. با انتخاب ویدئو، در صورت آماده‌بودن تصویر تولیدشده از خود ویدئو استفاده می‌شود.
      </p>}
      {Boolean(record.id) && <label className="ea-field-media-alt">متن جایگزین (برای دسترس‌پذیری)
        <input className={inputClass} value={record.alt ?? ''} maxLength={300}
          onChange={(event) => onChange({ ...record, alt: event.target.value })}
          aria-label={`${label(path)} alternative text`} />
      </label>}
      <details className="ea-field-media-advanced">
        <summary>تنظیمات فنی رسانه</summary>
        <label>شناسه رسانه
          <input className={inputClass} value={record.id ?? ''}
            placeholder="شناسه فایل رسانه" aria-label={`${label(path)} media id`}
            onChange={(event) => {
              const nextId = event.target.value.trim();
              onChange(nextId ? { ...record, id: nextId } : null);
            }} />
        </label>
      </details>
      <MediaPicker open={open} onOpenChange={setOpen} items={media ?? []}
        onUpload={upload} busy={busy}
        onSelect={(item) => onChange({ id: item.id, alt: item.alt_text || record.alt || '' })} />
    </div>
  );
}

function ObjectField({ schema, value, path, onChange, media, onUpload }: FieldProps & { schema: Extract<PropSchema, { type: 'object' }> }) {
  const record = (value ?? {}) as Record<string, unknown>;
  return (
    <fieldset className="rounded-lg border border-slate-200 p-3">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{label(path)}</legend>
      <div className="grid gap-3">
        {Object.entries(schema.fields).map(([key, child]) => (
          <Field
            key={key}
            schema={child}
            value={record[key]}
            path={`${path}.${key}`}
            media={media}
            onUpload={onUpload}
            onChange={(next) => onChange({ ...record, [key]: next })}
          />
        ))}
      </div>
    </fieldset>
  );
}

// EA_INSPECTOR_LEFT_UI_REDESIGN_V1: short, sortable list items with accessible move controls.
function ListField({ schema, value, path, onChange, media, onUpload }: FieldProps & { schema: Extract<PropSchema, { type: 'list' }> }) {
  const items = Array.isArray(value) ? value : [];
  const max = schema.max ?? 24;
  const min = schema.min ?? 0;
  const [openIndex, setOpenIndex] = useState<number | null>(items.length ? 0 : null);
  const [dragging, setDragging] = useState<number | null>(null);
  const identities = useRef<string[]>([]);
  const nextIdentity = useRef(0);
  while (identities.current.length < items.length) identities.current.push(`entry-${nextIdentity.current++}`);
  if (identities.current.length > items.length) identities.current.length = items.length;
  const missingRequiredItems = Math.max(0, min - items.length);

  const empty = (): Record<string, unknown> => Object.fromEntries(
    Object.entries(schema.item).map(([key, child]) => [
      key,
      child.type === 'list' ? [] : child.type === 'enum' ? child.values[0] : child.type === 'object' ? {} : '',
    ]),
  );
  const move = (from: number, to: number): void => {
    if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return;
    const updated = items.slice();
    const [entry] = updated.splice(from, 1);
    updated.splice(to, 0, entry);
    const [identity] = identities.current.splice(from, 1);
    identities.current.splice(to, 0, identity);
    setOpenIndex(to);
    onChange(updated);
  };
  const remove = (index: number): void => {
    if (items.length <= min) return;
    identities.current.splice(index, 1);
    setOpenIndex((current) => current === index ? null : current !== null && current > index ? current - 1 : current);
    onChange(items.filter((_, pos) => pos !== index));
  };
  const insert = (index: number, item: unknown): void => {
    if (items.length >= max) return;
    identities.current.splice(index, 0, `entry-${nextIdentity.current++}`);
    setOpenIndex(index);
    onChange([...items.slice(0, index), item, ...items.slice(index)]);
  };

  return (
    <fieldset className="ea-field-list">
      <legend className="ea-field-list-legend">{label(path)} <span>{items.length} / {max}</span></legend>
      {missingRequiredItems > 0 && <p className="ea-field-list-warning" role="status">
        برای تکمیل این فهرست، حداقل {missingRequiredItems} آیتم دیگر اضافه کنید.
      </p>}
      <div className="ea-field-list-entries">
        {items.map((item, index) => {
          const obj = item && typeof item === 'object' && !Array.isArray(item)
            ? item as Record<string, unknown> : {};
          const previewField = Object.values(obj).find((entry) => typeof entry === 'string' && entry.trim());
          const summary = typeof previewField === 'string'
            ? previewField.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 54)
            : `آیتم ${index + 1}`;
          const expanded = openIndex === index;
          return (
            <div key={identities.current[index]} className={`ea-field-list-item${dragging === index ? ' is-dragging' : ''}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); if (dragging !== null) move(dragging, index); setDragging(null); }}>
              <div className="ea-field-list-item-head">
                <button type="button" className="ea-field-list-grip" draggable
                  aria-label={`جابجایی آیتم ${index + 1} با کشیدن`}
                  title="برای جابه‌جایی بکشید"
                  onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; setDragging(index); }}
                  onDragEnd={() => setDragging(null)}>⋮⋮</button>
                <button type="button" className="ea-field-list-expand" aria-expanded={expanded}
                  onClick={() => setOpenIndex(expanded ? null : index)}>
                  <span className="ea-field-list-item-name">{summary || `آیتم ${index + 1}`}</span>
                  <small>آیتم {index + 1}</small>
                </button>
                <div className="ea-field-list-move">
                  <button type="button" title="انتقال به بالا" aria-label={`انتقال آیتم ${index + 1} به بالا`}
                    disabled={index === 0} onClick={() => move(index, index - 1)}>↑</button>
                  <button type="button" title="انتقال به پایین" aria-label={`انتقال آیتم ${index + 1} به پایین`}
                    disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>↓</button>
                </div>
                <span className={`ea-field-list-caret${expanded ? ' is-open' : ''}`} aria-hidden="true">⌄</span>
              </div>
              {expanded && <div className="ea-field-list-item-body">
                <div className="ea-field-list-inputs">
                  {Object.entries(schema.item).map(([key, child]) => (
                    <Field key={key} schema={child} value={obj[key]}
                      path={`${path}.${index}.${key}`} media={media} onUpload={onUpload}
                      onChange={(next) => {
                        const updated = items.slice();
                        updated[index] = { ...obj, [key]: next };
                        onChange(updated);
                      }} />
                  ))}
                </div>
                <div className="ea-field-list-item-actions">
                  <button type="button" disabled={items.length >= max}
                    onClick={() => insert(index + 1, JSON.parse(JSON.stringify(obj)) as Record<string, unknown>)}>تکثیر آیتم</button>
                  <button type="button" className="is-danger" disabled={items.length <= min}
                    onClick={() => remove(index)}>حذف آیتم</button>
                </div>
              </div>}
            </div>
          );
        })}
      </div>
      <button type="button" className="ea-field-list-add" disabled={items.length >= max}
        onClick={() => insert(items.length, empty())}>+ افزودن آیتم جدید</button>
    </fieldset>
  );
}

// EA_DOCS_MEDIA_BINDING_V1: use existing media gallery for inline rich text images.
function LongTextField({ kind, maxLength, value, path, onChange, media, onUpload }: Pick<FieldProps, 'value' | 'path' | 'onChange' | 'media' | 'onUpload'> & { kind: 'text' | 'richtext'; maxLength: number }) {
  const [open, setOpen] = useState(false);
  const name = label(path);
  const content = typeof value === 'string' ? value : '';
  // Preview is always plain React text; never insert untrusted HTML into the inspector.
  const preview = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return (
    <div className="ea-inspector-long-text grid gap-1.5">
      <span className="text-xs font-semibold text-slate-600">{name}</span>
      <button type="button" onClick={() => setOpen(true)}
        className="flex items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-right text-xs font-semibold text-indigo-800 hover:border-indigo-400 hover:bg-indigo-100">
        <span>{content.trim() ? `ویرایش ${name}` : `نوشتن ${name}`}</span>
        <span aria-hidden="true">✎</span>
      </button>
      <p className="min-h-7 rounded-lg bg-slate-50 px-3 py-2 text-[12px] leading-6 text-slate-600">
        {preview ? (preview.length > 125 ? `${preview.slice(0, 125)}…` : preview) : 'هنوز متنی ثبت نشده است.'}
      </p>
      <TextEditorModal open={open} onOpenChange={setOpen} title={name} value={content}
        kind={kind} maxLength={maxLength} onSave={onChange} media={media} onUpload={onUpload} />
    </div>
  );
}

// EA_MEDIA_PHASE5_FRONTEND_V1_20261206: select a stored MP4/WebM for the native video component.
// A video URL is a string in the existing contract; no schema or database migration is needed.
function VideoUrlField({ value, onChange, media, onUpload }: Omit<FieldProps, 'schema' | 'path'>) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const url = typeof value === 'string' ? value : '';
  const selected = media?.find((item) => item.url === url &&
    (item.mime_type === 'video/mp4' || item.mime_type === 'video/webm'));
  const safeSource = /^(?:https?:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]+)$/i.test(url) &&
    /\.(?:mp4|webm)(?:[?#][^\s"'<>]*)?$/i.test(url);
  // EA_VIDEO_AUTO_FRAME_V1_20261206: automatically display a still frame from the video.
  const autoFrameUrl = url; // Real JPEG poster is provided by media library; no #t trick.
  const upload = onUpload ? async (file: File, alt: string): Promise<void> => {
    setUploading(true);
    try { await onUpload(file, alt); } finally { setUploading(false); }
  } : undefined;
  return (
    <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3">
      <label className="text-xs font-semibold text-slate-800">ویدئوی این بخش (MP4 یا WebM)
        <input type="text" inputMode="url" dir="ltr"
          className={inputClass} value={url} onChange={(event) => onChange(event.target.value)}
          placeholder="آدرس مستقیم فایل ویدئو" />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white"
          onClick={() => setOpen(true)}>انتخاب از کتابخانه رسانه</button>
        {url && <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700"
          onClick={() => onChange('')}>حذف ویدئو</button>}
      </div>
      {selected && <p className="break-all text-xs text-slate-700">فایل انتخاب‌شده: {selected.original_name}</p>}
      {url && safeSource && <video key={autoFrameUrl} src={autoFrameUrl} poster={selected?.poster_url || undefined} controls playsInline preload="metadata"
        className="max-h-56 w-full rounded-lg bg-slate-950" aria-label="پیش‌نمایش ویدئوی انتخاب‌شده" />}
      {url && safeSource && <p className="text-[11px] leading-5 text-emerald-800">
        برای ویدئوهای آپلودشده، پوستر به‌صورت خودکار از فایل ساخته می‌شود؛ پوستر اختصاصی اختیاری است.
      </p>}
      {url && !safeSource && <p role="alert" className="text-xs text-amber-800">
        برای پخش مستقیم، آدرس باید با MP4 یا WebM پایان یابد و از HTTP/HTTPS یا مسیر خود سایت باشد.
      </p>}
      <p className="text-[11px] leading-5 text-slate-600">
        پس از بارگذاری فایل جدید، آن را در کتابخانه انتخاب کنید؛ ذخیره صفحه همچنان جداگانه انجام می‌شود.
      </p>
      <MediaPicker open={open} onOpenChange={setOpen} items={media ?? []}
        kind="video" title="انتخاب ویدئو" busy={uploading} onUpload={upload}
        onSelect={(item) => {
          if (item.mime_type === 'video/mp4' || item.mime_type === 'video/webm') onChange(item.url);
        }} />
    </div>
  );
}

export function Field({ schema, value, path, onChange, media, onUpload }: FieldProps) {
  const id = useId();

  if (schema.type === 'object') {
    return <ObjectField schema={schema} value={value} path={path} onChange={onChange} media={media} onUpload={onUpload} />;
  }
  if (schema.type === 'list') {
    return <ListField schema={schema} value={value} path={path} onChange={onChange} media={media} onUpload={onUpload} />;
  }
  if (schema.type === 'url' && path.split('.').pop() === 'videoUrl') {
    return <VideoUrlField value={value} onChange={onChange} media={media} onUpload={onUpload} />;
  }
  if (schema.type === 'media') {
    return (
      <div>
        <span className="mb-1 block text-xs font-medium text-slate-600">{label(path)}</span>
        {path.split('.').pop() === 'poster' && (
          <p className="mb-2 rounded-lg bg-sky-50 px-3 py-2 text-xs leading-5 text-sky-900">
            تصویر پوستر اختیاری است؛ با انتخاب ویدئو، پیش‌نمایش از خود ویدئو نمایش داده می‌شود.
            فقط برای داشتن تصویر اختصاصی از این قسمت استفاده کنید.
          </p>
        )}
        {path.split('.').pop() === 'backgroundImage' && <p className="mb-2 text-xs leading-5 text-slate-600">{parameterHelp.backgroundImage}</p>}
        <MediaField value={value} path={path} onChange={onChange} media={media} onUpload={onUpload} />
      </div>
    );
  }
  if (schema.type === 'enum') {
    const parameterKey = path.split('.').pop() ?? '';
    const parameterControl = Boolean(parameterLabels[parameterKey]);
    const selected = parameterControl && (typeof value !== 'string' || !schema.values.includes(value)) ? schema.values[0] : (typeof value === 'string' ? value : '');
    return (
      <div>
        <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-600">{label(path)}</label>
        <select
          id={id}
          className={inputClass}
          value={selected}
          onChange={(event) => onChange(event.target.value)}
        >
          {schema.values.map((option) => (
            <option key={option} value={option}>{parameterControl ? (parameterOptions[option] ?? option) : (parameterKey === 'countdownOffset' ? `UTC${option}${option === '+03:30' ? ' (تهران)' : ''}` : parameterKey === 'calcOperation' ? (({'percentage-of': 'محاسبه درصد یک مقدار', 'discount-price': 'قیمت پس از تخفیف', 'multiply-values': 'ضرب دو مقدار', 'average-values': 'میانگین دو مقدار'} as Record<string, string>)[option] ?? option) : (landingVisualControlOptions[parameterKey]?.[option] ?? heroImageControlOptions[parameterKey]?.[option] ?? option))}</option>
          ))}
        </select>
        {parameterControl && parameterHelp[parameterKey] && <p className="mt-1 text-xs leading-5 text-slate-600">{parameterHelp[parameterKey]}</p>}
        {landingVisualControlHelp[path.split('.').pop() ?? ''] && (
          <p className="mt-1 text-xs leading-5 text-slate-600">{landingVisualControlHelp[path.split('.').pop() ?? '']}</p>
        )}
        {heroImageControlHelp[path.split('.').pop() ?? ''] && (
          <p className="mt-1 text-xs leading-5 text-slate-600">{heroImageControlHelp[path.split('.').pop() ?? '']}</p>
        )}
      </div>
    );
  }
  if (schema.type === 'text' || schema.type === 'richtext') {
    return <LongTextField kind={schema.type} maxLength={schema.max} value={value} path={path} onChange={onChange} media={media} onUpload={onUpload} />;
  }
  const leaf = path.split('.').pop() ?? '';
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-600">{label(path)}</label>
      <input
        id={id}
        type={leaf === 'countdownDate' ? 'date' : leaf === 'countdownTime' ? 'time' : 'text'}
        inputMode={schema.type === 'url' ? 'url' : undefined}
        maxLength={schema.type === 'string' ? schema.max : undefined}
        className={inputClass}
        value={typeof value === 'string' ? value : ''}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
