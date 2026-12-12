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
<section class="ea-edu ea-flash<?= $ctx['variant'] === 'flashcard-grid' ? ' ea-flash--wide' : '' ?>" aria-label="<?= $e($heading !== '' ? $heading : ($fa ? 'فلش کارت' : 'Flashcards')) ?>">
    <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
    <?php if ($intro !== ''): ?><p class="ea-edu__intro"><?= nl2br($e($intro)) ?></p><?php endif; ?>
    <div class="ea-edu__grid">
    <?php $count=0; foreach ($items as $item): if (!is_array($item)) continue; $q=$str($item['question'] ?? null); $a=$str($item['answer'] ?? null); if ($q==='' || $a==='') continue; ++$count; ?>
        <details class="ea-flash__card">
            <summary><span class="ea-edu__number" aria-hidden="true"><?= $count ?></span><span class="ea-flash__prompt"><?= $e($q) ?><small><span class="ea-flash__show"><?= $fa ? 'نمایش پاسخ' : 'Reveal answer' ?></span><span class="ea-flash__hide"><?= $fa ? 'پنهان کردن پاسخ' : 'Hide answer' ?></span></small></span><span class="ea-flash__plus" aria-hidden="true">+</span></summary>
            <div class="ea-flash__answer"><strong><?= $fa ? 'پاسخ' : 'Answer' ?></strong><p><?= nl2br($e($a)) ?></p></div>
        </details>
    <?php endforeach; ?>
    </div>
    <?php if (!$count): ?><p class="ea-edu__empty"><?= $fa ? 'هنوز محتوایی اضافه نشده است.' : 'No content has been added yet.' ?></p><?php endif; ?>
</section>
