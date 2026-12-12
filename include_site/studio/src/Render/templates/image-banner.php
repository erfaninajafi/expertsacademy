<?php
use ExpertsAcademy\Studio\Render\Partial;
$p=$ctx['props']; $e=$ctx['e'];
$pick=static fn($k,$allowed,$fallback)=>in_array($p[$k]??null,$allowed,true)?$p[$k]:$fallback;
$aspect=$pick('bannerAspect',['auto','wide','landscape','square','portrait'],'auto');
$fit=$pick('imageFit',['cover','contain'],'contain');
$position=$pick('bannerPosition',['top-start','top-center','top-end','middle-start','middle-center','middle-end','bottom-start','bottom-center','bottom-end'],'bottom-center');
$shade=$pick('bannerShade',['none','soft','strong'],'none');
$image=isset($p['image']['id'])?$ctx['media']($p['image']['id']):null;
$mobile=isset($p['mobileImage']['id'])?$ctx['media']($p['mobileImage']['id']):null;
?>
<div class="ea-image-banner ea-banner-<?= $e($ctx['variant']) ?> ea-banner-<?= $e($aspect) ?> ea-banner-<?= $e($fit) ?> ea-banner-<?= $e($position) ?> ea-banner-shade-<?= $e($shade) ?>">
 <div class="ea-banner-media">
 <?php if ($image || $mobile): $main=$image?:$mobile; ?>
 <picture><?php if ($mobile): ?><source media="(max-width: 600px)" srcset="<?= $e($mobile['url']) ?>"><?php endif; ?><img src="<?= $e($main['url']) ?>" alt="<?= $e($p['image']['alt']??$main['alt']??'') ?>" loading="lazy" decoding="async"></picture>
 <?php else: ?><?= Partial::figure(null,'تصویر بنر') ?><?php endif; ?>
 </div>
 <?php if (!empty($p['cta']['label']) && !empty($p['cta']['href'])): ?><div class="ea-banner-action"><?= Partial::button($p['cta']) ?></div><?php endif; ?>
</div>
