/** Verified 20 educational examples. These do not publish or write any page. */
export interface DesignExample {
 id: string; name: string; category: string; headline: string; intro: string; eyebrow: string;
 config: {
  mode: 'light'|'dark'; typography: { rtl:'editorial'|'academy'|'manrope'|'system'; latin:'editorial'|'academy'|'manrope'|'system'; base:number;display:number;heading:number;scale:number;lineHeight:number };
  layout: {container:number;reading:number;columns:number}; spacing:{unit:number;section:number;card:number;gap:number};
  radius:{small:number;medium:number;large:number}; shadow:'soft'|'crisp'|'none';
  button:{height:number;weight:number;style:'solid'|'outline';radius:'small'|'medium'|'large'|'xl'|'قرصی';paddingX:number};
  background:{pattern:'none'|'grid'|'grain';gradient:'none'|'dawn'|'midnight';overlay:number};
  motion:{preset:'none'|'reveal'|'stagger'|'emphasis';enabled:boolean;duration:number;spacing:number;easing:'calm'|'snappy'};
  palette:Record<string,string>;
 }; darkPalette:Record<string,string>;
}
export const DESIGN_EXAMPLES: DesignExample[] = [
  {
    "id": "01-landing-academy",
    "name": "صفحه اصلی آکادمی",
    "category": "آموزشی",
    "headline": "دانش را به تجربه واقعی تبدیل کن",
    "intro": "دوره‌های تخصصی را با محتوای کاربردی، منتورینگ و تمرین واقعی دنبال کن.",
    "eyebrow": "دوره‌ها و مسیر یادگیری",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#f79d52",
      "accent": "#345fc6",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "02-course-catalog",
    "name": "فهرست دوره‌ها",
    "category": "فروش دوره",
    "headline": "دوره مناسب خودت را پیدا کن",
    "intro": "جست‌وجو، فیلتر و مقایسه دوره‌ها با ساختار منظم و خوانا.",
    "eyebrow": "دسته‌بندی دوره‌ها",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#f5a85a",
      "accent": "#1d766c",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "03-course-detail",
    "name": "معرفی دوره تخصصی",
    "category": "فروش دوره",
    "headline": "از مبانی تا اجرای پروژه",
    "intro": "مسیر درس، مدرس، زمان‌بندی و نتیجه نهایی در یک صفحه منسجم.",
    "eyebrow": "شرح سرفصل‌ها",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#dba26a",
      "accent": "#5548ad",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "04-faculty-profile",
    "name": "رزومه مدرس",
    "category": "معرفی استاد",
    "headline": "آشنایی با مدرسان متخصص",
    "intro": "تجربه پژوهشی، تدریس و پروژه‌های حرفه‌ای را یکجا ببین.",
    "eyebrow": "سوابق و تخصص‌ها",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#c7aa83",
      "accent": "#273f70",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "05-mentoring",
    "name": "رزرو منتورینگ",
    "category": "خدمات",
    "headline": "یک قدم جلوتر با راهنمایی درست",
    "intro": "جلسه مشاوره تخصصی را بر اساس موضوع و نیازت انتخاب کن.",
    "eyebrow": "انتخاب منتور",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#ffa871",
      "accent": "#087b86",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "06-corporate",
    "name": "آموزش سازمانی",
    "category": "سازمانی",
    "headline": "توانمندسازی با هدف حل مسئله",
    "intro": "برنامه آموزشی متناسب با چالش واقعی سازمان طراحی کن.",
    "eyebrow": "مسیر توسعه سازمانی",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#ef9d4e",
      "accent": "#293c50",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "07-science-blog",
    "name": "وبلاگ علمی",
    "category": "مقاله",
    "headline": "علم را ساده و دقیق بخوانیم",
    "intro": "راهنماهای علمی، تجربه‌های اجرایی و محتوای تخصصی.",
    "eyebrow": "مقالات و تحقیقات",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#d9a77f",
      "accent": "#76514b",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "08-research-report",
    "name": "گزارش پژوهشی",
    "category": "پژوهشی",
    "headline": "داده، تحلیل و نتیجه",
    "intro": "گزارش‌های علمی را با نمودارها و نکات کلیدی مطالعه کن.",
    "eyebrow": "گزارش‌های فنی",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#76abc3",
      "accent": "#284a74",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "09-events",
    "name": "رویداد و وبینار",
    "category": "رویداد",
    "headline": "یک تجربه یادگیری زنده",
    "intro": "زمان برگزاری، سخنران‌ها و موضوعات را در یک نگاه ببین.",
    "eyebrow": "برنامه رویدادها",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#f2bb79",
      "accent": "#a04469",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "10-pricing",
    "name": "تعرفه و بسته‌ها",
    "category": "تجاری",
    "headline": "پلن مناسب را انتخاب کن",
    "intro": "امکانات و خدمات را شفاف مقایسه کن و متناسب با نیازت تصمیم بگیر.",
    "eyebrow": "مقایسه بسته‌ها",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#e4b45c",
      "accent": "#266579",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "11-about-us",
    "name": "درباره مجموعه",
    "category": "شرکتی",
    "headline": "تجربه و تخصص، کنار هم",
    "intro": "درباره مسیر توسعه مجموعه و ارزش‌های حرفه‌ای ما بیشتر بدان.",
    "eyebrow": "داستان ما",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#a5c4ba",
      "accent": "#314866",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "12-success-stories",
    "name": "داستان موفقیت",
    "category": "تجربه کاربران",
    "headline": "مسیر رشد کاربران ما",
    "intro": "تجربه‌های یادگیری و دستاوردهای قابل اندازه‌گیری را بخوان.",
    "eyebrow": "نتایج واقعی",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#f4c38d",
      "accent": "#4c659b",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "13-faq",
    "name": "سوالات متداول",
    "category": "راهنما",
    "headline": "جواب سوال‌ها همین‌جاست",
    "intro": "از ثبت‌نام تا دریافت گواهی؛ اطلاعات موردنیاز را سریع پیدا کن.",
    "eyebrow": "پاسخ به پرسش‌ها",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#c7b78d",
      "accent": "#496a58",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "14-contact",
    "name": "تماس با ما",
    "category": "ارتباط",
    "headline": "گفت‌وگو را آغاز کنیم",
    "intro": "برای همکاری، آموزش یا پشتیبانی از مسیرهای ارتباطی استفاده کن.",
    "eyebrow": "تماس و پشتیبانی",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#f4a570",
      "accent": "#2a648f",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "15-team",
    "name": "معرفی تیم",
    "category": "تیم",
    "headline": "تیمی با تخصص‌های مکمل",
    "intro": "افراد و حوزه‌های تخصصی را با طراحی ساده و انسانی معرفی کن.",
    "eyebrow": "اعضای تیم",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#c5a5ef",
      "accent": "#765d9d",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "16-video-course",
    "name": "آموزش ویدئویی",
    "category": "ویدئو",
    "headline": "یادگیری در زمان دلخواه",
    "intro": "ساختار جلسه‌ها، ویدئو و فایل‌های همراه در یک مسیر منظم.",
    "eyebrow": "محیط یادگیری",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#62aabd",
      "accent": "#294959",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "17-roadmap",
    "name": "نقشه مسیر یادگیری",
    "category": "برنامه",
    "headline": "مسیر پیشرفت روشن است",
    "intro": "هدف‌های کوتاه و بلندمدت را به گام‌های قابل پیگیری تبدیل کن.",
    "eyebrow": "گام‌های یادگیری",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#e6ba71",
      "accent": "#356e62",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "18-certificates",
    "name": "گواهینامه‌ها",
    "category": "اعتبار",
    "headline": "مهارت‌هایت را مستند کن",
    "intro": "گواهی‌ها، مهارت‌های تکمیل‌شده و دستاوردهای آموزشی.",
    "eyebrow": "دستاوردها",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#dbb777",
      "accent": "#4b4e83",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "19-recruitment",
    "name": "همکاری با ما",
    "category": "منابع انسانی",
    "headline": "تجربه حرفه‌ای تازه بساز",
    "intro": "به تیمی بپیوند که به یادگیری، رشد و حل مسئله اهمیت می‌دهد.",
    "eyebrow": "فرصت‌های همکاری",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#e9a47e",
      "accent": "#405565",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  },
  {
    "id": "20-launch",
    "name": "صفحه معرفی محصول",
    "category": "کمپین",
    "headline": "فردای آموزش از امروز شروع می‌شود",
    "intro": "نسخه جدید پلتفرم را با تجربه‌ای روان و هوشمند کشف کن.",
    "eyebrow": "معرفی قابلیت‌ها",
    "config": {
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
    },
    "darkPalette": {
      "brand": "#70d2c4",
      "accent": "#203f9f",
      "canvas": "#151d2b",
      "surface": "#202b3b",
      "text": "#f2f5fc",
      "muted": "#afbad0",
      "border": "#536176",
      "onBrand": "#152035"
    }
  }
];
