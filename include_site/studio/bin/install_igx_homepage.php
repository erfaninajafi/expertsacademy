<?php
declare(strict_types=1);
// Local-only draft installer. Back up the local database before --install.
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
if ($argc !== 2 || !in_array($argv[1], ['--dry-run','--install'], true)) {
    exit("Usage: php install_igx_homepage.php --dry-run|--install\n");
}
require_once dirname(__DIR__) . '/bootstrap.php';
use ExpertsAcademy\Studio\DesignTokens;
use ExpertsAcademy\Studio\Contract\PageDocument;
use ExpertsAcademy\Studio\Contract\Samples;
use ExpertsAcademy\Studio\Contract\Validator;
use ExpertsAcademy\Studio\Registry\ComponentRegistry;
use ExpertsAcademy\Studio\Repo\PageRepository;
use ExpertsAcademy\Studio\Db;

$t = DesignTokens::defaults();
$t['name'] = 'IGX / Corporate Industrial';
$t['colors']['light'] = array_replace($t['colors']['light'], [
 'brand'=>'#F89924','onBrand'=>'#202124','surface'=>'#FFFFFF','canvas'=>'#F6F6F4',
 'text'=>'#202124','muted'=>'#666666','border'=>'#E7E7E7','accent'=>'#FCE8CE','focus'=>'#B65C00']);
$t['colors']['dark'] = array_replace($t['colors']['dark'], [
 'brand'=>'#F89924','onBrand'=>'#202124','surface'=>'#34363A','canvas'=>'#202124',
 'text'=>'#FFFFFF','muted'=>'#D1D1D1','border'=>'#555555','accent'=>'#744400','focus'=>'#F89924']);
$t['typography'] = array_replace($t['typography'], ['rtl'=>'iransans','base'=>16,'display'=>48,'heading'=>32,'lineHeight'=>1.8]);
$t['spacing'] = array_replace($t['spacing'], ['section'=>48,'card'=>24]);
$t['layout']['container']=1200;
$t['radius']['large']=16;
$t['button']['radius']='medium';
$errors=DesignTokens::errors($t);
if ($errors) { throw new RuntimeException(json_encode($errors, JSON_UNESCAPED_UNICODE)); }
$d=PageDocument::blank('صفحه اصلی','fa',$t);
$d['theme']['source']='snapshot';
$d['sections']=[];
$specs=[
 ['بنر اصلی','hero','split','surface',48],
 ['سازمان‌های طرف همکاری','logos','row','canvas',24],
 ['دو مسیر اصلی خدمات','feature-showcase','split','surface',48],
 ['راهکارهای تخصصی','tabs','pills','canvas',48],
 ['دانشگاه سازمانی و منتورینگ','feature-showcase','cards','surface',48],
 ['فرایند همکاری','process','steps','canvas',48],
 ['معرفی ExAcd','media-text','image-left','surface',48],
 ['پروژه‌های منتخب','case-studies','grid','canvas',48],
 ['تاریخچه شرکت','timeline','horizontal','surface',48],
 ['همکاران علمی و تخصصی','partners','strip','canvas',32],
 ['درخواست مشاوره','campaign','split','accent',48],
];
foreach ($specs as [$label,$type,$variant,$background,$padding]) {
 $def=ComponentRegistry::get($type);
 if (!$def || !in_array($variant,ComponentRegistry::variantIds($type),true)) {
  throw new RuntimeException("Unsupported component: $type/$variant");
 }
 $props=$def['defaults'];
 if (array_key_exists('heading',$props)) $props['heading']=$label;
 if ($type==='logos') {
  $props['items'] = array_map(static fn(int $i): array => ['name'=>'جایگاه لوگو '.$i], range(1,5));
 }
 if ($type==='media-text') {
  $props['image']=['id'=>\ExpertsAcademy\Studio\Uuid::v4(),'alt'=>'جایگاه تصویر سامانه ExAcd'];
  $props['surfacePreset']='surface-dark';
  $props['surfaceText']='surface-strong';
 }
 $block=PageDocument::component($def,$props);
 $block['variant']=$variant;

 $section=Samples::section($label,[$block]);
 $section['layout']['width']='contained';
 $section['layout']['background']=$background;
 $section['layout']['paddingY']=$padding;
 $d['sections'][]=$section;
 echo "READY: $type/$variant\n";
}
$errors=(new Validator())->errors($d);
if ($errors !== []) {
 fwrite(STDERR, "VALIDATION DETAILS:\n".json_encode($errors,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE)."\n");
 exit(1);
}
echo "VALIDATION PASS: ".count($d['sections'])." sections\n";
if ($argv[1]==='--dry-run') { echo "DRY-RUN SUCCESS; no database writes.\n"; exit(0); }
$existing=Db::one('SELECT id FROM tbl_studio_pages WHERE title = ? AND locale = ? LIMIT 1',[$d['title'],'fa']);
if ($existing !== null) { echo "STOP: page already exists; no changes.\n"; exit(2); }
$page=(new PageRepository())->create($d,'igx-homepage-cli');
echo json_encode(['id'=>$page['id'],'title'=>$page['title'],'status'=>$page['status'],'fullPath'=>$page['fullPath']],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE),PHP_EOL;
