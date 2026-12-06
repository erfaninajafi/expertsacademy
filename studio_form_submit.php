<?php
declare(strict_types=1);
/**
 * Public intake for Page Studio form components (requests, not confirmed actions).
 * Requests are stored privately in tbl_studio_form_entries for review in admin.
 */
require __DIR__ . '/include_site/studio/bootstrap.php';
require_once __DIR__ . '/include_site/studio/src/Forms/FormSupport.php';

use ExpertsAcademy\Studio\Db;
use ExpertsAcademy\Studio\Forms\FormSupport;

header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Content-Security-Policy: default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'self\'');

function ea_form_response(int $status, string $fa, string $en, string $lang = 'fa'): never
{
    http_response_code($status);
    header('Content-Type: text/html; charset=utf-8');
    $isFa = $lang === 'fa';
    $message = htmlspecialchars($isFa ? $fa : $en, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $back = $isFa ? 'بازگشت به صفحه' : 'Go back';
    $title = $isFa ? 'وضعیت درخواست' : 'Request status';
    echo '<!doctype html><html lang="' . ($isFa ? 'fa' : 'en') . '" dir="' . ($isFa ? 'rtl' : 'ltr') . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . $title . '</title></head><body style="font:16px/1.9 sans-serif;max-width:620px;margin:9vh auto;padding:24px;color:#213247;background:#f8fafc"><main style="padding:28px;background:#fff;border-radius:20px;border:1px solid #dfe7ef"><h1>' . $title . '</h1><p>' . $message . '</p><p>' . ($isFa ? 'برای اصلاح فرم از دکمه بازگشت مرورگر استفاده کنید.' : 'Use your browser back button to edit the form.') . '</p></main></body></html>';
    exit;
}

try {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        ea_form_response(405, 'فقط ارسال فرم مجاز است.', 'POST required.');
    }
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) {
        ea_form_response(413, 'حجم اطلاعات بیش از حد مجاز است.', 'Request too large.');
    }
    if (!FormSupport::sameOrigin() || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') === 'cross-site') {
        ea_form_response(403, 'مبدأ ارسال درخواست معتبر نیست.', 'The request origin is not allowed.');
    }
    if (!empty($_FILES) || !is_array($_POST)) {
        ea_form_response(400, 'فایل قابل ارسال نیست.', 'File uploads are not supported.');
    }
    $kind = $_POST['ea_kind'] ?? '';
    $locale = ($_POST['ea_locale'] ?? '') === 'en' ? 'en' : 'fa';
    if (!is_string($kind) || !is_string($_POST['ea_token'] ?? null) || !FormSupport::verify($kind, $_POST['ea_token'])) {
        ea_form_response(419, 'زمان یا اعتبار فرم به پایان رسیده است. صفحه را تازه‌سازی کنید.', 'Form expired. Refresh and retry.', $locale);
    }
    // Honeypot: return a generic acknowledgement without storing anything.
    if ((string) ($_POST['ea_website'] ?? '') !== '') {
        ea_form_response(200, 'درخواست دریافت شد.', 'Request received.', $locale);
    }
    if (in_array($kind, ['newsletter', 'download-gate', 'landing'], true) && ($_POST['ea_consent'] ?? '') !== '1') {
        ea_form_response(422, 'لطفاً موافقت با ثبت درخواست را مشخص کنید.', 'Please confirm your consent.', $locale);
    }
    $specs = [
        'contact-form' => ['name' => [1, 120], 'email' => [1, 254], 'message' => [1, 4000], 'organisation' => [0, 120]],
        'booking-form' => ['name' => [1, 120], 'email' => [1, 254], 'slot' => [0, 120]],
        'application-form' => ['name' => [1, 120], 'email' => [1, 254], 'role' => [0, 120], 'goal' => [1, 4000], 'cohort' => [0, 80]],
        'team-request-form' => ['name' => [1, 120], 'email' => [1, 254], 'organisation' => [0, 120], 'size' => [0, 40], 'brief' => [1, 4000]],
        'newsletter' => ['email' => [1, 254]],
        'download-gate' => ['email' => [1, 254]],
        'landing' => ['name' => [0, 120], 'email' => [1, 254]],
    ];
    if (!isset($specs[$kind])) {
        ea_form_response(422, 'نوع فرم معتبر نیست.', 'Unsupported form type.', $locale);
    }
    $data = [];
    foreach ($specs[$kind] as $field => [$required, $max]) {
        $raw = $_POST[$field] ?? '';
        if (!is_string($raw) || strlen($raw) > $max * 4 + 128) {
            ea_form_response(422, 'یکی از فیلدهای فرم معتبر نیست.', 'Invalid field supplied.', $locale);
        }
        $value = trim(str_replace("\0", '', $raw));
        $len = function_exists('mb_strlen') ? mb_strlen($value) : strlen($value);
        if (($required && $len === 0) || $len > $max) {
            ea_form_response(422, 'فیلدهای ضروری را تکمیل و طول متن را بررسی کنید.', 'Check required fields and input length.', $locale);
        }
        $data[$field] = $value;
    }
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        ea_form_response(422, 'آدرس ایمیل معتبر نیست.', 'Invalid email address.', $locale);
    }

    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    // Private anti-abuse hash, not the raw IP address.
    $ipHash = hash('sha256', $ip . '|' . require __DIR__ . '/include_site/studio_form_secret.php');
    $recent = Db::one('SELECT COUNT(*) AS cnt FROM tbl_studio_form_entries WHERE ip_hash = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 10 MINUTE)', [$ipHash]);
    if ((int) ($recent['cnt'] ?? 0) >= 5) {
        ea_form_response(429, 'تعداد درخواست‌ها زیاد است؛ بعداً دوباره تلاش کنید.', 'Too many requests. Try again later.', $locale);
    }
    $referer = (string) ($_SERVER['HTTP_REFERER'] ?? '');
    $sourcePath = parse_url($referer, PHP_URL_PATH);
    $sourcePath = is_string($sourcePath) ? substr($sourcePath, 0, 400) : '';
    // Random UUID v4, no dependency on a site-specific UUID helper.
    $b = random_bytes(16);
    $b[6] = chr((ord($b[6]) & 0x0f) | 0x40);
    $b[8] = chr((ord($b[8]) & 0x3f) | 0x80);
    $hex = bin2hex($b);
    $id = substr($hex, 0, 8) . '-' . substr($hex, 8, 4) . '-' . substr($hex, 12, 4) . '-' . substr($hex, 16, 4) . '-' . substr($hex, 20);
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    Db::run('INSERT INTO tbl_studio_form_entries (id, form_type, locale, sender_name, sender_email, page_path, payload_json, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [$id, $kind, $locale, $data['name'] ?? '', $data['email'], $sourcePath, $json, $ipHash]);

    // Only redirect to the same host; never trust an arbitrary return URL.
    $targetHost = parse_url($referer, PHP_URL_HOST);
    $targetPort = parse_url($referer, PHP_URL_PORT);
    $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    if (is_string($targetHost) && strtolower($targetHost . ($targetPort !== null ? ':' . $targetPort : '')) === $host && $sourcePath !== '') {
        $query = parse_url($referer, PHP_URL_QUERY);
        $parameters = [];
        if (is_string($query)) {
            parse_str($query, $parameters);
        }
        unset($parameters['ea_form_sent']);
        $parameters['ea_form_sent'] = $kind;
        $url = $sourcePath . '?' . http_build_query($parameters, '', '&', PHP_QUERY_RFC3986);
        header('Location: ' . $url, true, 303);
        exit;
    }
    ea_form_response(200, 'درخواست شما ثبت شد.', 'Your request was recorded.', $locale);
} catch (\Throwable $e) {
    error_log('cms public form intake failed: ' . $e->getMessage());
    ea_form_response(503, 'ثبت درخواست در حال حاضر امکان‌پذیر نیست. لطفاً بعداً دوباره تلاش کنید.', 'The request could not be saved right now.', $locale ?? 'fa');
}
