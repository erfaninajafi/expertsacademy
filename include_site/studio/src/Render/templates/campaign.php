<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$image = isset($p['image']['id']) ? $ctx['media']($p['image']['id']) : null;
$alt = (string) ($p['image']['alt'] ?? '');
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
if (in_array($ctx['variant'], ['spotlight', 'split', 'banner'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-lift', 'hover-shadow', 'hover-brightness'], true)) {
    $eaHoverClasses .= ' ea-buttonhover-' . $eaHoverValue;
}
?>
<div class="cms-campaign cms-campaign--<?= $e($variant) ?><?= $image !== null && $variant !== 'banner' ? ' cms-campaign--has-media' : '' ?><?= $e($eaSurfaceClasses) ?><?= $e($eaPanelClasses) ?><?= $e($eaHoverClasses) ?>">
    <?php if ($image !== null): ?>
        <div class="cms-campaign__media"><?= Partial::figure($image, $alt, 'cms-campaign__figure', true) ?></div>
    <?php endif; ?>
    <div class="cms-campaign__copy">
        <?php if (!empty($p['eyebrow'])): ?><p class="cms-eyebrow"><?= $e($p['eyebrow']) ?></p><?php endif; ?>
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-campaign__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['lead'])): ?><p class="cms-campaign__lead"><?= nl2br($e($p['lead'])) ?></p><?php endif; ?>
        <?php if (!empty($p['proof'])): ?><p class="cms-campaign__proof"><?= $e($p['proof']) ?></p><?php endif; ?>
        <?php if (!empty($p['cta']['label'])): ?><div class="cms-actions<?= $e($eaButtonClasses) ?>"><?= Partial::button($p['cta']) ?></div><?php endif; ?>
    </div>
</div>
