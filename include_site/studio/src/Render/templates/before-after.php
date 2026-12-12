<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$text = static fn(string $k): string => is_string($p[$k] ?? null) ? trim($p[$k]) : '';
$heading = $text('heading'); $intro = $text('intro'); $note = $text('note');
$beforeLabel = $text('beforeLabel') ?: ($fa ? 'قبل' : 'Before');
$afterLabel = $text('afterLabel') ?: ($fa ? 'بعد' : 'After');
$resolve = static function(string $k) use ($p, $ctx): array {
    $ref = is_array($p[$k] ?? null) ? $p[$k] : [];
    return [is_string($ref['id'] ?? null) && $ref['id'] !== '' ? $ctx['media']($ref['id']) : null, is_string($ref['alt'] ?? null) ? $ref['alt'] : ''];
};
[$before, $beforeAlt] = $resolve('beforeImage'); [$after, $afterAlt] = $resolve('afterImage');
$toggle = $ctx['variant'] === 'image-toggle' && $before && $after;
$uid = 'ea-compare-' . substr(hash('sha256', (string)($ctx['uid'] ?? '')), 0, 20);
?>
<section class="ea-compare<?= $toggle ? ' ea-compare--toggle' : ' ea-compare--pair' ?>" aria-label="<?= $e($heading !== '' ? $heading : ($fa ? 'مقایسه تصاویر' : 'Image comparison')) ?>">
    <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
    <?php if ($intro !== ''): ?><p class="ea-compare__intro"><?= nl2br($e($intro)) ?></p><?php endif; ?>
    <fieldset class="ea-compare__fieldset">
        <legend class="ea-compare__legend"><?= $fa ? 'مقایسه تصاویر' : 'Image comparison' ?></legend>
        <?php if ($toggle): ?>
        <input class="ea-compare__radio ea-compare__radio--before" type="radio" name="<?= $e($uid) ?>" id="<?= $e($uid . '-before') ?>" checked>
        <label class="ea-compare__switch" for="<?= $e($uid . '-before') ?>"><?= $e($beforeLabel) ?></label>
        <input class="ea-compare__radio ea-compare__radio--after" type="radio" name="<?= $e($uid) ?>" id="<?= $e($uid . '-after') ?>">
        <label class="ea-compare__switch" for="<?= $e($uid . '-after') ?>"><?= $e($afterLabel) ?></label>
        <?php endif; ?>
        <div class="ea-compare__images">
            <?php foreach ([['before', $before, $beforeAlt, $beforeLabel], ['after', $after, $afterAlt, $afterLabel]] as [$side, $image, $alt, $label]): ?>
            <div class="ea-compare__item ea-compare__item--<?= $side ?>">
                <div class="ea-compare__label"><?= $e($label) ?></div>
                <?php if ($image): ?><?= Partial::figure($image, $alt, 'ea-compare__figure') ?>
                <?php else: ?><p class="ea-compare__empty"><?= $fa ? 'تصویر هنوز اضافه نشده است.' : 'Image has not been added.' ?></p><?php endif; ?>
            </div>
            <?php endforeach; ?>
        </div>
    </fieldset>
    <?php if ($note !== ''): ?><p class="ea-compare__note"><?= nl2br($e($note)) ?></p><?php endif; ?>
</section>
