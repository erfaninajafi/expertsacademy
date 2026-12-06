<?php
/** @var array $ctx */
require_once dirname(__DIR__, 2) . '/Forms/FormSupport.php';
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$uid = 'land-' . $ctx['uid'];
$image = isset($p['image']['id']) ? $ctx['media']($p['image']['id']) : null;
$alt = (string) ($p['image']['alt'] ?? '');
// EA_LANDING_MEDIA_LAYOUT_V1: use only known enums in HTML classes.
$landingSize = (string) ($p['landingImageSize'] ?? 'default');
$landingSize = in_array($landingSize, ['default', 'small', 'medium', 'large', 'extra-large', 'full'], true) ? $landingSize : 'default';
$landingAspect = (string) ($p['landingImageAspect'] ?? 'default');
$landingAspect = in_array($landingAspect, ['default', 'landscape', 'wide', 'square', 'portrait'], true) ? $landingAspect : 'default';
$landingFit = (string) ($p['landingImageFit'] ?? 'cover');
$landingFit = in_array($landingFit, ['cover', 'contain'], true) ? $landingFit : 'cover';
$landingTitle = (string) ($p['landingTitleSize'] ?? 'default');
$landingTitle = in_array($landingTitle, ['default', 'comfortable', 'compact'], true) ? $landingTitle : 'default';
$landingConfigured = $landingSize !== 'default' || $landingAspect !== 'default' || $landingFit !== 'cover' || $landingTitle !== 'default';
$bullets = is_array($p['bullets'] ?? null) ? $p['bullets'] : [];
?>
<div class="cms-landing cms-landing--<?= $e($variant) ?><?= $landingConfigured ? ' cms-landing--media-configured' : '' ?> cms-landing--image-<?= $e($landingSize) ?> cms-landing--aspect-<?= $e($landingAspect) ?> cms-landing--fit-<?= $e($landingFit) ?> cms-landing--title-<?= $e($landingTitle) ?>">
    <div class="cms-landing__copy">
        <?php if (!empty($p['eyebrow'])): ?><p class="cms-eyebrow"><?= $e($p['eyebrow']) ?></p><?php endif; ?>
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-landing__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['lead'])): ?><p class="cms-landing__lead"><?= nl2br($e($p['lead'])) ?></p><?php endif; ?>
        <?php if ($bullets): ?><ul class="cms-landing__bullets"><?php foreach ($bullets as $bullet): ?><li><?= $e($bullet['text'] ?? '') ?></li><?php endforeach; ?></ul><?php endif; ?>
        <?php if (!empty($p['primaryCta']['label']) && $variant !== 'waitlist'): ?>
            <div class="cms-actions">
                <?= Partial::button($p['primaryCta']) ?>
                <?php if (!empty($p['secondaryCta']['label'])): ?><?= Partial::button($p['secondaryCta'], 'ghost') ?><?php endif; ?>
            </div>
        <?php endif; ?>
    </div>

    <?php if (in_array($variant, ['waitlist', 'form-first'], true)): ?>
        <form class="cms-landing__form" method="post" action="<?= $e(\ExpertsAcademy\Studio\Forms\FormSupport::endpoint()) ?>">
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::hidden('landing', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::status('landing', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::previewNotice((string) ($ctx['locale'] ?? 'fa')) ?>
            <label class="sr-only" for="<?= $e($uid) ?>-email">Email address</label>
            <input id="<?= $e($uid) ?>-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com">
            <?= \ExpertsAcademy\Studio\Forms\FormSupport::consent((string) ($ctx['locale'] ?? 'fa')) ?>
            <button class="cms-button cms-button--primary" type="submit" <?= \ExpertsAcademy\Studio\Forms\FormSupport::isPreview() ? 'disabled title="Preview mode"' : '' ?>><?= $e($p['primaryCta']['label'] ?? 'Join the list') ?></button>
        </form>
    <?php elseif ($variant === 'split-form'): ?>
        <form class="cms-landing__card" method="post" action="<?= $e(\ExpertsAcademy\Studio\Forms\FormSupport::endpoint()) ?>">
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::hidden('landing', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::status('landing', (string) ($ctx['locale'] ?? 'fa')) ?>
        <?= \ExpertsAcademy\Studio\Forms\FormSupport::previewNotice((string) ($ctx['locale'] ?? 'fa')) ?>
            <p class="cms-landing__card-title"><?= $e($p['secondaryCta']['label'] ?? 'Start an application') ?></p>
            <label for="<?= $e($uid) ?>-name">Name<input id="<?= $e($uid) ?>-name" name="name" type="text" required></label>
            <label for="<?= $e($uid) ?>-mail">Email<input id="<?= $e($uid) ?>-mail" name="email" type="email" required></label>
            <?= \ExpertsAcademy\Studio\Forms\FormSupport::consent((string) ($ctx['locale'] ?? 'fa')) ?>
            <button class="cms-button cms-button--primary" type="submit" <?= \ExpertsAcademy\Studio\Forms\FormSupport::isPreview() ? 'disabled title="Preview mode"' : '' ?>><?= $e($p['primaryCta']['label'] ?? 'Apply') ?></button>
        </form>
    <?php else: ?>
        <div class="cms-landing__media">
            <?= Partial::figure($image, $alt !== '' ? $alt : (string) ($p['heading'] ?? ''), 'cms-landing__figure', true) ?>
            <?php if ($variant === 'event'): ?>
                <span class="cms-landing__badge"><?= $e($p['eyebrow'] ?: 'Next cohort') ?></span>
            <?php endif; ?>
        </div>
    <?php endif; ?>
</div>
