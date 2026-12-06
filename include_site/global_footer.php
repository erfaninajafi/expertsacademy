<?php
declare(strict_types=1);

/** EA_GLOBAL_FOOTER_SHARED_V1: used by footer_site.inc.php and Studio Renderer. */
if (!function_exists('ea_render_global_footer')) {
    function ea_render_global_footer(string $locale = 'fa'): string
    {
        $config = require __DIR__ . '/global_footer_config.php';
        $language = strtolower(substr($locale, 0, 2)) === 'en' ? 'en' : 'fa';
        $data = $config[$language] ?? $config['fa'];
        $esc = static fn ($value): string => htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

        // Work both from /expertsacademy/ (XAMPP) and from a domain root.
        $script = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? ''));
        if (str_contains($script, '/site_admin/')) {
            $prefix = substr($script, 0, strpos($script, '/site_admin/'));
        } else {
            $prefix = dirname($script);
        }
        $prefix = $prefix === '.' || $prefix === '/' ? '' : rtrim($prefix, '/');
        $base = $prefix . '/';

        $safeUrl = static function ($value) use ($base): string {
            if (!is_string($value) || trim($value) === '') {
                return '';
            }
            $value = trim($value);
            if ($value[0] === '/' && !str_starts_with($value, '//')) {
                return $base . ltrim($value, '/');
            }
            if (preg_match('~^https?://[^\\s]+$~i', $value) === 1) {
                return $value;
            }
            if (preg_match('~^mailto:[A-Z0-9._%+\\-]+@[A-Z0-9.\\-]+\\.[A-Z]{2,}$~i', $value) === 1) {
                return $value;
            }
            return '';
        };
        $links = is_array($data['links'] ?? null) ? $data['links'] : [];
        $socials = is_array($data['socials'] ?? null) ? $data['socials'] : [];
        $email = trim((string) ($data['email'] ?? ''));
        $phone = trim((string) ($data['phone'] ?? ''));
        $address = trim((string) ($data['address'] ?? ''));
        $hasContact = $email !== '' || $phone !== '' || $address !== '';
        ob_start();
        ?>
