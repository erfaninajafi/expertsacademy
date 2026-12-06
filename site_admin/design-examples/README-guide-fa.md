# راهنمای سیستم طراحی ExpertsAcademy

این راهنما همراه با ۲۰ صفحه HTML مستقل است. هر صفحه به همراه JSON دقیق تنظیمات ساخته شده است. نمونه‌ها در سایت اصلی منتشر نمی‌شوند.

## شیوه استفاده

در Page Studio وارد سیستم طراحی شوید، گروه تنظیمات را انتخاب کنید، مقادیر را تغییر دهید و پیش‌نمایش را بررسی کنید. سپس پیش‌نویس را ذخیره کنید و در صورت تأیید آن را منتشر کنید.

## فونت‌ها و اندازه نوشته‌های صفحه
فونت فارسی را برای متن RTL انتخاب کن و فونت لاتین را مستقل تعیین کن. اندازه متن پایه روی پاراگراف، display روی تیتر اصلی و heading روی تیتر بخش‌ها اثر می‌گذارد. Line Height برای خوانایی متن فارسی غالباً ۱٫۷ تا ۲ مناسب است.

## عرض محتوا و فاصله‌های صفحه
Container حداکثر عرض محتوای contained را تعیین می‌کند؛ Reading عرض ستون متن طولانی است. Section فاصله عمودی بخش‌ها، Card پدینگ داخلی کارت‌ها و Gap فاصله میان آن‌ها را تنظیم می‌کند.

## ظاهر دکمه‌ها، کارت‌ها و سایه‌ها
Button Style از solid و outline انتخاب می‌شود. Height برای اندازه دکمه و PaddingX برای فاصله افقی داخل آن است. Radius گردی گوشه و Shadow عمق بصری کارت را تغییر می‌دهد.

## پس‌زمینه و انیمیشن عناصر صفحه
Pattern می‌تواند ساده، شبکه‌ای یا بافت‌دار باشد. Gradient ترکیب رنگ زمینه را تعیین می‌کند. Motion Preset نوع حرکت، Duration مدت زمان، Spacing فاصله حرکت و Easing شتاب حرکت است. برای دسترس‌پذیری، کاهش حرکت را رعایت کن.

## رنگ‌های طراحی
رنگ اصلی برند، متن، پس‌زمینه و رنگ تاکیدی را هماهنگ انتخاب کن. تغییر تم Dark/Light رنگ‌های متفاوتی دارد. نسبت کنتراست نوشته و پس‌زمینه را کنترل کن.

## فهرست و تنظیمات ۲۰ نمونه

### صفحه اصلی آکادمی
دسته‌بندی: آموزشی | صفحه: `01-landing-academy.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "academy",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1250,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 72,
    "card": 24,
    "gap": 24
  },
  "radius": {
    "small": 8,
    "medium": 13,
    "large": 18
  },
  "shadow": "soft",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "dawn",
    "overlay": 0.15
  },
  "motion": {
    "preset": "reveal",
    "enabled": true,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#345fc6",
    "accent": "#f79d52",
    "canvas": "#f5f8ff",
    "surface": "#ffffff",
    "text": "#19273c",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### فهرست دوره‌ها
دسته‌بندی: فروش دوره | صفحه: `02-course-catalog.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "system",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1380,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 55,
    "card": 18,
    "gap": 20
  },
  "radius": {
    "small": 8,
    "medium": 10,
    "large": 14
  },
  "shadow": "soft",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "outline",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "none",
    "enabled": false,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#1d766c",
    "accent": "#f5a85a",
    "canvas": "#f0f8f6",
    "surface": "#ffffff",
    "text": "#153a39",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### معرفی دوره تخصصی
دسته‌بندی: فروش دوره | صفحه: `03-course-detail.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "academy",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 44,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1160,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 76,
    "card": 25,
    "gap": 26
  },
  "radius": {
    "small": 8,
    "medium": 16,
    "large": 22
  },
  "shadow": "soft",
  "button": {
    "height": 52,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "grain",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "reveal",
    "enabled": true,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#5548ad",
    "accent": "#dba26a",
    "canvas": "#f6f4ff",
    "surface": "#ffffff",
    "text": "#29233a",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### رزومه مدرس
دسته‌بندی: معرفی استاد | صفحه: `04-faculty-profile.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "editorial",
    "latin": "system",
    "base": 18,
    "display": 82,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1030,
    "reading": 740,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 92,
    "card": 31,
    "gap": 24
  },
  "radius": {
    "small": 8,
    "medium": 12,
    "large": 16
  },
  "shadow": "none",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "outline",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "none",
    "enabled": false,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#273f70",
    "accent": "#c7aa83",
    "canvas": "#f6f7fa",
    "surface": "#ffffff",
    "text": "#1b2943",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### رزرو منتورینگ
