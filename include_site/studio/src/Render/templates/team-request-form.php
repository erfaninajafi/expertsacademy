<?php
/** @var array $ctx */
require_once dirname(__DIR__, 2) . '/Forms/FormSupport.php';
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$uid = 'team-' . $ctx['uid'];
?>
<div class="cms-teamform cms-teamform--<?= $e($variant) ?>">
    <div class="cms-teamform__intro">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-teamform__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-teamform__copy cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    </div>
    <form class="cms-teamform__form" method="post" action="<?= $e(\ExpertsAcademy\Studio\Forms\FormSupport::endpoint()) ?>">
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::hidden('team-request-form', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::status('team-request-form', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::previewNotice((string) ($ctx['locale'] ?? 'fa')) ?>
        <?php if ($variant === 'steps'): ?><p class="cms-teamform__step"><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'اطلاعات تیم' : 'Team details' ?></p><?php endif; ?>
        <div class="cms-teamform__fields">
            <label for="<?= $e($uid) ?>-name"><span><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'نام' : 'Name' ?> <span class="cms-form-required" aria-hidden="true">*</span></span><input id="<?= $e($uid) ?>-name" name="name" type="text" autocomplete="name" required></label>
            <label for="<?= $e($uid) ?>-email"><span><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'ایمیل کاری' : 'Work email' ?> <span class="cms-form-required" aria-hidden="true">*</span></span><input id="<?= $e($uid) ?>-email" name="email" type="email" autocomplete="email" required></label>
            <label for="<?= $e($uid) ?>-org"><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'سازمان' : 'Organisation' ?><input id="<?= $e($uid) ?>-org" name="organisation" type="text" autocomplete="organization"></label>
            <label for="<?= $e($uid) ?>-size"><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'تعداد اعضای تیم' : 'Team size' ?>
                <select id="<?= $e($uid) ?>-size" name="size"><option>2–5</option><option>6–15</option><option>16–40</option><option>40+</option></select>
            </label>
            <label class="cms-teamform__wide" for="<?= $e($uid) ?>-brief"><span><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'شرح درخواست' : 'The brief' ?> <span class="cms-form-required" aria-hidden="true">*</span></span><textarea id="<?= $e($uid) ?>-brief" name="brief" rows="4" required></textarea></label>
        </div>
        <div class="cms-teamform__foot">
            <button class="cms-button cms-button--primary" type="submit" <?= \ExpertsAcademy\Studio\Forms\FormSupport::isPreview() ? 'disabled title="Preview mode"' : '' ?>><?= $e($p['submitLabel'] ?? (($ctx['locale'] ?? 'fa') === 'fa' ? 'درخواست پیشنهاد' : 'Request a proposal')) ?></button>
            <?php if (!empty($p['note'])): ?><p class="cms-teamform__note"><?= $e($p['note']) ?></p><?php endif; ?>
        </div>
    </form>
</div>