<style id="ea-global-footer-style">
.ea-global-footer{display:block;position:relative;isolation:isolate;width:100%;margin:0;padding:0;background:#101b32;color:#eaf0fa;font-family:inherit;direction:inherit;text-align:start;box-sizing:border-box}
.ea-global-footer *, .ea-global-footer *::before,.ea-global-footer *::after{box-sizing:border-box}
.ea-global-footer::before{content:"";position:absolute;inset:0 0 auto;height:5px;background:linear-gradient(90deg,#397bd8,#4bb6a5,#9acadd)}
.ea-global-footer__inner{width:min(1200px,calc(100% - 48px));margin-inline:auto;padding:62px 0 24px}
.ea-global-footer__grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr) minmax(0,1fr);gap:clamp(22px,5vw,76px)}
.ea-global-footer__grid--two{grid-template-columns:minmax(0,1.65fr) minmax(0,1fr)}
.ea-global-footer__brand{display:flex;align-items:center;gap:14px;color:#fff;text-decoration:none}
.ea-global-footer__symbol{width:46px;height:46px;display:grid;place-items:center;flex:none;border-radius:14px;background:linear-gradient(135deg,#446fd3,#277c96);font-weight:800;font-size:17px;letter-spacing:-.03em;color:white}
.ea-global-footer__brand-name{font-size:clamp(17px,2vw,21px);font-weight:700;line-height:1.55}
.ea-global-footer__description{max-width:37ch;margin:17px 0 0;color:#aab8d0;font-size:14px;line-height:2}
.ea-global-footer__heading{margin:4px 0 20px;font-size:15px;line-height:1.6;font-weight:700;color:white}
.ea-global-footer__links{display:grid;gap:10px;margin:0;padding:0;list-style:none}
.ea-global-footer__links li{padding:0;margin:0;list-style:none}
.ea-global-footer a{color:#dbe8ff;text-decoration:none;transition:color .15s ease}
.ea-global-footer a:hover,.ea-global-footer a:focus-visible{color:#85dccc}
.ea-global-footer__links a{font-size:13px;line-height:1.8}
.ea-global-footer__contact{display:grid;gap:10px;color:#aab8d0;font-size:13px;line-height:1.8}
.ea-global-footer__contact p{margin:0}
.ea-global-footer__socials{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.ea-global-footer__socials a{border:1px solid #40516b;border-radius:8px;padding:7px 12px;font-size:12px}
.ea-global-footer__bottom{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-top:48px;padding-top:21px;border-top:1px solid #2d3b53;color:#a5b4ce;font-size:12px;line-height:1.8}
.ea-global-footer__bottom a{color:#b4c9e8}
@media(max-width:850px){.ea-global-footer__grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ea-global-footer__grid>div:first-child{grid-column:1/-1}.ea-global-footer__inner{padding-top:47px}}
@media(max-width:520px){.ea-global-footer__inner{width:min(100% - 32px,1200px);padding-top:38px}.ea-global-footer__grid{grid-template-columns:1fr;gap:22px}.ea-global-footer__grid>div:first-child{grid-column:auto}.ea-global-footer__bottom{margin-top:30px}}
</style>
<footer class="ea-global-footer" id="ea-global-footer" dir="<?= $language === 'fa' ? 'rtl' : 'ltr' ?>" aria-label="<?= $language === 'fa' ? 'پاورقی سایت' : 'Site footer' ?>">
    <div class="ea-global-footer__inner">
        <div class="ea-global-footer__grid<?= $hasContact ? '' : ' ea-global-footer__grid--two' ?>">
            <div>
                <a class="ea-global-footer__brand" href="<?= $esc($base) ?>">
                    <span class="ea-global-footer__symbol" aria-hidden="true">EA</span>
                    <span class="ea-global-footer__brand-name"><?= $esc($data['brand'] ?? '') ?></span>
                </a>
                <p class="ea-global-footer__description"><?= $esc($data['description'] ?? '') ?></p>
                <?php if ($socials !== []): ?><div class="ea-global-footer__socials">
                    <?php foreach ($socials as $social): ?>
                        <?php $href = $safeUrl($social['href'] ?? ''); if ($href === '') continue; ?>
                        <a href="<?= $esc($href) ?>" rel="noopener noreferrer"<?= str_starts_with($href, 'http') ? ' target="_blank"' : '' ?>><?= $esc($social['label'] ?? '') ?></a>
                    <?php endforeach; ?>
                </div><?php endif; ?>
            </div>
            <div>
                <h2 class="ea-global-footer__heading"><?= $esc($data['navigation_title'] ?? '') ?></h2>
                <ul class="ea-global-footer__links">
                    <?php foreach ($links as $link): ?>
                        <?php $href = $safeUrl($link['href'] ?? ''); if ($href === '') continue; ?>
                        <li><a href="<?= $esc($href) ?>"><?= $esc($link['label'] ?? '') ?></a></li>
                    <?php endforeach; ?>
                </ul>
            </div>
            <?php if ($hasContact): ?>
                <div>
                    <h2 class="ea-global-footer__heading"><?= $esc($data['contact_title'] ?? '') ?></h2>
                    <div class="ea-global-footer__contact">
                        <?php if ($email !== ''): ?><a href="<?= $esc('mailto:' . $email) ?>"><?= $esc($email) ?></a><?php endif; ?>
                        <?php if ($phone !== ''): ?><a href="<?= $esc('tel:' . preg_replace('/[^+0-9]/', '', $phone)) ?>"><?= $esc($phone) ?></a><?php endif; ?>
                        <?php if ($address !== ''): ?><p><?= $esc($address) ?></p><?php endif; ?>
                    </div>
                </div>
            <?php endif; ?>
        </div>
        <div class="ea-global-footer__bottom">
            <span>© <?= date('Y') ?> <?= $esc($data['brand'] ?? '') ?> · <?= $esc($data['legal'] ?? '') ?></span>
            <a href="#"><?= $esc($data['top_label'] ?? '') ?> ↑</a>
        </div>
    </div>
</footer>
        <?php
        return (string) ob_get_clean();
    }
}
