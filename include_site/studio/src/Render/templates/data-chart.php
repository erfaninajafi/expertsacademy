<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$v = $ctx['variant'] === 'vertical' ? 'vertical' : 'horizontal';
$heading = is_string($p['heading'] ?? null) ? trim($p['heading']) : '';
$unit = is_string($p['unit'] ?? null) ? trim($p['unit']) : '';
$note = is_string($p['note'] ?? null) ? trim($p['note']) : '';
$input = is_array($p['items'] ?? null) ? $p['items'] : [];
$digits = ['۰'=>'0','۱'=>'1','۲'=>'2','۳'=>'3','۴'=>'4','۵'=>'5','۶'=>'6','۷'=>'7','۸'=>'8','۹'=>'9','٠'=>'0','١'=>'1','٢'=>'2','٣'=>'3','٤'=>'4','٥'=>'5','٦'=>'6','٧'=>'7','٨'=>'8','٩'=>'9','٫'=>'.'];
$rows = []; $max = 0.0; $invalid = max(0, count($input) - 8);
foreach (array_slice($input, 0, 8) as $item) {
    if (!is_array($item) || !is_string($item['label'] ?? null) || !is_string($item['value'] ?? null)) { $invalid++; continue; }
    $label = trim($item['label']); $raw = strtr(trim($item['value']), $digits);
    // Reject malformed, negative, grouped or unbounded numbers rather than silently changing them.
    if ($label === '' || !preg_match('/\A[0-9]{1,9}(?:\.[0-9]{1,6})?\z/D', $raw)) { $invalid++; continue; }
    $value = (float)$raw;
    $max = max($max, $value);
    $rows[] = ['label'=>$label, 'value'=>$value, 'display'=>$item['value']];
}
$scale = $max > 0 ? $max : 1;
?>
<figure class="ea-data-chart ea-data-chart--<?= $e($v) ?>" aria-label="<?= $e($heading !== '' ? $heading : ($fa ? 'نمودار داده‌ها' : 'Data chart')) ?>">
    <figcaption class="ea-data-chart__header">
        <p class="ea-data-chart__eyebrow"><?= $fa ? 'نمایش داده‌ها' : 'DATA VISUALIZATION' ?></p>
        <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
        <?php if ($unit !== ''): ?><p class="ea-data-chart__unit"><?= $fa ? 'واحد: ' : 'Unit: ' ?><?= $e($unit) ?></p><?php endif; ?>
    </figcaption>
    <?php if ($rows): ?>
    <ul class="ea-data-chart__rows ea-data-chart__rows--<?= count($rows) ?>" style="--ea-chart-count:<?= count($rows) ?>">
      <?php foreach ($rows as $row): $share = number_format(100 * $row['value'] / $scale, 8, '.', ''); ?>
      <li class="ea-data-chart__row">
        <span class="ea-data-chart__label"><?= $e($row['label']) ?></span>
        <bdi class="ea-data-chart__value"><?= $e(trim($row['display'])) ?></bdi>
        <span class="ea-data-chart__track" aria-hidden="true"><span class="ea-data-chart__bar" style="--ea-bar-share:<?= $share ?>%"></span></span>
      </li>
      <?php endforeach; ?>
    </ul>
    <p class="ea-data-chart__scale"><?= $fa ? 'مقیاس از صفر تا بیشترین مقدار نمایش داده‌شده است.' : 'Scale starts at zero and ends at the largest displayed value.' ?></p>
    <?php else: ?><p class="ea-data-chart__empty"><?= $fa ? 'هنوز داده معتبر وارد نشده است.' : 'No valid data has been entered yet.' ?></p><?php endif; ?>
    <?php if ($invalid): ?><p class="ea-data-chart__warning"><?= $fa ? 'برخی ردیف‌ها به دلیل مقدار نامعتبر یا بیش از ظرفیت نمودار نمایش داده نشده‌اند.' : 'Some entries are not shown because their values are invalid or the chart limit was exceeded.' ?></p><?php endif; ?>
    <?php if ($note !== ''): ?><p class="ea-data-chart__note"><?= nl2br($e($note)) ?></p><?php endif; ?>
</figure>
