<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$text = static fn(string $k): string => is_string($p[$k] ?? null) ? trim($p[$k]) : '';
$modes = [
    'percentage-of' => [['مقدار پایه','درصد','مقدار درصد'], ['Base value','Percentage','Percentage amount']],
    'discount-price' => [['قیمت اولیه','درصد تخفیف','قیمت پس از تخفیف'], ['Original price','Discount (%)','Discounted price']],
    'multiply-values' => [['مقدار اول','مقدار دوم','حاصل ضرب'], ['First value','Second value','Product']],
    'average-values' => [['مقدار اول','مقدار دوم','میانگین'], ['First value','Second value','Average']],
];
$mode = $text('calcOperation'); if (!isset($modes[$mode])) $mode = 'percentage-of';
$labels = $modes[$mode][$fa ? 0 : 1];
$heading = $text('heading'); $intro = $text('intro'); $note = $text('note'); $unit = $text('unit');
$v = $ctx['variant'] === 'calculator-inline' ? 'inline' : 'card';
?>
<section class="ea-calculator ea-calculator--<?= $v ?>" data-ea-calculator data-operation="<?= $e($mode) ?>" data-unit="<?= $e($unit) ?>" aria-label="<?= $e($heading ?: ($fa ? 'ماشین‌حساب' : 'Calculator')) ?>">
    <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
    <?php if ($intro !== ''): ?><p class="ea-calculator__intro"><?= nl2br($e($intro)) ?></p><?php endif; ?>
    <div class="ea-calculator__layout">
        <div class="ea-calculator__inputs">
            <?php foreach (['calcValueA','calcValueB'] as $i=>$key): ?>
            <label class="ea-calculator__field"><span><?= $e($labels[$i]) ?></span><input type="text" inputmode="decimal" maxlength="24" dir="ltr" autocomplete="off" data-value="<?= $i === 0 ? 'a' : 'b' ?>" value="<?= $e($text($key)) ?>" disabled></label>
            <?php endforeach; ?>
            <button type="button" class="ea-calculator__reset" data-reset disabled><?= $fa ? 'بازنشانی مقادیر' : 'Reset values' ?></button>
        </div>
        <div class="ea-calculator__result">
            <span><?= $e($labels[2]) ?></span>
            <output data-result aria-live="polite">—</output>
            <p data-message role="status"><?= $fa ? 'برای محاسبه، اجرای JavaScript لازم است.' : 'JavaScript is required for calculation.' ?></p>
        </div>
    </div>
    <?php if ($note !== ''): ?><p class="ea-calculator__note"><?= nl2br($e($note)) ?></p><?php endif; ?>
</section>
