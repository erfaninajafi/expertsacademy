<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
?>
<div class="cms-glossary cms-glossary--<?= $e($variant) ?>">
    <header class="cms-glossary__head">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-glossary__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    </header>
    <dl class="cms-glossary__list">
        <?php foreach ($items as $item): ?>
            <div class="cms-glossary__item">
                <dt><?= $e($item['term'] ?? '') ?></dt>
                <dd><?= nl2br($e($item['definition'] ?? '')) ?></dd>
            </div>
        <?php endforeach; ?>
    </dl>
</div>
