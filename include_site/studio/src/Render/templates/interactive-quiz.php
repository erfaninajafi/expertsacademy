<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$str = static fn($v): string => is_string($v) ? trim($v) : '';
$heading = $str($p['heading'] ?? null); $intro = $str($p['intro'] ?? null);
$items = is_array($p['items'] ?? null) ? array_slice($p['items'], 0, 10) : [];
$uid = 'ea-edu-' . substr(hash('sha256', (string)($ctx['uid'] ?? '')), 0, 20);
?>
<section class="ea-edu ea-quiz<?= $ctx['variant'] === 'quiz-cards' ? ' ea-quiz--wide' : '' ?>" aria-label="<?= $e($heading !== '' ? $heading : ($fa ? 'خودآزمایی' : 'Practice quiz')) ?>">
    <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
    <?php if ($intro !== ''): ?><p class="ea-edu__intro"><?= nl2br($e($intro)) ?></p><?php endif; ?>
    <p class="ea-edu__hint"><?= $fa ? 'یک گزینه را انتخاب کنید. نتیجه فقط برای تمرین است و ذخیره نمی‌شود.' : 'Choose an answer. Feedback is for practice only; no result is saved.' ?></p>
    <div class="ea-quiz__list">
    <?php $count=0; foreach ($items as $item): if (!is_array($item)) continue; $q=$str($item['question'] ?? null); $opts=['A'=>$str($item['optionA'] ?? null),'B'=>$str($item['optionB'] ?? null),'C'=>$str($item['optionC'] ?? null)]; $correct=$str($item['correctOption'] ?? null); if ($q==='' || in_array('', $opts, true) || !isset($opts[$correct])) continue; ++$count; $name=$uid.'-q-'.$count; $ex=$str($item['explanation'] ?? null); ?>
        <fieldset class="ea-quiz__question">
            <legend><span class="ea-edu__number" aria-hidden="true"><?= $count ?></span> <?= $e($q) ?></legend>
            <?php foreach ($opts as $key=>$option): $id=$name.'-'.$key; $right=$key===$correct; ?>
            <div class="ea-quiz__choice">
                <input type="radio" name="<?= $e($name) ?>" id="<?= $e($id) ?>" value="<?= $key ?>">
                <label for="<?= $e($id) ?>"><span class="ea-quiz__letter" aria-hidden="true"><?= $key ?></span><?= $e($option) ?></label>
                <div class="ea-quiz__feedback <?= $right ? 'ea-quiz__feedback--correct' : 'ea-quiz__feedback--retry' ?>"><strong><?= $right ? ($fa ? 'پاسخ درست است.' : 'Correct answer.') : ($fa ? 'پاسخ درست نیست؛ دوباره تلاش کنید.' : 'Not quite; try again.') ?></strong><?php if ($right && $ex!==''): ?><p><?= nl2br($e($ex)) ?></p><?php endif; ?></div>
            </div>
            <?php endforeach; ?>
        </fieldset>
    <?php endforeach; ?>
    </div>
    <?php if (!$count): ?><p class="ea-edu__empty"><?= $fa ? 'هنوز محتوایی اضافه نشده است.' : 'No content has been added yet.' ?></p><?php endif; ?>
</section>
