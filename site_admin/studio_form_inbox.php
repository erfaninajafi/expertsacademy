<?php
declare(strict_types=1);
/** Private, read-only inbox for public Page Studio form enquiries. */
require dirname(__DIR__) . '/include_site/studio/bootstrap.php';

use ExpertsAcademy\Studio\Auth\Auth;
use ExpertsAcademy\Studio\Db;

header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: SAMEORIGIN');

try {
    $actor = Auth::actor();
    Auth::requirePermission($actor, 'pages.edit');
    $rows = Db::all('SELECT id, form_type, locale, sender_name, sender_email, page_path, payload_json, status, created_at FROM tbl_studio_form_entries ORDER BY created_at DESC LIMIT 100');
} catch (\Throwable $error) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'دسترسی به صندوق درخواست‌ها مجاز نیست یا سرویس آماده نشده است.';
    exit;
}
$e = static fn(mixed $v): string => htmlspecialchars((string) $v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$labels = [
    'contact-form' => 'تماس با ما',
    'booking-form' => 'درخواست زمان',
    'application-form' => 'فرم درخواست',
    'team-request-form' => 'درخواست سازمانی',
    'newsletter' => 'خبرنامه',
    'download-gate' => 'درخواست دریافت فایل',
    'landing' => 'فرم صفحه فرود',
];
$fieldNames = [
    'name' => 'نام', 'email' => 'ایمیل', 'message' => 'پیام',
    'organisation' => 'سازمان', 'slot' => 'زمان درخواستی',
    'role' => 'نقش', 'goal' => 'هدف', 'cohort' => 'گروه',
    'size' => 'اندازه تیم', 'brief' => 'شرح درخواست',
];
header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>صندوق درخواست‌های Page Studio</title>
<style>
:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#f4f7fb;color:#213247;font:15px/1.85 Tahoma,Arial,sans-serif}
main{max-width:1180px;margin:36px auto;padding:0 20px}header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:22px}
h1{font-size:25px;margin:0}a{color:#1d5792}article{border:1px solid #dfe6ee;border-radius:16px;background:white;padding:20px;margin:12px 0;box-shadow:0 4px 18px #17314b09}
.meta{display:flex;gap:12px;flex-wrap:wrap;color:#536477;font-size:13px}.kind{font-weight:bold;color:#174b85}.details{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin:15px 0}
.item{background:#f8fafc;padding:9px 13px;border-radius:10px;overflow-wrap:anywhere}.item b{display:block;color:#546579;font-size:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.8 Tahoma,Arial,sans-serif}
.caption{color:#637386;font-size:13px}mark{background:#fef2c1;border-radius:6px;padding:2px 6px}
</style></head>
<body><main>
<header><div><h1>صندوق درخواست‌های فرم‌ها</h1><p class="caption">۱۰۰ درخواست اخیر · فقط برای مدیران دارای دسترسی ویرایش صفحات · اطلاعات شخصی را محرمانه نگه دارید.</p></div><a href="page_studio.php">بازگشت به Page Studio</a></header>
<?php if (!$rows): ?><article>هنوز درخواستی ثبت نشده است.</article><?php endif; ?>
<?php foreach ($rows as $item): ?>
<article>
<div class="meta"><span class="kind"><?= $e($labels[(string) $item['form_type']] ?? $item['form_type']) ?></span><span><?= $e($item['created_at']) ?></span><span><?= $e($item['page_path']) ?></span><mark><?= $e($item['status']) ?></mark></div>
<div class="details">
<div class="item"><b>نام</b><?= $e($item['sender_name']) ?></div>
<div class="item"><b>ایمیل</b><?= $e($item['sender_email']) ?></div>
<div class="item"><b>زبان</b><?= $e($item['locale']) ?></div>
</div>
<?php $payload = json_decode((string) ($item['payload_json'] ?? ''), true); ?>
<?php if (is_array($payload)): ?><div class="details"><?php foreach ($payload as $key => $value): ?>
<?php if (!in_array($key, ['name','email'], true)): ?><div class="item"><b><?= $e($fieldNames[$key] ?? $key) ?></b><?= $e(is_scalar($value) ? $value : '') ?></div><?php endif; ?>
<?php endforeach; ?></div><?php endif; ?>
</article>
<?php endforeach; ?>
<p class="caption">نسخه نخست: فقط ثبت و مشاهده درخواست‌ها. در این نسخه ارسال ایمیل، رزرو قطعی، تحویل خودکار فایل و حذف/بایگانی خودکار اطلاعات انجام نمی‌شود.</p>
</main></body></html>
