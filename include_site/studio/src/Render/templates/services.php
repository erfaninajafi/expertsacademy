<?php
/** @var array $ctx */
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
<div class="cms-services cms-services--<?= $e($variant) ?><?= $e($eaCardClasses) ?><?= $e($eaHoverClasses) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-services__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-services__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>

    <ul class="cms-services__list">
        <?php foreach ($items as $index => $item): ?>
            <li class="cms-services__item">
                <?php if ($variant === 'numbered'): ?>
                    <span class="cms-services__number" aria-hidden="true"><?= $e(sprintf('%02d', $index + 1)) ?></span>
                <?php endif; ?>
                <div class="cms-services__body">
                    <div class="cms-services__identity">
                    <?php if (!empty($item['meta'])): ?><p class="cms-eyebrow"><?= $e($item['meta']) ?></p><?php endif; ?>
                    <h3 class="cms-services__name">
                        <?php if (!empty($item['href'])): ?><a href="<?= $e($item['href']) ?>"><?= $e($item['title'] ?? '') ?></a><?php else: ?><?= $e($item['title'] ?? '') ?><?php endif; ?>
                    </h3>
                    </div>
                    <?php if (!empty($item['body'])): ?><p class="cms-services__copy"><?= nl2br($e($item['body'])) ?></p><?php endif; ?>
                </div>
                <?php if (!empty($item['href'])): ?><span class="cms-services__arrow" aria-hidden="true">→</span><?php endif; ?>
            </li>
        <?php endforeach; ?>
    </ul>
</div>
