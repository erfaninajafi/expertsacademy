<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$fa = ($ctx['locale'] ?? 'fa') === 'fa';
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
?>
<div class="cms-jobs cms-jobs--<?= $e($variant) ?>">
    <header class="cms-jobs__head">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-jobs__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
    </header>
    <?php if ($variant === 'table'): ?>
        <div class="cms-jobs__wrap" tabindex="0" role="region" aria-label="<?= $fa ? 'جدول فرصت‌های شغلی' : 'Job openings table' ?>">
            <table class="cms-jobs__table">
                <caption class="sr-only"><?= $e(!empty($p['heading']) ? $p['heading'] : ($fa ? 'فرصت‌های شغلی' : 'Open roles')) ?></caption>
                <thead><tr><th scope="col"><?= $fa ? 'عنوان شغل' : 'Role' ?></th><th scope="col"><?= $fa ? 'محل کار' : 'Location' ?></th><th scope="col"><?= $fa ? 'نوع همکاری' : 'Type' ?></th><th scope="col"><?= $fa ? 'جزئیات' : 'Details' ?></th></tr></thead>
                <tbody>
                <?php foreach ($items as $item): ?>
                    <tr>
                        <th scope="row"><?= $e($item['title'] ?? '') ?><?php if (!empty($item['summary'])): ?><p class="cms-jobs__copy"><?= nl2br($e($item['summary'])) ?></p><?php endif; ?></th>
                        <td><?= $e($item['location'] ?? '') ?></td>
                        <td><?= $e($item['type'] ?? '') ?></td>
                        <td><?php if (!empty($item['href'])): ?><a href="<?= $e($item['href']) ?>"> <?= $fa ? 'مشاهده فرصت شغلی' : 'View role' ?></a><?php endif; ?></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php else: ?>
        <ul class="cms-jobs__list">
            <?php foreach ($items as $item): ?>
                <li class="cms-jobs__item">
                    <div class="cms-jobs__body">
                        <h3 class="cms-jobs__name"><?php if (!empty($item['href'])): ?><a href="<?= $e($item['href']) ?>"><?= $e($item['title'] ?? '') ?></a><?php else: ?><?= $e($item['title'] ?? '') ?><?php endif; ?></h3>
                        <?php if (!empty($item['summary'])): ?><p class="cms-jobs__copy"><?= $e($item['summary']) ?></p><?php endif; ?>
                    </div>
                    <div class="cms-jobs__meta">
                        <?php if (!empty($item['location'])): ?><span><?= $e($item['location']) ?></span><?php endif; ?>
                        <?php if (!empty($item['type'])): ?><span><?= $e($item['type']) ?></span><?php endif; ?>
                    </div>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
</div>
