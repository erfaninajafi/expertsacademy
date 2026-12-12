<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;

$p = $ctx['props'];
$e = $ctx['e'];
$variant = $ctx['variant'];
$tag = 'h' . $ctx['headingLevel'];
$poster = isset($p['poster']['id']) ? $ctx['media']($p['poster']['id']) : null;
$alt = (string) ($p['poster']['alt'] ?? '');
$href = trim((string) ($p['cta']['href'] ?? '#'));
$hasVideoLink = $href !== '' && $href !== '#';
$fa = ($ctx['locale'] ?? 'fa') === 'fa';
// EXA_VIDEO_NATIVE_PLAYER_PHASE2_V1: direct videos only; never inject arbitrary HTML or embeds.
$videoUrl = trim((string) ($p['videoUrl'] ?? ''));
$videoPath = $videoUrl !== '' ? parse_url($videoUrl, PHP_URL_PATH) : null;
$isDirectVideo = is_string($videoPath)
    && preg_match('~\.(?:mp4|webm)$~i', $videoPath) === 1
    && (preg_match('~\Ahttps?://[^/\s?#]+(?:/|$)~i', $videoUrl) === 1
        || preg_match('~\A/(?!/)~', $videoUrl) === 1)
    && preg_match('/[\x00-\x20\x7f]/', $videoUrl) !== 1;
$mime = is_string($videoPath) && preg_match('~\.webm$~i', $videoPath) === 1 ? 'video/webm' : 'video/mp4';
$posterUrl = is_array($poster) ? (string) ($poster['url'] ?? '') : '';
// EA_VIDEO_POSTER_32_256_V2_20261206: use a real generated JPEG, not #t=0.1.
$resolvedPosterUrl = $posterUrl !== '' ? $posterUrl
    : ($isDirectVideo ? (string) (\ExpertsAcademy\Studio\Repo\MediaRepository::posterForVideoUrl($videoUrl) ?? '') : '');
// EA_VIDEO_AUTO_FRAME_V1_20261206: when no poster image is supplied, preview the
// video's frame around 0.1 seconds. Preserve explicit posters and URL fragments.
// This also works inside previews that disallow JavaScript.
$autoFrameUrl = $videoUrl;
if ($isDirectVideo && $posterUrl === '' && strpos($autoFrameUrl, '#') === false) {
    $autoFrameUrl .= '#t=0.1';
}
?>
<div class="cms-video cms-video--<?= $e($variant) ?>">
    <?php if ($isDirectVideo): ?>
        <div class="cms-video__frame cms-video__native-frame">
            <video class="cms-video__native" controls playsinline preload="metadata"
                aria-label="<?= $e($p['heading'] ?? ($fa ? 'ویدئو' : 'Video')) ?>"
                <?= $resolvedPosterUrl !== '' ? 'poster="' . $e($resolvedPosterUrl) . '"' : '' ?>>
                <source src="<?= $e($videoUrl) ?>" type="<?= $mime ?>">
                <?= $e($fa ? 'مرورگر شما از پخش ویدئو پشتیبانی نمی‌کند.' : 'Your browser does not support HTML5 video.') ?>
            </video>
        </div>
    <?php elseif ($hasVideoLink): ?>
        <a class="cms-video__frame" href="<?= $e($href) ?>" aria-label="<?= $e($p['cta']['label'] ?? $p['heading'] ?? ($fa ? 'پخش ویدئو' : 'Play video')) ?>">
            <?= Partial::figure($poster, $alt !== '' ? $alt : (string) ($p['heading'] ?? ''), 'cms-video__poster', true) ?>
            <span class="cms-video__play" aria-hidden="true">▶</span>
            <?php if (!empty($p['duration'])): ?><span class="cms-video__duration"><?= $e($p['duration']) ?></span><?php endif; ?>
        </a>
    <?php else: ?>
        <div class="cms-video__frame">
            <?= Partial::figure($poster, $alt, 'cms-video__poster', true) ?>
            <span class="cms-video__unavailable"><?= $e($fa ? 'ویدئو هنوز اضافه نشده است.' : 'Video has not been added yet.') ?></span>
        </div>
    <?php endif; ?>
    <div class="cms-video__copy">
        <?php if (!empty($p['heading'])): ?><<?= $tag ?> class="cms-video__title"><?= $e($p['heading']) ?></<?= $tag ?>><?php endif; ?>
        <?php if (!empty($p['intro'])): ?><div class="cms-video__intro cms-richtext ea-rich-intro">
    <?php /* EA_RICHTEXT_INTRO_RENDER_SAFE_V1: sanitized HTML or escaped legacy plain text */ ?>
    <?php $eaIntroContent = (string) $p['intro']; ?>
    <?= preg_match('/\A\s*<(?:p|h2|h3|h4|ul|ol|blockquote|img|pre|hr|table)\b/i', $eaIntroContent) === 1
        ? \ExpertsAcademy\Studio\Sanitizer::richText($eaIntroContent)
        : nl2br($e($eaIntroContent)) ?>
    </div><?php endif; ?>
        <?php if (!empty($p['caption'])): ?><p class="cms-video__caption"><?= $e($p['caption']) ?></p><?php endif; ?>
        <?php if ($hasVideoLink && !empty($p['cta']['label'])): ?><div class="cms-actions"><?= Partial::button($p['cta'], 'ghost') ?></div><?php endif; ?>
    </div>
</div>
