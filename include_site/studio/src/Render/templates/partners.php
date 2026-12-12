<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
$tiers = ($ctx['locale'] ?? 'en') === 'fa' ? ['strategic' => 'راهبردی', 'programme' => 'برنامه‌ای', 'community' => 'اجتماعی'] : ['strategic' => 'Strategic', 'programme' => 'Programme', 'community' => 'Community'];
$name = static function (array $partner) use ($e): string {
    $label = $e($partner['name'] ?? '');
    $href = trim((string) ($partner['href'] ?? ''));
    return $href !== '' ? '<a href="' . $e($href) . '">' . $label . '</a>' : $label;
};
$grouped = [];
foreach ($items as $item) {
    $grouped[(string) ($item['tier'] ?? 'community')][] = $item;
}
?>
<div class="cms-partners cms-partners--<?= $e($variant) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-partners__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-partners__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>

    <?php if ($variant === 'tiers'): ?>
        <div class="cms-partners__tiers">
            <?php foreach ($grouped as $tier => $partners): ?>
                <section class="cms-partners__tier">
                    <h3 class="cms-partners__tier-title"><?= $e($tiers[$tier] ?? $tier) ?></h3>
                    <ul>
                        <?php foreach ($partners as $partner): ?>
                            <li><strong><?= $name($partner) ?></strong><span><?= $e($partner['description'] ?? '') ?></span></li>
                        <?php endforeach; ?>
                    </ul>
                </section>
            <?php endforeach; ?>
        </div>
    <?php else: ?>
        <ul class="cms-partners__list">
            <?php foreach ($items as $partner): ?>
                <?php $image = isset($partner['image']['id']) ? $ctx['media']($partner['image']['id']) : null; ?>
                <li class="cms-partners__item<?= $image !== null ? ' cms-partners__item--with-logo' : '' ?>">
                    <?php if ($image !== null): ?><span class="cms-partners__logo"><?= Partial::figure($image, (string) ($partner['image']['alt'] ?? ($partner['name'] ?? '')), 'cms-partners__figure') ?></span><?php endif; ?>
                    <div class="cms-partners__details"><span class="cms-partners__name"><?= $name($partner) ?></span>
                    <?php if ($variant !== 'strip' && !empty($partner['description'])): ?><span class="cms-partners__copy"><?= $e($partner['description']) ?></span><?php endif; ?>
                    <span class="cms-partners__badge"><?= $e($tiers[$partner['tier'] ?? 'community'] ?? '') ?></span></div>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
</div>
