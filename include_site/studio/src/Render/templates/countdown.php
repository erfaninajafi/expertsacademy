<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$text = static fn(string $k): string => is_string($p[$k] ?? null) ? trim($p[$k]) : '';
$date = $text('countdownDate'); $time = $text('countdownTime'); $offset = $text('countdownOffset');
$target = null;
if (preg_match('~\A(?:19[7-9][0-9]|20[0-9]{2}|21[0-9]{2})-\d{2}-\d{2}\z~D', $date)
    && preg_match('~\A(?:[01]\d|2[0-3]):[0-5]\d\z~D', $time)
    && preg_match('~\A[+-](?:(?:0\d|1[0-3]):(?:00|15|30|45)|14:00)\z~D', $offset)) {
    $raw = $date . 'T' . $time . $offset;
    $parsed = \DateTimeImmutable::createFromFormat('!Y-m-d\TH:iP', $raw);
    if ($parsed !== false && $parsed->format('Y-m-d\TH:iP') === $raw) $target = $parsed;
}
$heading = $text('heading'); $intro = $text('intro');
$expired = $text('expiredText') ?: ($fa ? 'زمان تعیین‌شده به پایان رسیده است.' : 'The scheduled time has passed.');
$variant = $ctx['variant'] === 'countdown-compact' ? 'compact' : 'cards';
?>
<section class="ea-countdown ea-countdown--<?= $variant ?>" data-ea-countdown <?= $target ? 'data-target="' . $e((string)$target->getTimestamp()) . '"' : '' ?> data-expired="<?= $e($expired) ?>" aria-label="<?= $e($heading ?: ($fa ? 'شمارش معکوس' : 'Countdown')) ?>">
    <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
    <?php if ($intro !== ''): ?><p class="ea-countdown__intro"><?= nl2br($e($intro)) ?></p><?php endif; ?>
    <?php if ($target): ?>
        <p class="ea-countdown__date"><?= $fa ? 'زمان رویداد (میلادی):' : 'Event time:' ?> <time dir="ltr" datetime="<?= $e($target->format(DATE_ATOM)) ?>"><?= $e($target->format('Y-m-d H:i P')) ?></time></p>
        <div class="ea-countdown__digits" role="timer" aria-live="off" hidden>
            <?php foreach (['days'=>['روز','Days'],'hours'=>['ساعت','Hours'],'minutes'=>['دقیقه','Minutes'],'seconds'=>['ثانیه','Seconds']] as $key=>$labels): ?>
                <div class="ea-countdown__cell"><strong data-part="<?= $key ?>">—</strong><span><?= $fa ? $labels[0] : $labels[1] ?></span></div>
            <?php endforeach; ?>
        </div>
        <p class="ea-countdown__status" data-status role="status"><?= $fa ? 'تاریخ رویداد در بالا درج شده است.' : 'The event date is shown above.' ?></p>
    <?php else: ?><p class="ea-countdown__status"><?= $fa ? 'تاریخ، ساعت و اختلاف زمانی معتبر را در تنظیمات وارد کنید.' : 'Set a valid date, time and UTC offset in the settings.' ?></p><?php endif; ?>
    <?php if (is_array($p['primaryCta'] ?? null) && !empty($p['primaryCta']['label']) && !empty($p['primaryCta']['href'])): ?><div class="ea-countdown__action"><?= Partial::button($p['primaryCta'], 'primary') ?></div><?php endif; ?>
</section>
