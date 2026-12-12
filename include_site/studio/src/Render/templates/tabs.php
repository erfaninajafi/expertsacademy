<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$uid = 'tabs-' . $ctx['uid'];
$items = is_array($p['items'] ?? null) ? array_values($p['items']) : [];
$fa = ($ctx['locale'] ?? 'en') === 'fa';
$groupLabel = trim((string) ($p['heading'] ?? '')) ?: ($fa ? 'زبانه‌های محتوا' : 'Content tabs');
?>
<div class="cms-tabs cms-tabs--<?= $e($variant) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-tabs__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-tabs__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>

    <div class="cms-tabs__control">
        <?php foreach ($items as $index => $item): ?>
            <input class="cms-tabs__input" type="radio" name="<?= $e($uid) ?>" id="<?= $e($uid . '-' . $index) ?>" aria-controls="<?= $e($uid . '-panel-' . $index) ?>" <?= $index === 0 ? 'checked' : '' ?>>
        <?php endforeach; ?>
        <div class="cms-tabs__nav" role="group" aria-label="<?= $e($groupLabel) ?>">
            <?php foreach ($items as $index => $item): ?>
                <label class="cms-tabs__label" id="<?= $e($uid . '-label-' . $index) ?>" for="<?= $e($uid . '-' . $index) ?>"><?= $e($item['label'] ?? '') ?></label>
            <?php endforeach; ?>
        </div>
        <div class="cms-tabs__panels">
            <?php foreach ($items as $index => $item): ?>
                <section class="cms-tabs__panel" id="<?= $e($uid . '-panel-' . $index) ?>" aria-labelledby="<?= $e($uid . '-label-' . $index) ?>">
                    <h3 class="cms-tabs__panel-title"><?= $e($item['title'] ?? '') ?></h3>
                    <div class="cms-richtext"><?= $ctx['rich']((string) ($item['body'] ?? '')) ?></div>
                    <?php if (!empty($item['cta']['label'])): ?>
                        <div class="cms-actions"><?= Partial::button($item['cta']) ?></div>
                    <?php endif; ?>
                </section>
            <?php endforeach; ?>
        </div>
    </div>
</div>
