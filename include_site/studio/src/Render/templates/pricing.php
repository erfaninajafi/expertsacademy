<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
// EA_PRICING_CURRENCY_LOCALE_V1: display units depend on the page language.
// This formats only numeric prices; it never converts or changes stored amounts.
$locale = ($ctx['locale'] ?? 'en') === 'fa' ? 'fa' : 'en';
$formatPrice = static function (mixed $value) use ($locale): string {
    $raw = trim((string) $value);
    if ($raw === '') {
        return '';
    }
    $amount = preg_replace('/\A\s*(?:US\$|\$|USD|تومان)\s*|\s*(?:تومان|US\$|\$|USD)\s*\z/iu', '', $raw);
    if ($amount === null) {
        return $raw;
    }
    $amount = trim($amount);
    // "Custom", "Free" and other non-numeric labels remain unchanged.
    if (preg_match('/\A[0-9۰-۹٠-٩]+(?:[.,٬٫،\s][0-9۰-۹٠-٩]+)*\z/u', $amount) !== 1) {
        return $raw;
    }
    return $locale === 'fa' ? $amount . ' تومان' : '$' . $amount;
};
$tag = 'h' . $ctx['headingLevel'];
$plans = is_array($p['plans'] ?? null) ? $p['plans'] : [];
$features = static function (array $plan): array {
    $text = (string) ($plan['features'] ?? '');
    $lines = preg_split('/\r\n|\r|\n/', $text) ?: [];
    return array_values(array_filter(array_map('trim', $lines), static fn (string $line): bool => $line !== ''));
};
$featured = null;
foreach ($plans as $plan) {
    if (($plan['featured'] ?? 'no') === 'yes') {
        $featured = $plan;
        break;
    }
}
$featured ??= $plans[0] ?? null;
// EA_COMPONENT_PARAMETER_UPGRADE_V2: optional, allowlisted card controls.
$eaCardClasses = '';
if (in_array($ctx['variant'], ['tiers'], true)) {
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
if (in_array($ctx['variant'], ['tiers'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-lift', 'hover-shadow', 'hover-outline'], true)) {
    $eaHoverClasses .= ' ea-cardhover-' . $eaHoverValue;
}
?>
<div class="cms-pricing cms-pricing--<?= $e($variant) ?><?= $e($eaCardClasses) ?><?= $e($eaHoverClasses) ?>">
    <header class="cms-pricing__head">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-pricing__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    </header>

    <?php if ($variant === 'comparison'): ?>
        <div class="cms-pricing__table-wrap">
            <table class="cms-pricing__table">
                <caption class="sr-only"><?= $e($p['heading']) ?></caption>
                <thead>
                    <tr>
                        <th scope="col"><?= $locale === 'fa' ? 'طرح' : 'Plan' ?></th>
                        <?php foreach ($plans as $plan): ?>
                            <th scope="col" class="<?= ($plan['featured'] ?? 'no') === 'yes' ? 'is-featured' : '' ?>">
                                <span class="cms-pricing__name"><?= $e($plan['name'] ?? '') ?></span>
                                <span class="cms-pricing__price"><bdi dir="<?= $locale === 'fa' ? 'rtl' : 'ltr' ?>"><?= $e($formatPrice($plan['price'] ?? '')) ?></bdi></span>
                                <?php if (!empty($plan['period'])): ?><span class="cms-pricing__period"><?= $e($plan['period']) ?></span><?php endif; ?>
                            </th>
                        <?php endforeach; ?>
                    </tr>
                </thead>
                <tbody>
                    <?php
                    $labels = [];
                    foreach ($plans as $plan) {
                        foreach ($features($plan) as $label) {
                            $labels[$label] = true;
                        }
                    }
                    foreach (array_keys($labels) as $label):
                        ?>
                        <tr>
                            <th scope="row"><?= $e($label) ?></th>
                            <?php foreach ($plans as $plan): ?>
                                <td><?php if (in_array($label, $features($plan), true)): ?><span aria-label="<?= $locale === 'fa' ? 'شامل می‌شود' : 'Included' ?>">✓</span><?php else: ?><span class="cms-pricing__dash" aria-label="<?= $locale === 'fa' ? 'شامل نمی‌شود' : 'Not included' ?>">—</span><?php endif; ?></td>
                            <?php endforeach; ?>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
                <tfoot>
                    <tr>
                        <th scope="row"><?= $locale === 'fa' ? 'انتخاب' : 'Choose' ?></th>
                        <?php foreach ($plans as $plan): ?>
                            <td>
                                <?php if (!empty($plan['cta']['label'])): ?>
                                    <a class="cms-button cms-button--primary" href="<?= $e($plan['cta']['href'] ?? '/') ?>"><?= $e($plan['cta']['label']) ?></a>
                                <?php endif; ?>
                            </td>
                        <?php endforeach; ?>
                    </tr>
                </tfoot>
            </table>
        </div>
    <?php elseif ($variant === 'spotlight' && $featured !== null): ?>
        <div class="cms-pricing__spotlight">
            <article class="cms-pricing__feature">
                <p class="cms-eyebrow"><?= ($featured['featured'] ?? 'no') === 'yes' ? ($locale === 'fa' ? 'طرح پیشنهادی' : 'Featured plan') : ($locale === 'fa' ? 'طرح اصلی' : 'Main plan') ?></p>
                <h3 class="cms-pricing__name"><?= $e($featured['name'] ?? '') ?></h3>
                <p class="cms-pricing__price"><bdi dir="<?= $locale === 'fa' ? 'rtl' : 'ltr' ?>"><?= $e($formatPrice($featured['price'] ?? '')) ?></bdi><span><?= $e($featured['period'] ?? '') ?></span></p>
                <?php if (!empty($featured['summary'])): ?><p class="cms-pricing__summary"><?= nl2br($e($featured['summary'])) ?></p><?php endif; ?>
                <ul class="cms-pricing__features">
                    <?php foreach ($features($featured) as $line): ?><li><?= $e($line) ?></li><?php endforeach; ?>
                </ul>
                <?php if (!empty($featured['cta']['label'])): ?>
                    <?= Partial::button($featured['cta'], 'primary') ?>
                <?php endif; ?>
            </article>
            <div class="cms-pricing__stack">
                <?php foreach ($plans as $plan): if ($plan === $featured) { continue; } ?>
                    <article class="cms-pricing__row">
                        <div>
                            <h3 class="cms-pricing__name"><?= $e($plan['name'] ?? '') ?></h3>
                            <?php if (!empty($plan['summary'])): ?><p class="cms-pricing__summary"><?= nl2br($e($plan['summary'])) ?></p><?php endif; ?>
                        </div>
                        <div class="cms-pricing__row-price">
                            <span class="cms-pricing__price"><bdi dir="<?= $locale === 'fa' ? 'rtl' : 'ltr' ?>"><?= $e($formatPrice($plan['price'] ?? '')) ?></bdi></span>
                            <?php if (!empty($plan['cta']['label'])): ?>
                                <a class="cms-button cms-button--ghost" href="<?= $e($plan['cta']['href'] ?? '/') ?>"><?= $e($plan['cta']['label']) ?></a>
                            <?php endif; ?>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        </div>
    <?php else: ?>
        <ul class="cms-pricing__tiers">
            <?php foreach ($plans as $plan): ?>
                <li class="cms-pricing__tier<?= ($plan['featured'] ?? 'no') === 'yes' ? ' is-featured' : '' ?>">
                    <?php if (($plan['featured'] ?? 'no') === 'yes'): ?><p class="cms-pricing__flag"><?= $locale === 'fa' ? 'طرح پیشنهادی' : 'Featured plan' ?></p><?php endif; ?>
                    <h3 class="cms-pricing__name"><?= $e($plan['name'] ?? '') ?></h3>
                    <p class="cms-pricing__price"><bdi dir="<?= $locale === 'fa' ? 'rtl' : 'ltr' ?>"><?= $e($formatPrice($plan['price'] ?? '')) ?></bdi><span><?= $e($plan['period'] ?? '') ?></span></p>
                    <?php if (!empty($plan['summary'])): ?><p class="cms-pricing__summary"><?= nl2br($e($plan['summary'])) ?></p><?php endif; ?>
                    <ul class="cms-pricing__features">
                        <?php foreach ($features($plan) as $line): ?><li><?= $e($line) ?></li><?php endforeach; ?>
                    </ul>
                    <?php if (!empty($plan['cta']['label'])): ?><?= Partial::button($plan['cta'], ($plan['featured'] ?? 'no') === 'yes' ? 'primary' : 'ghost') ?><?php endif; ?>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>

    <?php if (!empty($p['note'])): ?><p class="cms-pricing__note"><?= $e($p['note']) ?></p><?php endif; ?>
</div>
