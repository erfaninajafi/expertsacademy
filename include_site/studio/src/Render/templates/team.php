<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$locale = $ctx['locale'] ?? 'en';
$tag = 'h' . $ctx['headingLevel'];
$members = is_array($p['members'] ?? null) ? $p['members'] : [];
$media = static function (array $member) use ($ctx): array {
    $image = isset($member['image']['id']) ? $ctx['media']($member['image']['id']) : null;
    return [$image, (string) ($member['image']['alt'] ?? '')];
};
// EA_COMPONENT_PARAMETER_UPGRADE_V2: optional, allowlisted card controls.
$eaCardClasses = '';
if (in_array($ctx['variant'], ['grid'], true)) {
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
if (in_array($ctx['variant'], ['grid'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-lift', 'hover-shadow', 'hover-outline'], true)) {
    $eaHoverClasses .= ' ea-cardhover-' . $eaHoverValue;
}
?>
<div class="cms-team cms-team--<?= $e($variant) ?><?= $e($eaCardClasses) ?><?= $e($eaHoverClasses) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-team__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-team__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>

    <?php if ($variant === 'editorial'): ?>
        <ol class="cms-team__editorial">
            <?php foreach ($members as $index => $member): ?>
                <li class="cms-team__row">
                    <span class="cms-team__index" aria-hidden="true"><?= $e(sprintf('%02d', $index + 1)) ?></span>
                    <div>
                        <h3 class="cms-team__name"><?php if (!empty($member['href'])): ?><a href="<?= $e($member['href']) ?>"><?= $e($member['name'] ?? '') ?></a><?php else: ?><?= $e($member['name'] ?? '') ?><?php endif; ?></h3>
                        <?php if (!empty($member['role'])): ?><p class="cms-team__role"><?= $e($member['role']) ?></p><?php endif; ?>
                        <?php if (!empty($member['bio'])): ?><p class="cms-team__bio"><?= $e($member['bio']) ?></p><?php endif; ?>
                    </div>
                </li>
            <?php endforeach; ?>
        </ol>
    <?php elseif ($variant === 'spotlight'): ?>
        <div class="cms-team__spotlight">
            <?php if (!empty($members[0])): ?>
                <?php [$image, $alt] = $media($members[0]); ?>
                <div class="cms-team__lead">
                    <?php if ($image !== null): ?><?= Partial::figure($image, $alt, 'cms-team__figure', true) ?><?php endif; ?>
                    <div class="cms-team__lead-copy">
                        <h3 class="cms-team__name"><?php if (!empty($members[0]['href'])): ?><a href="<?= $e($members[0]['href']) ?>"><?= $e($members[0]['name'] ?? '') ?></a><?php else: ?><?= $e($members[0]['name'] ?? '') ?><?php endif; ?></h3>
                        <?php if (!empty($members[0]['role'])): ?><p class="cms-team__role"><?= $e($members[0]['role']) ?></p><?php endif; ?>
                        <?php if (!empty($members[0]['bio'])): ?><p class="cms-team__bio"><?= $e($members[0]['bio']) ?></p><?php endif; ?>
                    </div>
                </div>
            <?php endif; ?>
            <?php if (count($members) > 1): ?><ul class="cms-team__mini">
                <?php foreach (array_slice($members, 1) as $member): ?>
                    <?php [$image, $alt] = $media($member); ?>
                    <li>
                        <?php if ($image !== null): ?><span class="cms-team__mini-media"><?= Partial::figure($image, $alt, 'cms-team__avatar') ?></span><?php endif; ?>
                        <span>
                            <span class="cms-team__mini-name"><?php if (!empty($member['href'])): ?><a href="<?= $e($member['href']) ?>"><?= $e($member['name'] ?? '') ?></a><?php else: ?><?= $e($member['name'] ?? '') ?><?php endif; ?></span>
                            <?php if (!empty($member['role'])): ?><span class="cms-team__role"><?= $e($member['role']) ?></span><?php endif; ?>
                            <?php if (!empty($member['bio'])): ?><span class="cms-team__bio"><?= $e($member['bio']) ?></span><?php endif; ?>
                        </span>
                    </li>
                <?php endforeach; ?>
            </ul><?php endif; ?>
        </div>
    <?php elseif ($variant === 'list'): ?>
        <ul class="cms-team__list">
            <?php foreach ($members as $member): ?>
                <?php [$image, $alt] = $media($member); ?>
                <li class="cms-team__item">
                    <?php if ($image !== null): ?><span class="cms-team__thumb"><?= Partial::figure($image, $alt, 'cms-team__figure') ?></span><?php endif; ?>
                    <div class="cms-team__copy">
                        <h3 class="cms-team__name"><?= $e($member['name'] ?? '') ?></h3>
                        <?php if (!empty($member['role'])): ?><p class="cms-team__role"><?= $e($member['role']) ?></p><?php endif; ?>
                        <?php if (!empty($member['bio'])): ?><p class="cms-team__bio"><?= $e($member['bio']) ?></p><?php endif; ?>
                    </div>
                    <?php if (!empty($member['href'])): ?><a class="cms-team__link" href="<?= $e($member['href']) ?>"><?= $locale === 'fa' ? 'مشاهده پروفایل' : 'View profile' ?></a><?php endif; ?>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php else: ?>
        <ul class="cms-team__grid">
            <?php foreach ($members as $member): ?>
                <?php [$image, $alt] = $media($member); ?>
                <li class="cms-team__card">
                    <?php if ($image !== null): ?><?= Partial::figure($image, $alt, 'cms-team__figure') ?><?php endif; ?>
                    <div class="cms-team__card-copy">
                        <h3 class="cms-team__name"><?php if (!empty($member['href'])): ?><a href="<?= $e($member['href']) ?>"><?= $e($member['name'] ?? '') ?></a><?php else: ?><?= $e($member['name'] ?? '') ?><?php endif; ?></h3>
                        <?php if (!empty($member['role'])): ?><p class="cms-team__role"><?= $e($member['role']) ?></p><?php endif; ?>
                        <?php if (!empty($member['bio'])): ?><p class="cms-team__bio"><?= $e($member['bio']) ?></p><?php endif; ?>
                    </div>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
</div>
