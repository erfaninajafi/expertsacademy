<?php
function ea_h($s) { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function ea_header_path() { return __DIR__.'/../storage/header-settings.php'; }
function ea_header_fonts() { return ['iransans'=>'IRANSans','manrope'=>'Manrope','fraunces'=>'Fraunces','nastaliq'=>'Noto Nastaliq Urdu']; }
function ea_header_font_css($base) { $files=['iransans'=>'asset_site/fonts/iransans.ttf','manrope'=>'asset_site/studio/fonts/manrope.woff2','fraunces'=>'asset_site/studio/fonts/fraunces.woff2','nastaliq'=>'asset_site/studio/fonts/noto-nastaliq-urdu.ttf']; $css=''; foreach($files as $k=>$v) if(is_file(__DIR__.'/../'.$v)) $css.="@font-face{font-family:EAHeader-$k;src:url('".ea_h($base.$v)."');font-display:swap}"; return $css; }
function ea_header_defaults() {
 return ['logo'=>'asset_site/images/logo.svg','font'=>'iransans','width'=>110,'height'=>54,'brandSize'=>28,'topHeight'=>76,'menuHeight'=>54,'menuSize'=>14,'gap'=>20,'topBg'=>'#25282c','topColor'=>'#ffffff','menuBg'=>'#ffffff','menuColor'=>'#222222','accent'=>'#ed881a','search'=>1,'language'=>1,'login'=>0,'searchUrl'=>'','searchParam'=>'title','loginUrl'=>'','fa'=>['brand'=>'','searchLabel'=>'جست‌وجو','languageLabel'=>'EN','loginLabel'=>'','cta'=>'','ctaUrl'=>'','phrases'=>[]],'en'=>['brand'=>'','searchLabel'=>'Search','languageLabel'=>'FA','loginLabel'=>'','cta'=>'','ctaUrl'=>'','phrases'=>[]]];
}
function ea_header_load() { $d=ea_header_defaults(); $f=ea_header_path(); if(is_file($f)){ $v=require $f; if(is_array($v)) return array_replace_recursive($d,$v); } return $d; }
function ea_header_url($v,$base) { $v=trim((string)$v); if(preg_match('~[\x00-\x20\\\\]~',$v)) return ''; if(preg_match('~^https?://[^/]+~i',$v)) return $v; if(str_starts_with($v,'//') || preg_match('~^[a-z][a-z0-9+.-]*:~i',$v)) return ''; return $v===''?'':(str_starts_with($v,'#')||str_starts_with($v,'?')?$v:rtrim($base,'/').'/'.ltrim($v,'/')); }
function ea_header_install_base() {
 $root=realpath(__DIR__.'/..'); $doc=realpath($_SERVER['DOCUMENT_ROOT']??'');
 if($root!==false && $doc!==false && ($root===$doc || str_starts_with($root,$doc.DIRECTORY_SEPARATOR))) {
  $relative=trim(str_replace(DIRECTORY_SEPARATOR,'/',substr($root,strlen($doc))),'/');
  return '/'.($relative!==''?implode('/',array_map('rawurlencode',explode('/',$relative))).'/':'');
 }
 $script=(string)($_SERVER['SCRIPT_NAME']??'/index.php');
 return rtrim(dirname($script),'/').'/';
}
function ea_header_render($lng,$base,$lang) {
 $configuredBase=rtrim((string)$base,'/').'/';
 $base=ea_header_install_base();
 $lng=$lng==='en'?'en':'fa'; $c=ea_header_load(); $t=$c[$lng]; $e='ea_h'; $u=static function($v) use ($base,$configuredBase) {
  $v=(string)$v;
  if($configuredBase!=='/' && str_starts_with($v,$configuredBase)) $v='/'.substr($v,strlen($configuredBase));
  return ea_h(ea_header_url($v,$base));
 };
 $css=$base.'asset_site/css/global-header.css';
 ?>
 <link rel="stylesheet" href="<?= $e($css) ?>">
 <style><?= ea_header_font_css($base) ?></style>
 <header class="ea-head" dir="<?= $lng==='fa'?'rtl':'ltr' ?>" style="--bf:EAHeader-<?= array_key_exists($c['font'],ea_header_fonts())?$c['font']:'iransans' ?>;--ht:<?= (int)$c['topHeight'] ?>px;--hm:<?= (int)$c['menuHeight'] ?>px;--lw:<?= (int)$c['width'] ?>px;--lh:<?= (int)$c['height'] ?>px;--bs:<?= max(12,min(72,(int)round($c['height']*.52))) ?>px;--ms:<?= (int)$c['menuSize'] ?>px;--gap:<?= (int)$c['gap'] ?>px;--tb:<?= $e($c['topBg']) ?>;--tc:<?= $e($c['topColor']) ?>;--mb:<?= $e($c['menuBg']) ?>;--mc:<?= $e($c['menuColor']) ?>;--ac:<?= $e($c['accent']) ?>">
 <div class="ea-head-top"><div class="ea-head-inner">
 <a class="ea-head-brand" href="<?= $e($base.$lng.'/') ?>"><?php if($c['logo']): ?><img width="<?= (int)$c['width'] ?>" height="<?= (int)$c['height'] ?>" style="width:<?= (int)$c['width'] ?>px;height:<?= (int)$c['height'] ?>px;max-width:100%;object-fit:contain" src="<?= $e($base.$c['logo']) ?>" alt="<?= $e($t['brand']?:'Logo') ?>"><?php endif; ?><span><?= $e($t['brand']) ?></span></a>
 <div class="ea-head-phrases"><?php foreach($t['phrases'] as $item): if(!$item['text']) continue; ?><span><?php if($item['url']): ?><a href="<?= $u($item['url']) ?>"><?= $e($item['text']) ?></a><?php else: ?><?= $e($item['text']) ?><?php endif; ?></span><?php endforeach; ?></div>
 <div class="ea-head-tools">
 <?php if($c['search']): ?><div class="ea-search-placeholder" role="search"><input type="search" aria-label="<?= $e($t['searchLabel']) ?>" placeholder="<?= $e($t['searchLabel']) ?>"><button type="button" disabled aria-label="Search (not available)"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg></button></div><?php endif; ?>
 <?php if($c['language']): ?><a href="<?= $e($base.($lng==='fa'?'en/':'fa/')) ?>"><?= $e($t['languageLabel']) ?></a><?php endif; ?>
 <?php if($c['login'] && $t['loginLabel'] && $c['loginUrl']): ?><a class="ea-head-cta" href="<?= $u($c['loginUrl']) ?>"><?= $e($t['loginLabel']) ?></a><?php endif; ?>
 </div></div></div>
 <nav class="ea-head-nav" aria-label="Navigation"><div class="ea-head-inner"><ul class="ea-head-menu">
 <?php $rows=Query("SELECT * FROM tbl_menu WHERE tbl_menu_lng='$lng' ORDER BY tbl_menu_order ASC"); $groups=[]; while($r=mysqli_fetch_assoc($rows)) $groups[(string)$r['tbl_menu_parentid']][]=$r; foreach($groups['0']??[] as $r): $children=$groups[(string)$r['tbl_menu_code']]??[]; ?>
 <li><a href="<?= $u($r['tbl_menu_link']) ?>"><?= $e($r['tbl_menu_title']) ?></a><?php if($children): ?><details><summary aria-label="<?= $e($r['tbl_menu_title']) ?>"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></summary><ul><?php foreach($children as $child): ?><li><a href="<?= $u($child['tbl_menu_link']) ?>"><?= $e($child['tbl_menu_title']) ?></a></li><?php endforeach; ?></ul></details><?php endif; ?></li>
 <?php endforeach; ?></ul><?php if($t['cta'] && $t['ctaUrl']): ?><a class="ea-head-cta" href="<?= $u($t['ctaUrl']) ?>"><?= $e($t['cta']) ?></a><?php endif; ?></div></nav></header>
 <?php
}
