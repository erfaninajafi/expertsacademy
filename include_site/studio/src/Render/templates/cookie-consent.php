<?php
// EA_COOKIE_CONSENT_V1: explicit choice and preference controls.
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$locale = (string) ($ctx['locale'] ?? 'fa');
$fa = $locale === 'fa';
$uid = 'cms-cookie-options-' . (string) ($ctx['uid'] ?? 'default');

// Keep existing content configuration. Translate only built-in English defaults.
$acceptLabel = (string) ($p['acceptLabel'] ?? 'Accept analytics');
$settingsLabel = (string) ($p['settingsLabel'] ?? 'Settings');
$message = (string) ($p['message'] ?? '');
if ($fa && $message === 'We use essential cookies to run this site and optional analytics to improve it.') {
    $message = 'برای عملکرد سایت از کوکی‌های ضروری استفاده می‌کنیم. کوکی‌های آماری اختیاری هستند و تنها با رضایت شما فعال می‌شوند.';
}
if ($fa && $acceptLabel === 'Accept analytics') {
    $acceptLabel = 'پذیرش کوکی‌های آماری';
}
if ($fa && $settingsLabel === 'Settings') {
    $settingsLabel = 'تنظیمات کوکی‌ها';
}
$labels = $fa ? [
    'region' => 'مدیریت رضایت کوکی‌ها',
    'reject' => 'رد کوکی‌های اختیاری',
    'preferences' => 'تنظیمات رضایت',
    'required' => 'کوکی‌های ضروری',
    'requiredInfo' => 'برای عملکردهای ضروری سایت؛ همیشه فعال هستند.',
    'analytics' => 'کوکی‌های آماری',
    'analyticsInfo' => 'فقط با اجازه شما برای بررسی استفاده از سایت فعال می‌شوند.',
    'save' => 'ذخیره انتخاب من',
    'policy' => 'سیاست حریم خصوصی',
    'reopen' => 'تغییر تنظیمات کوکی‌ها',
] : [
    'region' => 'Cookie consent',
    'reject' => 'Reject optional cookies',
    'preferences' => 'Cookie preferences',
    'required' => 'Essential cookies',
    'requiredInfo' => 'Necessary for core site functions; always enabled.',
    'analytics' => 'Analytics cookies',
    'analyticsInfo' => 'Enabled only with permission to understand website usage.',
    'save' => 'Save my choices',
    'policy' => 'Privacy policy',
    'reopen' => 'Change cookie preferences',
];
?>
<div class="cms-cookie cms-cookie--<?= $e($variant) ?>" data-cms-cookie-consent data-cms-consent-state="new"
     role="region" aria-label="<?= $e($labels['region']) ?>">
    <div class="cms-cookie__banner" data-cms-cookie-banner>
        <p class="cms-cookie__message"><?= nl2br($e($message)) ?></p>
        <div class="cms-cookie__actions">
            <button type="button" class="cms-button cms-button--primary" data-cms-cookie-action="accept"><?= $e($acceptLabel) ?></button>
            <button type="button" class="cms-button cms-button--ghost" data-cms-cookie-action="reject"><?= $e($labels['reject']) ?></button>
            <button type="button" class="cms-button cms-button--ghost" data-cms-cookie-action="settings"
                    aria-controls="<?= $e($uid) ?>" aria-expanded="false"><?= $e($settingsLabel) ?></button>
            <?php if (!empty($p['policyHref'])): ?>
                <a class="cms-cookie__link" href="<?= $e($p['policyHref']) ?>"><?= $e($labels['policy']) ?></a>
            <?php endif; ?>
        </div>
        <div class="cms-cookie__preferences" id="<?= $e($uid) ?>" data-cms-cookie-preferences hidden>
            <div class="cms-cookie__preferences-title"><?= $e($labels['preferences']) ?></div>
            <label class="cms-cookie__option">
                <input type="checkbox" checked disabled aria-label="<?= $e($labels['required']) ?>">
                <span><strong><?= $e($labels['required']) ?></strong><small><?= $e($labels['requiredInfo']) ?></small></span>
            </label>
            <label class="cms-cookie__option">
                <input type="checkbox" data-cms-cookie-analytics>
                <span><strong><?= $e($labels['analytics']) ?></strong><small><?= $e($labels['analyticsInfo']) ?></small></span>
            </label>
            <button type="button" class="cms-button cms-button--primary" data-cms-cookie-action="save"><?= $e($labels['save']) ?></button>
        </div>
    </div>
    <button class="cms-cookie__reopen" type="button" data-cms-cookie-action="reopen" hidden><?= $e($labels['reopen']) ?></button>
</div>
