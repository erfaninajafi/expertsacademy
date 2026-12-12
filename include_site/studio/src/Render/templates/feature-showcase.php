<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
$figure = static function (array $item) use ($ctx): string {
    $image = isset($item['image']['id']) ? $ctx['media']($item['image']['id']) : null;
    return Partial::figure($image, (string) ($item['image']['alt'] ?? ($item['title'] ?? '')), 'cms-showcase__figure');
};
?>
<div class="cms-showcase cms-showcase--<?= $e($variant) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-showcase__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-showcase__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>

    <?php if ($variant === 'sticky'): ?>
        <div class="cms-showcase__sticky">
            <div class="cms-showcase__sticky-media"><?= $figure($items[0] ?? []) ?></div>
            <ul class="cms-showcase__stack">
                <?php foreach ($items as $index => $item): ?>
                    <li>
                        <span class="cms-showcase__index" aria-hidden="true"><?= $e(sprintf('%02d', $index + 1)) ?></span>
                        <?php if (!empty($item['meta'])): ?><p class="cms-eyebrow"><?= $e($item['meta']) ?></p><?php endif; ?>
                        <h3 class="cms-showcase__name"><?php if (!empty($item['href'])): ?><a href="<?= $e($item['href']) ?>"><?= $e($item['title'] ?? '') ?></a><?php else: ?><?= $e($item['title'] ?? '') ?><?php endif; ?></h3>
                        <?php if (!empty($item['body'])): ?><p class="cms-showcase__copy"><?= nl2br($e($item['body'])) ?></p><?php endif; ?>
                    </li>
                <?php endforeach; ?>
            </ul>
        </div>
    <?php elseif ($variant === 'mosaic'): ?>
        <ul class="cms-showcase__mosaic">
            <?php foreach ($items as $index => $item): ?>
                <li class="cms-showcase__tile">
                    <?= $figure($item) ?>
                    <div class="cms-showcase__tile-copy">
                        <?php if (!empty($item['meta'])): ?><p class="cms-eyebrow"><?= $e($item['meta']) ?></p><?php endif; ?>
                        <h3 class="cms-showcase__name"><?php if (!empty($item['href'])): ?><a href="<?= $e($item['href']) ?>"><?= $e($item['title'] ?? '') ?></a><?php else: ?><?= $e($item['title'] ?? '') ?><?php endif; ?></h3>
                        <?php if (!empty($item['body'])): ?><p class="cms-showcase__copy"><?= nl2br($e($item['body'])) ?></p><?php endif; ?>
                    </div>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php else: ?>
        <ul class="cms-showcase__rows">
            <?php foreach ($items as $index => $item): ?>
                <li class="cms-showcase__row">
                    <div class="cms-showcase__media"><?= $figure($item) ?></div>
                    <div class="cms-showcase__body">
                        <?php if (!empty($item['meta'])): ?><p class="cms-eyebrow"><?= $e($item['meta']) ?></p><?php endif; ?>
                        <h3 class="cms-showcase__name"><?php if (!empty($item['href'])): ?><a href="<?= $e($item['href']) ?>"><?= $e($item['title'] ?? '') ?></a><?php else: ?><?= $e($item['title'] ?? '') ?><?php endif; ?></h3>
                        <?php if (!empty($item['body'])): ?><p class="cms-showcase__copy"><?= nl2br($e($item['body'])) ?></p><?php endif; ?>
                    </div>
                    <?php if ($variant === 'numbered'): ?><span class="cms-showcase__number" aria-hidden="true"><?= $e(sprintf('%02d', $index + 1)) ?></span><?php endif; ?>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
</div>
