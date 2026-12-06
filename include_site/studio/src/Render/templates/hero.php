<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$image = isset($p['image']['id']) ? $ctx['media']($p['image']['id']) : null;
$alt = (string) ($p['image']['alt'] ?? '');
// EA_HERO_IMAGE_CONTROLS_V1: restrict class names to code-owned values, never user-authored CSS.
$heroSize = (string) ($p['imageSize'] ?? 'default');
$heroSize = in_array($heroSize, ['default', 'compact', 'balanced', 'large', 'dominant', 'full'], true) ? $heroSize : 'default';
$heroAspect = (string) ($p['imageAspect'] ?? 'default');
$heroAspect = in_array($heroAspect, ['default', 'landscape', 'wide', 'square', 'portrait'], true) ? $heroAspect : 'default';
$heroFit = (string) ($p['imageFit'] ?? 'cover');
$heroFit = in_array($heroFit, ['cover', 'contain'], true) ? $heroFit : 'cover';
$heroCustom = $heroSize !== 'default' || $heroAspect !== 'default' || $heroFit !== 'cover';
?>
<div class="cms-hero cms-hero--<?= $e($variant) ?> cms-hero--image-<?= $e($heroSize) ?> cms-hero--aspect-<?= $e($heroAspect) ?> cms-hero--fit-<?= $e($heroFit) ?><?= $heroCustom ? ' cms-hero--custom-image' : '' ?>">
    <div class="cms-hero__body">
        <?php if (!empty($p['eyebrow'])): ?><p class="cms-eyebrow"><?= $e($p['eyebrow']) ?></p><?php endif; ?>
        <<?= $tag ?> class="cms-display"><?= $e($p['heading']) ?></<?= $tag ?>>
        <?php if (!empty($p['lead'])): ?><p class="cms-lead"><?= nl2br($e($p['lead'])) ?></p><?php endif; ?>
        <?php if (!empty($p['primaryCta']) || !empty($p['secondaryCta'])): ?>
            <div class="cms-actions">
                <?= !empty($p['primaryCta']) ? Partial::button($p['primaryCta'], 'primary') : '' ?>
                <?= !empty($p['secondaryCta']) ? Partial::button($p['secondaryCta'], 'ghost') : '' ?>
            </div>
        <?php endif; ?>
    </div>
    <?php if ($variant !== 'centered'): ?>
        <div class="cms-hero__media"><?= Partial::figure($image, $alt, 'cms-hero__figure', true) ?></div>
    <?php elseif ($image !== null): ?>
        <div class="cms-hero__media cms-hero__media--wide"><?= Partial::figure($image, $alt, 'cms-hero__figure', true) ?></div>
    <?php endif; ?>
</div>
