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
if ($ctx['variant'] === 'fullscreen-slider'):
    $fa = ($ctx['locale'] ?? 'fa') === 'fa';
    $count = count($items);
    $auto = $visual('sliderAutoplay', ['off','on'], 'off');
    $interval = $visual('sliderInterval', ['3','5','8','12'], '5');
?>
<div class="cms-fullslider" data-fullslider data-auto="<?= $e($auto) ?>" data-interval="<?= $e($interval) ?>" data-fit="<?= $e($fit) ?>" role="region" aria-label="<?= $fa ? 'اسلایدر تصاویر' : 'Image slider' ?>">
    <?php if (!empty($p['heading'])): ?><?= Partial::heading($ctx['headingLevel'], $p['heading']) ?><?php endif; ?>
    <div class="cms-fullslider__stage">
        <ul class="cms-fullslider__track" tabindex="0">
        <?php foreach ($items as $i => $item): ?>
            <li class="cms-fullslider__slide">
                <?= Partial::figure(isset($item['image']['id']) ? $ctx['media']($item['image']['id']) : null, (string) ($item['image']['alt'] ?? ''), 'cms-fullslider__image', $i === 0) ?>
                <?php if (!empty($item['caption'])): ?><span class="cms-fullslider__caption"><?= $e($item['caption']) ?></span><?php endif; ?>
            </li>
        <?php endforeach; ?>
        </ul>
        <?php if ($count > 1): ?>
        <div class="cms-fullslider__controls" hidden>
            <?php if ($visual('sliderArrows', ['on','off'], 'on') === 'on'): ?>
            <button type="button" data-step="-1" aria-label="<?= $fa ? 'تصویر قبلی' : 'Previous image' ?>"><?= $fa ? '›' : '‹' ?></button>
            <button type="button" data-step="1" aria-label="<?= $fa ? 'تصویر بعدی' : 'Next image' ?>"><?= $fa ? '‹' : '›' ?></button>
            <?php endif; ?>
            <?php if ($visual('sliderDots', ['on','off'], 'on') === 'on'): ?>
            <div class="cms-fullslider__dots"><?php for ($i=0; $i<$count; $i++): ?><button type="button" data-slide="<?= $i ?>" aria-label="<?= $fa ? 'تصویر ' : 'Image ' ?><?= $i+1 ?>">●</button><?php endfor; ?></div>
            <?php endif; ?>
            <?php if ($auto === 'on'): ?><button type="button" data-pause aria-label="<?= $fa ? 'توقف یا ادامه پخش' : 'Pause or resume autoplay' ?>" aria-pressed="false">Ⅱ</button><?php endif; ?>
        </div>
        <?php endif; ?>
    </div>
</div>
<?php return; endif; ?>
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
