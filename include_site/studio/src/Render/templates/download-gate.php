<?php
/** @var array $ctx */
require_once dirname(__DIR__, 2) . '/Forms/FormSupport.php';
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$uid = 'download-' . $ctx['uid'];
?>
<div class="cms-download cms-download--<?= $e($variant) ?>">
    <div class="cms-download__copy">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-download__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['body'])): ?><p class="cms-download__body"><?= nl2br($e($p['body'])) ?></p><?php endif; ?>
        <?php if (!empty($p['fileLabel'])): ?><p class="cms-download__file"><?= $e($p['fileLabel']) ?></p><?php endif; ?>
    </div>
    <p class="cms-form-notice"><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'ارسال خودکار ایمیل یا فایل در این مرحله فعال نیست؛ درخواست شما در پنل ثبت می‌شود.' : 'Automatic email or file delivery is not enabled. Your request will be recorded.' ?></p>
    <form class="cms-download__form" method="post" action="<?= $e(\ExpertsAcademy\Studio\Forms\FormSupport::endpoint()) ?>">
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::hidden('download-gate', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::status('download-gate', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::previewNotice((string) ($ctx['locale'] ?? 'fa')) ?>
        <label class="cms-form-email-label" for="<?= $e($uid) ?>-email"><span><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'نشانی ایمیل' : 'Email address' ?> <span class="cms-form-required" aria-hidden="true">*</span></span></label>
        <input id="<?= $e($uid) ?>-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com">
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::consent((string) ($ctx['locale'] ?? 'fa')) ?>
        <button class="cms-button cms-button--primary" type="submit" <?= \ExpertsAcademy\Studio\Forms\FormSupport::isPreview() ? 'disabled title="Preview mode"' : '' ?>><?= $e($p['submitLabel'] ?? (($ctx['locale'] ?? 'fa') === 'fa' ? 'ثبت درخواست دریافت فایل' : 'Send the guide')) ?></button>
    </form>
    <?php if (!empty($p['fileHref'])): ?>
        <a class="cms-download__direct" href="<?= $e($p['fileHref']) ?>"><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'دانلود مستقیم' : 'Direct download' ?></a>
    <?php endif; ?>
    <?php if (!empty($p['note'])): ?><p class="cms-download__note"><?= $e($p['note']) ?></p><?php endif; ?>
</div>
