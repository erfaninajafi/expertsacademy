<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props'];
$e = $ctx['e'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];

// EA_COMPONENT_PARAMETER_UPGRADE_V1: optional visual controls.
$visual = static function (string $key, array $allowed, string $fallback) use ($p): string {
    $value = $p[$key] ?? $fallback;
    return is_string($value) && in_array($value, $allowed, true) ? $value : $fallback;
};
$columns = $visual('galleryColumns', ['auto', '2', '3', '4'], 'auto');
$aspect = $visual('galleryImageAspect', ['landscape', 'wide', 'square', 'portrait'], 'landscape');
$fit = $visual('galleryImageFit', ['cover', 'contain'], 'cover');
// EA_COMPONENT_PARAMETER_UPGRADE_V12: opt-in, allowlisted hover classes.
$eaHoverClasses = '';
$eaHoverValue = $p['imageHover'] ?? null;
if (in_array($ctx['variant'], ['grid', 'strip'], true) && is_string($eaHoverValue) && in_array($eaHoverValue, ['hover-none', 'hover-zoom', 'hover-brightness'], true)) {
    $eaHoverClasses .= ' ea-imagehover-' . $eaHoverValue;
}
?>
<div class="cms-gallery cms-gallery--<?= $e($ctx['variant']) ?> cms-gallery--columns-<?= $e($columns) ?> cms-gallery--aspect-<?= $e($aspect) ?> cms-gallery--fit-<?= $e($fit) ?><?= $e($eaHoverClasses) ?>">
    <?php if (!empty($p['heading'])): ?><?= Partial::heading($ctx['headingLevel'], $p['heading']) ?><?php endif; ?>
    <ul class="cms-gallery__list"<?= $ctx['variant'] === 'strip' ? ' tabindex="0" aria-label="' . $e(($ctx['locale'] ?? 'fa') === 'fa' ? 'گالری تصاویر؛ پیمایش افقی' : 'Image gallery; horizontal scrolling') . '"' : '' ?>>
        <?php foreach ($items as $item):
            $image = isset($item['image']['id']) ? $ctx['media']($item['image']['id']) : null;
            $alt = (string) ($item['image']['alt'] ?? ''); ?>
            <li class="cms-gallery__item">
                <?= Partial::figure($image, $alt, 'cms-gallery__figure') ?>
                <?php if (!empty($item['caption'])): ?><span class="cms-gallery__caption"><?= $e($item['caption']) ?></span><?php endif; ?>
            </li>
        <?php endforeach; ?>
    </ul>
</div>
