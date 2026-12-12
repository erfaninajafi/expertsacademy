<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props'];
$e = $ctx['e'];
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
if (in_array($ctx['variant'], ['band', 'card'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-lift', 'hover-shadow', 'hover-brightness'], true)) {
    $eaHoverClasses .= ' ea-buttonhover-' . $eaHoverValue;
}
?>
<div class="cms-cta cms-cta--<?= $e($ctx['variant']) ?><?= $e($eaSurfaceClasses) ?><?= $e($eaPanelClasses) ?><?= $e($eaHoverClasses) ?>">
    <div class="cms-cta__body">
        <?= Partial::heading($ctx['headingLevel'], (string) $p['heading'], 'cms-heading cms-cta__heading') ?>
        <?php if (!empty($p['body'])): ?><p><?= nl2br($e($p['body'])) ?></p><?php endif; ?>
    </div>
    <div class="cms-cta__action<?= $e($eaButtonClasses) ?>"><?= Partial::button($p['primaryCta'], 'primary') ?></div>
</div>
