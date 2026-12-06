<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
?>
<div class="cms-values cms-values--<?= $e($variant) ?>">
    <header class="cms-values__head">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-values__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    </header>
    <ul class="cms-values__list">
        <?php foreach ($items as $index => $item): ?>
            <li class="cms-values__item">
                <span class="cms-values__marker" aria-hidden="true"><?= $e($item['marker'] ?: sprintf('%02d', $index + 1)) ?></span>
                <div>
                    <h3 class="cms-values__name"><?= $e($item['title'] ?? '') ?></h3>
                    <?php if (!empty($item['body'])): ?><p class="cms-values__copy"><?= nl2br($e($item['body'])) ?></p><?php endif; ?>
                </div>
            </li>
        <?php endforeach; ?>
    </ul>
</div>
