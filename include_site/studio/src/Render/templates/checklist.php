<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$fa = ($ctx['locale'] ?? 'en') === 'fa';
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
?>
<div class="cms-checklist cms-checklist--<?= $e($variant) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-checklist__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-checklist__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>
    <ul class="cms-checklist__list">
        <?php foreach ($items as $item): ?>
            <li class="cms-checklist__item <?= ($item['done'] ?? 'yes') === 'no' ? 'is-missing' : 'is-done' ?>">
                <span class="cms-checklist__mark" role="img" aria-label="<?= ($item['done'] ?? 'yes') === 'no' ? ($fa ? 'شامل نمی‌شود' : 'Not included') : ($fa ? 'شامل می‌شود' : 'Included') ?>"><?= ($item['done'] ?? 'yes') === 'no' ? '–' : '✓' ?></span>
                <span class="cms-checklist__body">
                    <span class="cms-checklist__text"><?= $e($item['text'] ?? '') ?></span>
                    <?php if (!empty($item['detail'])): ?><span class="cms-checklist__detail"><?= $e($item['detail']) ?></span><?php endif; ?>
                </span>
            </li>
        <?php endforeach; ?>
    </ul>
</div>
