<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
// EA_COMPONENT_PARAMETER_UPGRADE_V2: optional, allowlisted card controls.
$eaCardClasses = '';
if (in_array($ctx['variant'], ['cards'], true)) {
    foreach (['cardColumns' => ['1', '2', '3', '4'], 'cardGap' => ['tight', 'regular', 'airy'], 'cardDensity' => ['dense', 'spacious']] as $eaKey => $eaChoices) {
        $eaValue = $p[$eaKey] ?? null;
        if (is_string($eaValue) && in_array($eaValue, $eaChoices, true)) {
            $eaCardClasses .= ' ea-' . strtolower($eaKey) . '-' . $eaValue;
        }
    }
}
// EA_COMPONENT_PARAMETER_UPGRADE_V12: opt-in, allowlisted hover classes.
$eaHoverClasses = '';
$eaHoverValue = $p['cardHover'] ?? null;
if (in_array($ctx['variant'], ['cards'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-lift', 'hover-shadow', 'hover-outline'], true)) {
    $eaHoverClasses .= ' ea-cardhover-' . $eaHoverValue;
}
?>
<div class="cms-resources cms-resources--<?= $e($variant) ?><?= $e($eaCardClasses) ?><?= $e($eaHoverClasses) ?>">
    <header class="cms-resources__head">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-resources__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    </header>
    <ul class="cms-resources__list">
        <?php foreach ($items as $item): ?>
            <?php $image = isset($item['image']['id']) ? $ctx['media']($item['image']['id']) : null; ?>
            <li class="cms-resources__item<?= $variant === 'cards' && $image !== null ? ' cms-resources__item--with-media' : '' ?>">
                <?php if ($variant === 'cards' && $image !== null): ?>
                    <div class="cms-resources__media"><?= Partial::figure($image, (string) ($item['image']['alt'] ?? ($item['title'] ?? '')), 'cms-resources__figure') ?></div>
                <?php endif; ?>
                <div class="cms-resources__body">
                    <?php if (!empty($item['kind'])): ?><p class="cms-eyebrow"><?= $e($item['kind']) ?></p><?php endif; ?>
                    <h3 class="cms-resources__name"><?php if (!empty($item['href'])): ?><a href="<?= $e($item['href']) ?>"><?= $e($item['title'] ?? '') ?></a><?php else: ?><?= $e($item['title'] ?? '') ?><?php endif; ?></h3>
                    <?php if (!empty($item['summary'])): ?><p class="cms-resources__copy"><?= $e($item['summary']) ?></p><?php endif; ?>
                </div>
                <?php if ($variant === 'rows' && !empty($item['href'])): ?><span class="cms-resources__arrow" aria-hidden="true">→</span><?php endif; ?>
            </li>
        <?php endforeach; ?>
    </ul>
</div>
