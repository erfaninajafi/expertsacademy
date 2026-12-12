<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$v = $ctx['variant'] === 'compact' ? 'compact' : 'card';
$text = static fn(string $k): string => is_string($p[$k] ?? null) ? trim($p[$k]) : '';
$heading = $text('heading'); $intro = $text('intro'); $url = $text('audioUrl'); $transcript = $text('transcript');
// Only direct HTTP(S) or root-relative audio URLs; never arbitrary embeds.
$path = $url !== '' ? parse_url($url, PHP_URL_PATH) : null;
$valid = is_string($path) && preg_match('~\.(?:mp3|wav|ogg|oga|m4a|aac|flac|opus)$~iD', $path) === 1
    && preg_match('~\A(?:https?://[^/\s?#]+/|/(?!/))~i', $url) === 1
    && !preg_match('~[\x00-\x20\x7f<>"\x27\\\\]~', $url);
$ref = is_array($p['image'] ?? null) ? $p['image'] : [];
$image = is_string($ref['id'] ?? null) && $ref['id'] !== '' ? $ctx['media']($ref['id']) : null;
$alt = is_string($ref['alt'] ?? null) ? $ref['alt'] : '';
?>
<div class="ea-audio ea-audio--<?= $e($v) ?><?= $image ? ' ea-audio--has-cover' : '' ?>">
    <?php if ($image): ?><?= Partial::figure($image, $alt, 'ea-audio__cover') ?><?php endif; ?>
    <div class="ea-audio__body">
        <p class="ea-audio__eyebrow"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 9v6m4-10v14m5-16v18m5-15v12m4-9v6"/></svg><?= $fa ? 'محتوای صوتی' : 'AUDIO' ?></p>
        <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
        <?php if ($intro !== ''): ?><p class="ea-audio__intro"><?= nl2br($e($intro)) ?></p><?php endif; ?>
        <?php if ($valid): ?>
        <audio class="ea-audio__player" controls preload="none" src="<?= $e($url) ?>" aria-label="<?= $e($heading !== '' ? $heading : ($fa ? 'پخش صوت' : 'Audio player')) ?>"><?= $fa ? 'مرورگر از پخش صوت پشتیبانی نمی‌کند.' : 'Your browser does not support audio.' ?></audio>
        <?php else: ?><p class="ea-audio__empty"><?= $url === '' ? ($fa ? 'فایل صوتی هنوز اضافه نشده است.' : 'No audio file has been added.') : ($fa ? 'آدرس مستقیم فایل صوتی معتبر نیست.' : 'The direct audio file URL is invalid.') ?></p><?php endif; ?>
        <?php if ($transcript !== ''): ?><details class="ea-audio__transcript"><summary><?= $fa ? 'متن کامل صوت' : 'Audio transcript' ?></summary><div><?= nl2br($e($transcript)) ?></div></details><?php endif; ?>
    </div>
</div>
