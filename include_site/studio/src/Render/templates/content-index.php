<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
$fa = ($ctx['locale'] ?? 'en') === 'fa';
$grouped = [];
foreach ($items as $item) {
    if (in_array($variant, ['az', 'letters'], true)) {
        $letter = trim((string) ($item['letter'] ?? ''));
        if ($letter === '') { $letter = trim((string) ($item['title'] ?? '')); }
        $key = preg_match('/^./us', $letter, $match) === 1 ? strtoupper($match[0]) : '#';
    } else {
        $key = trim((string) ($item['category'] ?? ''));
        if ($key === '') { $key = $fa ? 'عمومی' : 'General'; }
    }
    $grouped[$key][] = $item;
}
ksort($grouped);
$anchor = static fn ($key): string => 'index-' . $ctx['uid'] . '-' . substr(hash('sha256', (string) $key), 0, 16);
?>
<div class="cms-index cms-index--<?= $e($variant) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-index__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-index__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>
    <?php if ($variant === 'letters'): ?>
        <nav class="cms-index__letters" aria-label="<?= $fa ? 'رفتن به حرف' : 'Jump to a letter' ?>">
            <?php foreach (array_keys($grouped) as $letter): ?>
                <a href="#<?= $e($anchor($letter)) ?>"><?= $e($letter) ?></a>
            <?php endforeach; ?>
        </nav>
        <div class="cms-index__groups">
            <?php foreach ($grouped as $key => $entries): ?>
                <section class="cms-index__group" id="<?= $e($anchor($key)) ?>">
                    <h3 class="cms-index__letter"><?= $e($key) ?></h3>
                    <ul><?php foreach ($entries as $entry): ?><li><?php if (!empty($entry['href'])): ?><a href="<?= $e($entry['href'] ?? '#') ?>"><?= $e($entry['title'] ?? '') ?></a><?php else: ?><?= $e($entry['title'] ?? '') ?><?php endif; ?></li><?php endforeach; ?></ul>
                </section>
            <?php endforeach; ?>
        </div>
    <?php elseif ($variant === 'list'): ?>
        <ul class="cms-index__list">
            <?php foreach ($items as $item): ?>
                <li><?php if (!empty($item['href'])): ?><a href="<?= $e($item['href'] ?? '#') ?>"><?= $e($item['title'] ?? '') ?></a><?php else: ?><?= $e($item['title'] ?? '') ?><?php endif; ?><span><?= $e($item['category'] ?? '') ?></span></li>
            <?php endforeach; ?>
        </ul>
    <?php elseif ($variant === 'cards'): ?>
        <ul class="cms-index__cards">
            <?php foreach ($items as $item): ?>
                <li><p class="cms-eyebrow"><?= $e($item['category'] ?? '') ?></p><h3><?php if (!empty($item['href'])): ?><a href="<?= $e($item['href'] ?? '#') ?>"><?= $e($item['title'] ?? '') ?></a><?php else: ?><?= $e($item['title'] ?? '') ?><?php endif; ?></h3><?php if (!empty($item['summary'])): ?><p><?= $e($item['summary']) ?></p><?php endif; ?></li>
            <?php endforeach; ?>
        </ul>
    <?php else: ?>
        <div class="cms-index__groups">
            <?php foreach ($grouped as $key => $entries): ?>
                <section class="cms-index__group">
                    <h3 class="cms-index__letter"><?= $e($key) ?></h3>
                    <ul><?php foreach ($entries as $entry): ?><li><?php if (!empty($entry['href'])): ?><a href="<?= $e($entry['href'] ?? '#') ?>"><?= $e($entry['title'] ?? '') ?></a><?php else: ?><?= $e($entry['title'] ?? '') ?><?php endif; ?></li><?php endforeach; ?></ul>
                </section>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>
