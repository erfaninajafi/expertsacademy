<?php
/** @var array $ctx */
require_once dirname(__DIR__, 2) . '/Forms/FormSupport.php';
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$uid = 'news-' . $ctx['uid'];
?>
<div class="cms-news cms-news--<?= $e($variant) ?>">
    <div class="cms-news__copy">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-news__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['body'])): ?><p class="cms-news__body"><?= nl2br($e($p['body'])) ?></p><?php endif; ?>
    </div>
    <form class="cms-news__form" method="post" action="<?= $e(\ExpertsAcademy\Studio\Forms\FormSupport::endpoint()) ?>">
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::hidden('newsletter', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::status('newsletter', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::previewNotice((string) ($ctx['locale'] ?? 'fa')) ?>
        <label class="cms-form-email-label" for="<?= $e($uid) ?>-email"><span><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'نشانی ایمیل' : 'Email address' ?> <span class="cms-form-required" aria-hidden="true">*</span></span></label>
        <input id="<?= $e($uid) ?>-email" name="email" type="email" autocomplete="email" required placeholder="<?= $e($p['placeholder'] ?? 'you@example.com') ?>">
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::consent((string) ($ctx['locale'] ?? 'fa')) ?>
        <button class="cms-button cms-button--primary" type="submit" <?= \ExpertsAcademy\Studio\Forms\FormSupport::isPreview() ? 'disabled title="Preview mode"' : '' ?>><?= $e($p['submitLabel'] ?? (($ctx['locale'] ?? 'fa') === 'fa' ? 'عضویت' : 'Subscribe')) ?></button>
    </form>
    <?php if (!empty($p['note'])): ?><p class="cms-news__note"><?= $e($p['note']) ?></p><?php endif; ?>
</div>
