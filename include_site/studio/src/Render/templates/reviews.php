<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
$fa = ($ctx['locale'] ?? 'en') === 'fa';
$stars = static fn (string $rating): string => str_repeat('★', max(1, min(5, (int) $rating))) . str_repeat('☆', 5 - max(1, min(5, (int) $rating)));
?>
<div class="cms-reviews cms-reviews--<?= $e($variant) ?>">
    <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-reviews__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>

    <?php if ($variant === 'summary'): ?>
        <div class="cms-reviews__summary">
            <?php $average = strtr(trim((string) ($p['average'] ?? '')), ['۰'=>'0','۱'=>'1','۲'=>'2','۳'=>'3','۴'=>'4','۵'=>'5','۶'=>'6','۷'=>'7','۸'=>'8','۹'=>'9','٫'=>'.']); $validAverage = is_numeric($average) && (float) $average >= 1 && (float) $average <= 5; ?>
            <div class="cms-reviews__score">
                <span class="cms-reviews__average"><?= $e($p['average'] ?? '') ?></span>
                <?php if ($validAverage): ?><span class="cms-reviews__stars" aria-label="<?= $e($p['average'] ?? '') ?><?= $fa ? ' از ۵' : ' out of 5' ?>"><?= $stars((string) round((float) $average)) ?></span><?php endif; ?>
                <span class="cms-reviews__count"><?= $e($p['count'] ?? '') ?></span>
            </div>
            <ul class="cms-reviews__quotes">
                <?php foreach ($items as $item): ?>
                    <li>
                        <blockquote class="cms-reviews__quote"><?= $e($item['quote'] ?? '') ?></blockquote>
                        <p class="cms-reviews__meta"><?= $e($item['name'] ?? '') ?><?= !empty($item['role']) ? ' · ' . $e($item['role']) : '' ?></p>
                    </li>
                <?php endforeach; ?>
            </ul>
        </div>
    <?php else: ?>
        <ul class="cms-reviews__list">
            <?php foreach ($items as $item): ?>
                <li class="cms-reviews__card">
                    <p class="cms-reviews__stars" aria-label="<?= $e($item['rating'] ?? '5') ?><?= $fa ? ' از ۵' : ' out of 5' ?>"><?= $stars((string) ($item['rating'] ?? '5')) ?></p>
                    <blockquote class="cms-reviews__quote"><?= $e($item['quote'] ?? '') ?></blockquote>
                    <p class="cms-reviews__meta"><?= $e($item['name'] ?? '') ?><?= !empty($item['role']) ? ' · ' . $e($item['role']) : '' ?></p>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
</div>
