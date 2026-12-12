<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$fa = ($ctx['locale'] ?? 'en') === 'fa';
$tag = 'h' . $ctx['headingLevel'];
$options = is_array($p['options'] ?? null) ? $p['options'] : [];
$features = is_array($p['features'] ?? null) ? $p['features'] : [];
$cells = static function (array $feature): array {
    $parts = array_map('trim', explode('|', (string) ($feature['values'] ?? '')));
    return $parts;
};
?>
<div class="cms-matrix cms-matrix--<?= $e($variant) ?>">
    <header class="cms-matrix__head">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-matrix__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    </header>

    <?php if ($variant === 'cards'): ?>
        <div class="cms-matrix__cards">
            <?php foreach ($options as $index => $option): ?>
                <section class="cms-matrix__card <?= ($option['highlighted'] ?? 'no') === 'yes' ? 'is-featured' : '' ?>">
                    <h3 class="cms-matrix__name"><?= $e($option['name'] ?? '') ?></h3>
                    <?php if (!empty($option['summary'])): ?><p class="cms-matrix__summary"><?= $e($option['summary']) ?></p><?php endif; ?>
                    <dl class="cms-matrix__facts">
                        <?php foreach ($features as $feature): ?>
                            <div><dt><?= $e($feature['feature'] ?? '') ?></dt><dd><?= $e($cells($feature)[$index] ?? '—') ?></dd></div>
                        <?php endforeach; ?>
                    </dl>
                </section>
            <?php endforeach; ?>
        </div>
    <?php else: ?>
        <div class="cms-matrix__wrap" role="region" tabindex="0" aria-label="<?= $fa ? 'مقایسه گزینه‌ها' : 'Comparison' ?>">
            <table class="cms-matrix__table">
                <caption class="sr-only"><?= $e($p['heading'] ?? ($fa ? 'مقایسه گزینه‌ها' : 'Comparison')) ?></caption>
                <thead>
                    <tr>
                        <th scope="col"><?= $fa ? 'معیار' : 'Criterion' ?></th>
                        <?php foreach ($options as $option): ?>
                            <th scope="col" class="<?= ($option['highlighted'] ?? 'no') === 'yes' ? 'is-featured' : '' ?>">
                                <?= $e($option['name'] ?? '') ?>
                                <?php if (!empty($option['summary'])): ?><span class="cms-matrix__hint"><?= $e($option['summary']) ?></span><?php endif; ?>
                            </th>
                        <?php endforeach; ?>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($features as $feature): ?>
                        <tr>
                            <th scope="row"><?= $e($feature['feature'] ?? '') ?></th>
                            <?php foreach ($options as $index => $option): ?>
                                <td class="<?= ($option['highlighted'] ?? 'no') === 'yes' ? 'is-featured' : '' ?>"><?= $e($cells($feature)[$index] ?? '—') ?></td>
                            <?php endforeach; ?>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
    <?php if (!empty($p['note'])): ?><p class="cms-matrix__note"><?= $e($p['note']) ?></p><?php endif; ?>
</div>
