<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$v = in_array($ctx['variant'], ['note','tip','caution'], true) ? $ctx['variant'] : 'note';
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$labels = $fa ? ['note'=>'یادداشت','tip'=>'نکته کاربردی','caution'=>'توجه'] : ['note'=>'Note','tip'=>'Tip','caution'=>'Important'];
$heading = is_string($p['heading'] ?? null) ? trim($p['heading']) : '';
$body = is_string($p['body'] ?? null) ? trim($p['body']) : '';
if ($heading === '' && $body === '') return;
?>
<aside class="ea-callout ea-callout--<?= $e($v) ?>" aria-label="<?= $e($labels[$v]) ?>">
    <span class="ea-callout__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" width="24" height="24">
        <?php if ($v === 'tip'): ?><path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-.7.6-1 1.2-1 2H9c0-.8-.3-1.4-1-2Z"/>
        <?php elseif ($v === 'caution'): ?><path d="M10.3 4.4 2.8 18a1.6 1.6 0 0 0 1.4 2.4h15.6a1.6 1.6 0 0 0 1.4-2.4L13.7 4.4a2 2 0 0 0-3.4 0Z M12 9v4m0 3.5h.01"/>
        <?php else: ?><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/><?php endif; ?>
      </svg>
    </span>
    <div class="ea-callout__copy">
      <p class="ea-callout__label"><?= $e($labels[$v]) ?></p>
      <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
      <?php if ($body !== ''): ?><p class="ea-callout__body"><?= nl2br($e($body)) ?></p><?php endif; ?>
    </div>
</aside>