دسته‌بندی: خدمات | صفحه: `05-mentoring.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "academy",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1210,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 80,
    "card": 27,
    "gap": 28
  },
  "radius": {
    "small": 8,
    "medium": 18,
    "large": 24
  },
  "shadow": "soft",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "قرصی",
    "paddingX": 22
  },
  "background": {
    "pattern": "grid",
    "gradient": "dawn",
    "overlay": 0.15
  },
  "motion": {
    "preset": "stagger",
    "enabled": true,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#087b86",
    "accent": "#ffa871",
    "canvas": "#f2fbfc",
    "surface": "#ffffff",
    "text": "#153d45",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### آموزش سازمانی
دسته‌بندی: سازمانی | صفحه: `06-corporate.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "system",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 44,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1420,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 104,
    "card": 35,
    "gap": 30
  },
  "radius": {
    "small": 8,
    "medium": 8,
    "large": 10
  },
  "shadow": "crisp",
  "button": {
    "height": 52,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "grid",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "reveal",
    "enabled": true,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#293c50",
    "accent": "#ef9d4e",
    "canvas": "#eff3f6",
    "surface": "#ffffff",
    "text": "#203346",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### وبلاگ علمی
دسته‌بندی: مقاله | صفحه: `07-science-blog.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "editorial",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1080,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 78,
    "card": 26,
    "gap": 24
  },
  "radius": {
    "small": 8,
    "medium": 9,
    "large": 12
  },
  "shadow": "none",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "outline",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "none",
    "enabled": false,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#76514b",
    "accent": "#d9a77f",
    "canvas": "#faf6f2",
    "surface": "#fffdfa",
    "text": "#362c2a",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### گزارش پژوهشی
دسته‌بندی: پژوهشی | صفحه: `08-research-report.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "system",
    "latin": "system",
    "base": 18,
    "display": 82,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1180,
    "reading": 740,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 90,
    "card": 30,
    "gap": 18
  },
  "radius": {
    "small": 8,
    "medium": 8,
    "large": 8
  },
  "shadow": "none",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "grid",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "none",
    "enabled": false,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#284a74",
    "accent": "#76abc3",
    "canvas": "#f3f8fc",
    "surface": "#ffffff",
    "text": "#243851",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### رویداد و وبینار
دسته‌بندی: رویداد | صفحه: `09-events.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "academy",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 44,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1240,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 86,
    "card": 29,
    "gap": 26
  },
  "radius": {
    "small": 8,
    "medium": 19,
    "large": 26
  },
  "shadow": "soft",
  "button": {
    "height": 52,
    "weight": 700,
    "style": "solid",
    "radius": "قرصی",
    "paddingX": 22
  },
  "background": {
    "pattern": "grain",
    "gradient": "dawn",
    "overlay": 0.15
  },
  "motion": {
    "preset": "stagger",
    "enabled": true,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#a04469",
    "accent": "#f2bb79",
    "canvas": "#fff5fa",
    "surface": "#ffffff",
    "text": "#4d2b3c",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### تعرفه و بسته‌ها
دسته‌بندی: تجاری | صفحه: `10-pricing.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "system",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1120,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 82,
    "card": 27,
    "gap": 20
  },
  "radius": {
    "small": 8,
    "medium": 15,
    "large": 20
  },
  "shadow": "soft",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "reveal",
    "enabled": true,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#266579",
    "accent": "#e4b45c",
    "canvas": "#f4f9fa",
    "surface": "#ffffff",
    "text": "#193d49",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### درباره مجموعه
دسته‌بندی: شرکتی | صفحه: `11-about-us.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "editorial",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1140,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 108,
    "card": 36,
    "gap": 26
  },
  "radius": {
    "small": 8,
    "medium": 12,
    "large": 16
  },
  "shadow": "none",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "outline",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "none",
    "enabled": false,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#314866",
    "accent": "#a5c4ba",
    "canvas": "#f7f8f6",
    "surface": "#ffffff",
    "text": "#233346",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### داستان موفقیت
دسته‌بندی: تجربه کاربران | صفحه: `12-success-stories.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "academy",
    "latin": "system",
    "base": 18,
    "display": 82,
    "heading": 44,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1280,
    "reading": 740,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 82,
    "card": 27,
    "gap": 22
  },
  "radius": {
    "small": 8,
    "medium": 18,
    "large": 24
  },
  "shadow": "soft",
  "button": {
    "height": 52,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "grain",
    "gradient": "dawn",
    "overlay": 0.15
  },
  "motion": {
    "preset": "reveal",
    "enabled": true,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#4c659b",
    "accent": "#f4c38d",
    "canvas": "#f3f6ff",
    "surface": "#ffffff",
    "text": "#252d43",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### سوالات متداول
دسته‌بندی: راهنما | صفحه: `13-faq.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "system",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 980,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 68,
    "card": 23,
    "gap": 18
  },
  "radius": {
    "small": 8,
    "medium": 9,
    "large": 12
  },
  "shadow": "none",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "outline",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "none",
    "enabled": false,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#496a58",
    "accent": "#c7b78d",
    "canvas": "#f5f8f4",
    "surface": "#ffffff",
    "text": "#28392d",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### تماس با ما
دسته‌بندی: ارتباط | صفحه: `14-contact.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "academy",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1040,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 88,
    "card": 29,
    "gap": 26
  },
  "radius": {
    "small": 8,
    "medium": 13,
    "large": 18
  },
  "shadow": "soft",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "grid",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "reveal",
    "enabled": true,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#2a648f",
    "accent": "#f4a570",
    "canvas": "#f1f8fe",
    "surface": "#ffffff",
    "text": "#213d55",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### معرفی تیم
