<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? array_values($p['items']) : [];
$fa = ($ctx['locale'] ?? 'en') === 'fa';
$listLabel = trim((string) ($p['heading'] ?? '')) ?: ($fa ? 'خط زمانی' : 'Timeline');
?>
<div class="cms-timeline cms-timeline--<?= $e($variant) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-timeline__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-timeline__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>
    <ol class="cms-timeline__list"<?= $variant === 'horizontal' ? ' tabindex="0" aria-label="' . $e($listLabel) . '"' : '' ?>>
        <?php foreach ($items as $index => $item): ?>
            <li class="cms-timeline__item">
                <div class="cms-timeline__marker"<?= empty($item['marker']) ? ' aria-hidden="true"' : '' ?>><?= $e($item['marker'] ?? sprintf('%02d', $index + 1)) ?></div>
                <div class="cms-timeline__card">
                    <?php if (!empty($item['meta'])): ?><p class="cms-eyebrow"><?= $e($item['meta']) ?></p><?php endif; ?>
                    <h3 class="cms-timeline__heading"><?= $e($item['title'] ?? '') ?></h3>
                    <?php if (!empty($item['body'])): ?><p class="cms-timeline__copy"><?= nl2br($e($item['body'])) ?></p><?php endif; ?>
                </div>
            </li>
        <?php endforeach; ?>
    </ol>
</div>
