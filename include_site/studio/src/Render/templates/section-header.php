<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
// EA_COMPONENT_PARAMETER_UPGRADE_V3: explicit typography overrides; default preserves markup.
$eaTypeClasses = '';
foreach (['typeHeadingSize' => ['type-small', 'type-medium', 'type-large'], 'typeHeadingWeight' => ['type-normal', 'type-semibold', 'type-bold'], 'typeBodySize' => ['type-small', 'type-medium', 'type-large'], 'typeLineHeight' => ['type-tight', 'type-comfortable', 'type-relaxed'], 'typeReadingWidth' => ['type-narrow', 'type-standard', 'type-wide']] as $eaKey => $eaChoices) {
    $eaValue = $p[$eaKey] ?? null;
    if (is_string($eaValue) && in_array($eaValue, $eaChoices, true)) {
        $eaTypeClasses .= ' ea-' . strtolower($eaKey) . '-' . $eaValue;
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
?>
<header class="cms-shead cms-shead--<?= $e($variant) ?><?= $e($eaTypeClasses) ?><?= $e($eaSurfaceClasses) ?><?= $e($eaPanelClasses) ?>">
    <?php if (in_array($variant, ['eyebrow', 'numbered'], true) && !empty($p['eyebrow'])): ?><p class="cms-eyebrow"><?= $e($p['eyebrow']) ?></p><?php endif; ?>
    <div class="cms-shead__row">
        <div class="cms-shead__copy">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-shead__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['lead'])): ?><p class="cms-shead__lead"><?= nl2br($e($p['lead'])) ?></p><?php endif; ?>
        </div>
        <?php if (!empty($p['cta']['label']) && in_array($variant, ['split', 'actions'], true)): ?>
            <div class="cms-shead__action"><?= Partial::button($p['cta'], 'ghost') ?></div>
        <?php endif; ?>
        <?php if (!empty($p['meta']) && in_array($variant, ['rule', 'numbered'], true)): ?><span class="cms-shead__meta"><?= $e($p['meta']) ?></span><?php endif; ?>
    </div>
</header>
