<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props'];
$e = $ctx['e'];
$rich = $ctx['rich'];
$image = isset($p['image']['id']) ? $ctx['media']($p['image']['id']) : null;
$alt = (string) ($p['image']['alt'] ?? '');

// EA_COMPONENT_PARAMETER_UPGRADE_V1: optional visual controls.
$visual = static function (string $key, array $allowed, string $fallback) use ($p): string {
    $value = $p[$key] ?? $fallback;
    return is_string($value) && in_array($value, $allowed, true) ? $value : $fallback;
};
$size = $visual('mediaTextImageSize', ['balanced', 'compact', 'large', 'full'], 'balanced');
$aspect = $visual('mediaTextImageAspect', ['landscape', 'wide', 'square', 'portrait'], 'landscape');
$fit = $visual('mediaTextImageFit', ['cover', 'contain'], 'cover');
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
foreach (['buttonSize' => ['btn-small', 'btn-medium', 'btn-large'], 'buttonShape' => ['btn-square', 'btn-rounded', 'btn-pill'], 'buttonWidth' => ['btn-full'], 'buttonAlign' => ['btn-start', 'btn-center', 'btn-end'], 'buttonPrimaryStyle' => ['btn-solid', 'btn-outline']] as $eaKey => $eaChoices) {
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
if (in_array($ctx['variant'], ['image-start', 'image-end', 'image-right', 'image-left'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-lift', 'hover-shadow', 'hover-brightness'], true)) {
    $eaHoverClasses .= ' ea-buttonhover-' . $eaHoverValue;
}
$eaHoverValue = $p['imageHover'] ?? null;
if (in_array($ctx['variant'], ['image-start', 'image-end', 'image-right', 'image-left'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-zoom', 'hover-brightness'], true)) {
    $eaHoverClasses .= ' ea-imagehover-' . $eaHoverValue;
}
?>
<div class="cms-media-text cms-media-text--<?= $e($ctx['variant']) ?> cms-media-text--size-<?= $e($size) ?> cms-media-text--aspect-<?= $e($aspect) ?> cms-media-text--fit-<?= $e($fit) ?><?= $e($eaTypeClasses) ?><?= $e($eaSurfaceClasses) ?><?= $e($eaPanelClasses) ?><?= $e($eaHoverClasses) ?>">
    <div class="cms-media-text__media"><?= Partial::figure($image, $alt, 'cms-media-text__figure') ?></div>
    <div class="cms-media-text__body">
        <?= Partial::heading($ctx['headingLevel'], (string) $p['heading']) ?>
        <?php if (!empty($p['body'])): ?><div class="cms-richtext"><?= $rich((string) $p['body']) ?></div><?php endif; ?>
        <?php if (!empty($p['cta'])): ?><div class="cms-actions<?= $e($eaButtonClasses) ?>"><?= Partial::button($p['cta'], 'primary') ?></div><?php endif; ?>
    </div>
</div>
