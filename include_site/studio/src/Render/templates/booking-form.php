<?php
/** @var array $ctx */
require_once dirname(__DIR__, 2) . '/Forms/FormSupport.php';
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$uid = 'book-' . $ctx['uid'];
$slots = is_array($p['slots'] ?? null) ? $p['slots'] : [];
?>
<div class="cms-booking cms-booking--<?= $e($variant) ?>">
    <div class="cms-booking__intro">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-booking__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-booking__copy cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    </div>
    <form class="cms-booking__form" method="post" action="<?= $e(\ExpertsAcademy\Studio\Forms\FormSupport::endpoint()) ?>">
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::hidden('booking-form', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::status('booking-form', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::previewNotice((string) ($ctx['locale'] ?? 'fa')) ?>
        <?php if ($variant === 'slots' && $slots): ?>
            <fieldset class="cms-booking__slots">
                <legend><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'زمان‌های موجود' : 'Available times' ?></legend>
                <?php foreach ($slots as $index => $slot): ?>
                    <label class="cms-booking__slot">
                        <input type="radio" name="slot" value="<?= $e($slot['label'] ?? '') ?>" <?= $index === 0 ? 'checked' : '' ?>>
                        <span class="cms-booking__slot-time"><?= $e($slot['label'] ?? '') ?></span>
                        <span class="cms-booking__slot-detail"><?= $e($slot['detail'] ?? '') ?></span>
                    </label>
                <?php endforeach; ?>
            </fieldset>
        <?php endif; ?>
        <div class="cms-booking__fields">
            <label for="<?= $e($uid) ?>-name"><span><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'نام' : 'Name' ?> <span class="cms-form-required" aria-hidden="true">*</span></span><input id="<?= $e($uid) ?>-name" name="name" type="text" autocomplete="name" required></label>
            <label for="<?= $e($uid) ?>-email"><span><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'ایمیل' : 'Email' ?> <span class="cms-form-required" aria-hidden="true">*</span></span><input id="<?= $e($uid) ?>-email" name="email" type="email" autocomplete="email" required></label>
        </div>
        <?php if ($variant !== 'slots' && $slots): ?>
            <label class="cms-booking__select" for="<?= $e($uid) ?>-slot"><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'زمان مورد نظر' : 'Preferred time' ?>
                <select id="<?= $e($uid) ?>-slot" name="slot">
                    <?php foreach ($slots as $slot): ?><option><?= $e($slot['label'] ?? '') ?></option><?php endforeach; ?>
                </select>
            </label>
        <?php endif; ?>
        <div class="cms-booking__foot">
            <p class="cms-form-notice"><?= ($ctx['locale'] ?? 'fa') === 'fa' ? 'این فرم درخواست زمان است و رزرو را قطعی نمی‌کند.' : 'This is a time request, not a confirmed booking.' ?></p>
            <button class="cms-button cms-button--primary" type="submit" <?= \ExpertsAcademy\Studio\Forms\FormSupport::isPreview() ? 'disabled title="Preview mode"' : '' ?>><?= $e($p['submitLabel'] ?? (($ctx['locale'] ?? 'fa') === 'fa' ? 'درخواست این زمان' : 'Request this time')) ?></button>
            <?php if (!empty($p['note'])): ?><p class="cms-booking__note"><?= $e($p['note']) ?></p><?php endif; ?>
        </div>
    </form>
</div>
