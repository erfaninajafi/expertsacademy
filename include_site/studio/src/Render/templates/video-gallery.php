<?php
use ExpertsAcademy\Studio\Render\Partial;
$p=$ctx['props']; $e=$ctx['e']; $fa=($ctx['locale']??'fa')==='fa';
$cols=in_array($p['galleryColumns']??null,['2','3','4'],true)?$p['galleryColumns']:'3';
$aspect=in_array($p['galleryImageAspect']??null,['landscape','wide','square','portrait'],true)?$p['galleryImageAspect']:'landscape';
?>
<div class="ea-video-gallery ea-vg-mode-<?= $e($ctx['variant']) ?> ea-vg-cols-<?= $e($cols) ?> ea-vg-<?= $e($aspect) ?>">
 <?php if (!empty($p['heading'])): ?><?= Partial::heading($ctx['headingLevel'],$p['heading']) ?><?php endif; ?>
 <div class="ea-vg-list"<?= $ctx['variant']==='strip'?' tabindex="0"':'' ?>>
 <?php foreach (($p['items']??[]) as $item):
 $url=trim((string)($item['videoUrl']??'')); $path=parse_url($url,PHP_URL_PATH);
 $valid=is_string($path)&&preg_match('~\.(mp4|webm)$~i',$path)&&preg_match('~\A(?:https?://[^/\s?#]+/|/(?!/))~i',$url)&&!preg_match('/[\x00-\x20\x7f]/',$url);
 $poster=isset($item['poster']['id'])?$ctx['media']($item['poster']['id']):null;
 $posterUrl=$poster['url']??($valid?\ExpertsAcademy\Studio\Repo\MediaRepository::posterForVideoUrl($url):null);
 ?>
 <article class="ea-vg-card"><div class="ea-vg-frame">
 <?php if ($valid): ?><video controls playsinline preload="none" aria-label="<?= $e($item['title']??($fa?'ویدیو':'Video')) ?>"<?= $posterUrl?' poster="'.$e($posterUrl).'"':'' ?>><source src="<?= $e($url) ?>" type="<?= preg_match('~\.webm$~i',$path)?'video/webm':'video/mp4' ?>"></video>
 <?php else: ?><?= Partial::figure($poster,$fa?'ویدیو اضافه نشده':'Video not added') ?><?php endif; ?></div>
 <?php if (!empty($item['title'])||!empty($item['description'])): ?><div class="ea-vg-copy"><?php if (!empty($item['title'])): ?><strong><?= $e($item['title']) ?></strong><?php endif; ?><?php if (!empty($item['description'])): ?><p><?= $e($item['description']) ?></p><?php endif; ?></div><?php endif; ?>
 </article><?php endforeach; ?></div></div>
