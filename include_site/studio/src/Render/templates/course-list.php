<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props'];
$e = $ctx['e'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
// EA_COMPONENT_PARAMETER_UPGRADE_V2: optional, allowlisted card controls.
$eaCardClasses = '';
if (in_array($ctx['variant'], ['grid'], true)) {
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
if (in_array($ctx['variant'], ['grid'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-lift', 'hover-shadow', 'hover-outline'], true)) {
    $eaHoverClasses .= ' ea-cardhover-' . $eaHoverValue;
}
?>
<div class="cms-courses cms-courses--<?= $e($ctx['variant']) ?><?= $e($eaCardClasses) ?><?= $e($eaHoverClasses) ?>">
    <?php if (!empty($p['heading'])): ?><?= Partial::heading($ctx['headingLevel'], $p['heading']) ?><?php endif; ?>
    <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    <ul class="cms-courses__list">
        <?php foreach ($items as $item):
            $image = isset($item['image']['id']) ? $ctx['media']($item['image']['id']) : null;
            $alt = (string) ($item['image']['alt'] ?? '');
            $href = (string) ($item['href'] ?? ''); ?>
            <li class="cms-courses__item">
                <?php if ($href !== ''): ?><a class="cms-courses__link cms-courses__layout" href="<?= $e($href) ?>"><?php else: ?><div class="cms-courses__layout"><?php endif; ?>
                <?= Partial::figure($image, $alt, 'cms-courses__figure') ?>
                <div class="cms-courses__body">
                    <?php if (!empty($item['meta'])): ?><p class="cms-eyebrow"><?= $e($item['meta']) ?></p><?php endif; ?>
                    <h3 class="cms-courses__title"><?= $e($item['title'] ?? '') ?></h3>
                    <?php if (!empty($item['summary'])): ?><p><?= nl2br($e($item['summary'])) ?></p><?php endif; ?>
                </div>
                <?php if ($href !== ''): ?></a><?php else: ?></div><?php endif; ?>
            </li>
        <?php endforeach; ?>
    </ul>
</div>