دسته‌بندی: تیم | صفحه: `15-team.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "academy",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 44,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1190,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 85,
    "card": 28,
    "gap": 28
  },
  "radius": {
    "small": 8,
    "medium": 24,
    "large": 32
  },
  "shadow": "soft",
  "button": {
    "height": 52,
    "weight": 700,
    "style": "outline",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "dawn",
    "overlay": 0.15
  },
  "motion": {
    "preset": "stagger",
    "enabled": true,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#765d9d",
    "accent": "#c5a5ef",
    "canvas": "#f9f6fc",
    "surface": "#ffffff",
    "text": "#332943",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### آموزش ویدئویی
دسته‌بندی: ویدئو | صفحه: `16-video-course.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "system",
    "latin": "system",
    "base": 18,
    "display": 82,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1300,
    "reading": 740,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 64,
    "card": 21,
    "gap": 18
  },
  "radius": {
    "small": 8,
    "medium": 10,
    "large": 14
  },
  "shadow": "crisp",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "midnight",
    "overlay": 0.15
  },
  "motion": {
    "preset": "none",
    "enabled": false,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#294959",
    "accent": "#62aabd",
    "canvas": "#f1f6f8",
    "surface": "#ffffff",
    "text": "#223847",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### نقشه مسیر یادگیری
دسته‌بندی: برنامه | صفحه: `17-roadmap.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "academy",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1060,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 96,
    "card": 32,
    "gap": 30
  },
  "radius": {
    "small": 8,
    "medium": 18,
    "large": 24
  },
  "shadow": "soft",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "grid",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "stagger",
    "enabled": true,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#356e62",
    "accent": "#e6ba71",
    "canvas": "#f1f8f5",
    "surface": "#ffffff",
    "text": "#24453e",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### گواهینامه‌ها
دسته‌بندی: اعتبار | صفحه: `18-certificates.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "editorial",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 44,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1160,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 90,
    "card": 30,
    "gap": 24
  },
  "radius": {
    "small": 8,
    "medium": 12,
    "large": 16
  },
  "shadow": "none",
  "button": {
    "height": 52,
    "weight": 700,
    "style": "outline",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "grain",
    "gradient": "none",
    "overlay": 0.15
  },
  "motion": {
    "preset": "reveal",
    "enabled": true,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#4b4e83",
    "accent": "#dbb777",
    "canvas": "#f7f6fc",
    "surface": "#ffffff",
    "text": "#2a2c4d",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### همکاری با ما
دسته‌بندی: منابع انسانی | صفحه: `19-recruitment.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "system",
    "latin": "system",
    "base": 17,
    "display": 70,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1200,
    "reading": 680,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 78,
    "card": 26,
    "gap": 24
  },
  "radius": {
    "small": 8,
    "medium": 13,
    "large": 18
  },
  "shadow": "soft",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "medium",
    "paddingX": 22
  },
  "background": {
    "pattern": "none",
    "gradient": "dawn",
    "overlay": 0.15
  },
  "motion": {
    "preset": "reveal",
    "enabled": true,
    "duration": 540,
    "spacing": 24,
    "easing": "calm"
  },
  "palette": {
    "brand": "#405565",
    "accent": "#e9a47e",
    "canvas": "#f5f7f9",
    "surface": "#ffffff",
    "text": "#213340",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```

### صفحه معرفی محصول
دسته‌بندی: کمپین | صفحه: `20-launch.html`
```json
{
  "mode": "light",
  "typography": {
    "rtl": "manrope",
    "latin": "manrope",
    "base": 18,
    "display": 82,
    "heading": 38,
    "scale": 1.2,
    "lineHeight": 1.8
  },
  "layout": {
    "container": 1440,
    "reading": 740,
    "columns": 12
  },
  "spacing": {
    "unit": 8,
    "section": 112,
    "card": 37,
    "gap": 32
  },
  "radius": {
    "small": 8,
    "medium": 22,
    "large": 30
  },
  "shadow": "crisp",
  "button": {
    "height": 48,
    "weight": 700,
    "style": "solid",
    "radius": "قرصی",
    "paddingX": 22
  },
  "background": {
    "pattern": "grid",
    "gradient": "midnight",
    "overlay": 0.15
  },
  "motion": {
    "preset": "emphasis",
    "enabled": true,
    "duration": 420,
    "spacing": 24,
    "easing": "snappy"
  },
  "palette": {
    "brand": "#203f9f",
    "accent": "#70d2c4",
    "canvas": "#eef1ff",
    "surface": "#ffffff",
    "text": "#1a295d",
    "muted": "#5f6e82",
    "border": "#dce4ef",
    "onBrand": "#ffffff"
  }
}
```
