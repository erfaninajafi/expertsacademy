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
// EA_COMPONENT_PARAMETER_UPGRADE_V3: explicit typography overrides; default preserves markup.
$eaTypeClasses = '';
foreach (['typeHeadingSize' => ['type-small', 'type-medium', 'type-large'], 'typeHeadingWeight' => ['type-normal', 'type-semibold', 'type-bold'], 'typeBodySize' => ['type-small', 'type-medium', 'type-large'], 'typeLineHeight' => ['type-tight', 'type-comfortable', 'type-relaxed'], 'typeReadingWidth' => ['type-narrow', 'type-standard', 'type-wide']] as $eaKey => $eaChoices) {
    $eaValue = $p[$eaKey] ?? null;
    if (is_string($eaValue) && in_array($eaValue, $eaChoices, true)) {
        $eaTypeClasses .= ' ea-' . strtolower($eaKey) . '-' . $eaValue;
    }
}
// EA_COMPONENT_PARAMETER_UPGRADE_V4: opt-in classes on CTA link groups only.
$eaButtonClasses = '';
foreach (['buttonSize' => ['btn-small', 'btn-medium', 'btn-large'], 'buttonShape' => ['btn-square', 'btn-rounded', 'btn-pill'], 'buttonWidth' => ['btn-full'], 'buttonAlign' => ['btn-start', 'btn-center', 'btn-end'], 'buttonPrimaryStyle' => ['btn-solid', 'btn-outline'], 'buttonSecondaryStyle' => ['btn-solid', 'btn-outline']] as $eaKey => $eaChoices) {
    $eaValue = $p[$eaKey] ?? null;
    if (is_string($eaValue) && in_array($eaValue, $eaChoices, true)) {
        $eaButtonClasses .= ' ea-' . strtolower($eaKey) . '-' . $eaValue;
    }
}
// EA_COMPONENT_PARAMETER_UPGRADE_V5: opt-in, allowlisted surface controls.
$eaSurfaceClasses = '';
$eaPreset = $p['surfacePreset'] ?? null;
if (is_string($eaPreset) && in_array($eaPreset, ['surface-light', 'surface-soft', 'surface-gradient', 'surface-dark'], true)) {
    $eaSurfaceClasses = ' ea-' . $eaPreset;
    if (($p['surfaceText'] ?? null) === 'surface-strong') {
        $eaSurfaceClasses .= ' ea-surface-strong';
    }
}
// EA_COMPONENT_PARAMETER_UPGRADE_V6: optional allowlisted frame controls.
$eaPanelClasses = '';
foreach (['panelBorder' => ['panel-border-none', 'panel-border-line', 'panel-border-accent'], 'panelRadius' => ['panel-radius-none', 'panel-radius-small', 'panel-radius-medium', 'panel-radius-large'], 'panelShadow' => ['panel-shadow-none', 'panel-shadow-soft', 'panel-shadow-strong'], 'panelPadding' => ['panel-pad-none', 'panel-pad-small', 'panel-pad-medium', 'panel-pad-large'], 'panelMargin' => ['panel-margin-none', 'panel-margin-small', 'panel-margin-medium', 'panel-margin-large']] as $eaKey => $eaOptions) {
    $eaValue = $p[$eaKey] ?? null;
    if (is_string($eaValue) && in_array($eaValue, $eaOptions, true)) {
        $eaPanelClasses .= ' ea-' . $eaValue;
    }
}
// EA_COMPONENT_PARAMETER_UPGRADE_V12: opt-in, allowlisted hover classes.
$eaHoverClasses = '';
$eaHoverValue = $p['buttonHover'] ?? null;
if (in_array($ctx['variant'], ['editorial', 'split', 'centered'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-lift', 'hover-shadow', 'hover-brightness'], true)) {
    $eaHoverClasses .= ' ea-buttonhover-' . $eaHoverValue;
}
$eaHoverValue = $p['imageHover'] ?? null;
if (in_array($ctx['variant'], ['editorial', 'split', 'centered'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-zoom', 'hover-brightness'], true)) {
    $eaHoverClasses .= ' ea-imagehover-' . $eaHoverValue;
}
?>
<div class="cms-hero cms-hero--<?= $e($variant) ?> cms-hero--image-<?= $e($heroSize) ?> cms-hero--aspect-<?= $e($heroAspect) ?> cms-hero--fit-<?= $e($heroFit) ?><?= $heroCustom ? ' cms-hero--custom-image' : '' ?><?= $e($eaTypeClasses) ?><?= $e($eaSurfaceClasses) ?><?= $e($eaPanelClasses) ?><?= $e($eaHoverClasses) ?>">
    <div class="cms-hero__body">
        <?php if (!empty($p['eyebrow'])): ?><p class="cms-eyebrow"><?= $e($p['eyebrow']) ?></p><?php endif; ?>
        <<?= $tag ?> class="cms-display"><?= $e($p['heading']) ?></<?= $tag ?>>
        <?php if (!empty($p['lead'])): ?><p class="cms-lead"><?= nl2br($e($p['lead'])) ?></p><?php endif; ?>
        <?php if (!empty($p['primaryCta']) || !empty($p['secondaryCta'])): ?>
            <div class="cms-actions<?= $e($eaButtonClasses) ?>">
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
