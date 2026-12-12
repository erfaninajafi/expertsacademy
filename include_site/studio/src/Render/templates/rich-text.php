<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props'];
$e = $ctx['e'];
$rich = $ctx['rich'];
// EA_COMPONENT_PARAMETER_UPGRADE_V3: explicit typography overrides; default preserves markup.
$eaTypeClasses = '';
foreach (['typeHeadingSize' => ['type-small', 'type-medium', 'type-large'], 'typeHeadingWeight' => ['type-normal', 'type-semibold', 'type-bold'], 'typeBodySize' => ['type-small', 'type-medium', 'type-large'], 'typeLineHeight' => ['type-tight', 'type-comfortable', 'type-relaxed'], 'typeReadingWidth' => ['type-narrow', 'type-standard', 'type-wide']] as $eaKey => $eaChoices) {
    if ($eaKey === 'typeReadingWidth' && $ctx['variant'] === 'two-column') { continue; }
    $eaValue = $p[$eaKey] ?? null;
    if (is_string($eaValue) && in_array($eaValue, $eaChoices, true)) {
        $eaTypeClasses .= ' ea-' . strtolower($eaKey) . '-' . $eaValue;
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
?>
<div class="cms-prose cms-prose--<?= $e($ctx['variant']) ?><?= $e($eaTypeClasses) ?><?= $e($eaPanelClasses) ?>">
    <?php if (!empty($p['heading'])): ?><?= Partial::heading($ctx['headingLevel'], $p['heading']) ?><?php endif; ?>
    <div class="cms-richtext"><?= $rich((string) $p['body']) ?></div>
</div>
