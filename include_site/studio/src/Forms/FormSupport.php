<?php
declare(strict_types=1);

namespace ExpertsAcademy\Studio\Forms;

/**
 * Public request forms for Page Studio.
 * These are enquiries only; this class does not book a calendar, send email,
 * enroll anyone in a course or deliver a download.
 */
final class FormSupport
{
    private const KINDS = [
        'contact-form', 'booking-form', 'application-form', 'team-request-form',
        'newsletter', 'download-gate', 'landing',
    ];

    public static function endpoint(): string
    {
        $script = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? '/index.php'));
        if (($admin = strpos($script, '/site_admin/')) !== false) {
            $base = substr($script, 0, $admin);
        } else {
            $base = dirname($script);
        }
        $base = rtrim($base === '.' ? '' : $base, '/');
        return $base . '/studio_form_submit.php';
    }

    public static function isPreview(): bool
    {
        return preg_match('/\/site_admin\/studio_(?:component_)?preview\.php\z/D', (string) ($_SERVER['SCRIPT_NAME'] ?? '')) === 1;
    }

    public static function previewNotice(string $locale = 'fa'): string
    {
        if (!self::isPreview()) {
            return '';
        }
        return '<p role="note" style="font-size:.875rem;color:var(--cms-muted,#4b6175);margin:.65rem 0">'
            . ($locale === 'fa' ? 'پیش‌نمایش است؛ ارسال واقعی درخواست در این بخش غیرفعال است.' : 'Preview mode: sending requests is disabled.')
            . '</p>';
    }

    public static function hidden(string $kind, string $locale = 'fa'): string
    {
        if (!in_array($kind, self::KINDS, true)) {
            throw new \InvalidArgumentException('Unsupported form type.');
        }
        $locale = $locale === 'fa' ? 'fa' : 'en';
        $now = time();
        $data = $kind . ':' . $now . ':' . bin2hex(random_bytes(12));
        $sig = hash_hmac('sha256', $data, self::secret());
        $e = static fn(string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        return '<input type="hidden" name="ea_kind" value="' . $e($kind) . '">'
            . '<input type="hidden" name="ea_locale" value="' . $locale . '">'
            . '<input type="hidden" name="ea_token" value="' . $e($data . '.' . $sig) . '">'
            . '<div class="ea-form-hp" style="position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden" aria-hidden="true"><label>Website<input name="ea_website" type="text" tabindex="-1" autocomplete="off"></label></div>';
    }

    public static function verify(string $kind, string $token): bool
    {
        if (!in_array($kind, self::KINDS, true) || strlen($token) > 160) {
            return false;
        }
        $parts = explode('.', $token);
        if (count($parts) !== 2 || !ctype_xdigit($parts[1]) || strlen($parts[1]) !== 64) {
            return false;
        }
        $bits = explode(':', $parts[0]);
        if (count($bits) !== 3 || $bits[0] !== $kind || !ctype_digit($bits[1]) || strlen($bits[2]) !== 24 || !ctype_xdigit($bits[2])) {
            return false;
        }
        $age = time() - (int) $bits[1];
        if ($age < -30 || $age > 7200) {
            return false;
        }
        return hash_equals(hash_hmac('sha256', $parts[0], self::secret()), $parts[1]);
    }

    public static function consent(string $locale = 'fa'): string
    {
        return $locale === 'fa'
            ? '<label class="ea-form-consent" style="display:flex;align-items:flex-start;gap:.55rem;margin:.75rem 0;font-size:.875rem;flex-basis:100%;width:100%"><input style="flex:0 0 16px;min-width:16px;width:16px;height:16px;padding:0;margin:.3rem 0" type="checkbox" name="ea_consent" value="1" required><span>با ثبت ایمیل برای رسیدگی به این درخواست موافقم.</span></label>'
            : '<label class="ea-form-consent" style="display:flex;align-items:flex-start;gap:.55rem;margin:.75rem 0;font-size:.875rem;flex-basis:100%;width:100%"><input style="flex:0 0 16px;min-width:16px;width:16px;height:16px;padding:0;margin:.3rem 0" type="checkbox" name="ea_consent" value="1" required><span>I agree to the use of my email to handle this request.</span></label>';
    }

    public static function status(string $kind, string $locale = 'fa'): string
    {
        $sent = $_GET['ea_form_sent'] ?? null;
        if (!is_string($sent) || $sent !== $kind) {
            return '';
        }
        $fa = [
            'booking-form' => 'درخواست زمان ثبت شد؛ این پیام به‌معنی رزرو قطعی نیست.',
            'download-gate' => 'درخواست شما ثبت شد؛ ارسال خودکار فایل یا ایمیل هنوز فعال نیست.',
            'newsletter' => 'درخواست عضویت در خبرنامه ثبت شد.',
            'landing' => 'درخواست شما ثبت شد.',
        ];
        $en = [
            'booking-form' => 'Your request was recorded. This is not a confirmed booking.',
            'download-gate' => 'Your request was recorded. No automatic file or email has been sent.',
            'newsletter' => 'Your newsletter request was recorded.',
            'landing' => 'Your request was recorded.',
        ];
        $msg = $locale === 'fa' ? ($fa[$kind] ?? 'درخواست شما با موفقیت ثبت شد.') : ($en[$kind] ?? 'Your request was recorded successfully.');
        return '<p class="ea-form-feedback" role="status" style="padding:.75rem 1rem;margin:1rem 0;border-radius:12px;background:#eef8f1;border:1px solid #9ed5ab;color:#1d6035;font-weight:600;flex-basis:100%;width:100%">' . htmlspecialchars($msg, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>';
    }

    /** Data must never leave the site to arbitrary external endpoints. */
    public static function sameOrigin(): bool
    {
        $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
        if ($host === '' || !preg_match('/\A[a-z0-9.\[\]:-]+\z/i', $host)) {
            return false;
        }
        $src = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
        if ($src === '') {
            $src = (string) ($_SERVER['HTTP_REFERER'] ?? '');
        }
        $urlHost = parse_url($src, PHP_URL_HOST);
        if (!is_string($urlHost) || $urlHost === '') {
            return false;
        }
        $urlPort = parse_url($src, PHP_URL_PORT);
        $fullHost = strtolower($urlHost . ($urlPort !== null ? ':' . $urlPort : ''));
        if ($fullHost !== $host) {
            return false;
        }
        $scheme = parse_url($src, PHP_URL_SCHEME);
        return $scheme === 'http' || $scheme === 'https';
    }

    private static function secret(): string
    {
        $path = dirname(__DIR__, 3) . '/studio_form_secret.php';
        if (!is_file($path)) {
            throw new \RuntimeException('The form service is not configured.');
        }
        $secret = require $path;
        if (!is_string($secret) || strlen($secret) < 40) {
            throw new \RuntimeException('Form secret configuration invalid.');
        }
        return $secret;
    }
}
