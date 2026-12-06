/**
 * Self-contained help documents bundled by Vite at build time.
 * Do not request /site_admin/design-examples/*.html from the browser:
 * Apache can (correctly) return 403 for direct access to admin paths.
 * All files here are static documentation with NO executable scripts.
 */
import guideHtml from '../../../design-examples/guide.html?raw';
import commonCss from '../../../design-examples/common.css?raw';
import page01 from '../../../design-examples/01-landing-academy.html?raw';
import page02 from '../../../design-examples/02-course-catalog.html?raw';
import page03 from '../../../design-examples/03-course-detail.html?raw';
import page04 from '../../../design-examples/04-faculty-profile.html?raw';
import page05 from '../../../design-examples/05-mentoring.html?raw';
import page06 from '../../../design-examples/06-corporate.html?raw';
import page07 from '../../../design-examples/07-science-blog.html?raw';
import page08 from '../../../design-examples/08-research-report.html?raw';
import page09 from '../../../design-examples/09-events.html?raw';
import page10 from '../../../design-examples/10-pricing.html?raw';
import page11 from '../../../design-examples/11-about-us.html?raw';
import page12 from '../../../design-examples/12-success-stories.html?raw';
import page13 from '../../../design-examples/13-faq.html?raw';
import page14 from '../../../design-examples/14-contact.html?raw';
import page15 from '../../../design-examples/15-team.html?raw';
import page16 from '../../../design-examples/16-video-course.html?raw';
import page17 from '../../../design-examples/17-roadmap.html?raw';
import page18 from '../../../design-examples/18-certificates.html?raw';
import page19 from '../../../design-examples/19-recruitment.html?raw';
import page20 from '../../../design-examples/20-launch.html?raw';

const samplePages: Readonly<Record<string, string>> = {
  '01-landing-academy': page01,
  '02-course-catalog': page02,
  '03-course-detail': page03,
  '04-faculty-profile': page04,
  '05-mentoring': page05,
  '06-corporate': page06,
  '07-science-blog': page07,
  '08-research-report': page08,
  '09-events': page09,
  '10-pricing': page10,
  '11-about-us': page11,
  '12-success-stories': page12,
  '13-faq': page13,
  '14-contact': page14,
  '15-team': page15,
  '16-video-course': page16,
  '17-roadmap': page17,
  '18-certificates': page18,
  '19-recruitment': page19,
  '20-launch': page20,
};

export const GUIDE_DOCUMENT: string = guideHtml;

export function sampleDocument(id: string): string {
  const html = samplePages[id];
  if (!html) {
    return '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><body><p>صفحه نمونه پیدا نشد.</p></body></html>';
  }
  // srcDoc has no file base, so stylesheet must be embedded with the page.
  return html.replace(/<link\s+rel=["']stylesheet["']\s+href=["']common\.css["']\s*\/?>/i,
    `<style>\n${commonCss}\n</style>`);
}
