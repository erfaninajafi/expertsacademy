<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$str = static fn($v): string => is_string($v) ? trim($v) : '';
$heading = $str($p['heading'] ?? null); $intro = $str($p['intro'] ?? null);
$items = is_array($p['items'] ?? null) ? array_slice($p['items'], 0, 12) : [];
$uid = 'ea-edu-' . substr(hash('sha256', (string)($ctx['uid'] ?? '')), 0, 20);
?>
<section class="ea-edu ea-objectives<?= $ctx['variant'] === 'objectives-grid' ? ' ea-objectives--wide' : '' ?>" aria-label="<?= $e($heading !== '' ? $heading : ($fa ? 'اهداف یادگیری' : 'Learning objectives')) ?>">
    <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
    <?php if ($intro !== ''): ?><p class="ea-edu__intro"><?= nl2br($e($intro)) ?></p><?php endif; ?>
    <ol class="ea-edu__grid ea-objectives__list">
    <?php $count=0; foreach ($items as $item): if (!is_array($item)) continue; $title=$str($item['title'] ?? null); if ($title==='') continue; ++$count; $desc=$str($item['description'] ?? null); $evidence=$str($item['evidence'] ?? null); $level=$str($item['skillLevel'] ?? null); ?>
        <li class="ea-objectives__card"><span class="ea-edu__number" aria-hidden="true"><?= $count ?></span><div class="ea-objectives__body"><?php if ($level!==''): ?><span class="ea-objectives__level"><?= $e($level) ?></span><?php endif; ?><strong><?= $e($title) ?></strong><?php if ($desc!==''): ?><p><?= nl2br($e($desc)) ?></p><?php endif; ?><?php if ($evidence!==''): ?><div class="ea-objectives__evidence"><span><?= $fa ? 'شاهد یادگیری' : 'Evidence of learning' ?></span><p><?= $e($evidence) ?></p></div><?php endif; ?></div></li>
    <?php endforeach; ?>
    </ol>
    <?php if (!$count): ?><p class="ea-edu__empty"><?= $fa ? 'هنوز محتوایی اضافه نشده است.' : 'No content has been added yet.' ?></p><?php endif; ?>
</section>
