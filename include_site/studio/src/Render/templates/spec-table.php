<?php
/** @var array $ctx */
$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$fa = ($ctx['locale'] ?? 'en') === 'fa';
$tag = 'h' . $ctx['headingLevel'];
$items = is_array($p['items'] ?? null) ? $p['items'] : [];
?>
<div class="cms-spec cms-spec--<?= $e($variant) ?>">
    <?php if (!empty($p['heading']) || !empty($p['intro'])): ?>
        <header class="cms-spec__head">
            <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-spec__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
            <?php if (!empty($p['intro'])): ?><div class="cms-intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        </header>
    <?php endif; ?>

    <?php if ($variant === 'table'): ?>
        <div class="cms-spec__wrap" role="region" tabindex="0" aria-label="<?= $fa ? 'مشخصات' : 'Specification' ?>">
            <table class="cms-spec__table">
                <caption class="sr-only"><?= $e($p['heading'] ?? ($fa ? 'مشخصات' : 'Specification')) ?></caption>
                <tbody>
                    <?php foreach ($items as $item): ?>
                        <tr>
                            <th scope="row"><?= $e($item['label'] ?? '') ?></th>
                            <td>
                                <span class="cms-spec__value"><?= $e($item['value'] ?? '') ?></span>
                                <?php if (!empty($item['note'])): ?><span class="cms-spec__note"><?= $e($item['note']) ?></span><?php endif; ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php else: ?>
        <dl class="cms-spec__rows">
            <?php foreach ($items as $item): ?>
                <div class="cms-spec__row">
                    <dt><?= $e($item['label'] ?? '') ?></dt>
                    <dd>
                        <span class="cms-spec__value"><?= $e($item['value'] ?? '') ?></span>
                        <?php if (!empty($item['note'])): ?><span class="cms-spec__note"><?= $e($item['note']) ?></span><?php endif; ?>
                    </dd>
                </div>
            <?php endforeach; ?>
        </dl>
    <?php endif; ?>
</div>
