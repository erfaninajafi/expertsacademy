<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$fa = ($ctx['locale'] ?? 'fa') === 'fa';
?>
<div class="cms-location cms-location--<?= $e($variant) ?>">
    <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-location__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
    <div class="cms-location__grid">
        <?php if (!empty($p['address']) || !empty($p['hours'])): ?>
        <div class="cms-location__block">
            <h3 class="cms-location__label"><?= $fa ? 'نشانی و ساعات مراجعه' : 'Address and opening hours' ?></h3>
            <?php if (!empty($p['address'])): ?><p class="cms-location__address"><?= nl2br($e($p['address'])) ?></p><?php endif; ?>
            <?php if (!empty($p['hours'])): ?><p class="cms-location__hours"><?= nl2br($e($p['hours'])) ?></p><?php endif; ?>
        </div>
        <?php endif; ?>
        <?php if (!empty($p['email']) || !empty($p['phone']) || !empty($p['note'])): ?>
        <div class="cms-location__block">
            <h3 class="cms-location__label"><?= $fa ? 'راه‌های ارتباطی' : 'Contact' ?></h3>
            <?php if (!empty($p['email'])): ?><p><a dir="ltr" href="mailto:<?= $e($p['email']) ?>"><?= $e($p['email']) ?></a></p><?php endif; ?>
            <?php if (!empty($p['phone'])): ?><p><a dir="ltr" href="tel:<?= $e(preg_replace('/[^0-9+]/', '', (string) $p['phone'])) ?>"><?= $e($p['phone']) ?></a></p><?php endif; ?>
            <?php if (!empty($p['note'])): ?><p class="cms-location__note"><?= nl2br($e($p['note'])) ?></p><?php endif; ?>
        </div>
        <?php endif; ?>
    </div>
</div>
