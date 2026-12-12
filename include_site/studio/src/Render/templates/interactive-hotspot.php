<?php
/** @var array $ctx */
use ExpertsAcademy\Studio\Render\Partial;
$p = $ctx['props']; $e = $ctx['e'];
$fa = str_starts_with(strtolower((string)($ctx['locale'] ?? 'en')), 'fa');
$str = static fn($v): string => is_string($v) ? trim($v) : '';
$heading = $str($p['heading'] ?? null); $intro = $str($p['intro'] ?? null);
$items = is_array($p['items'] ?? null) ? array_slice($p['items'], 0, 8) : [];
$uid = 'ea-edu-' . substr(hash('sha256', (string)($ctx['uid'] ?? '')), 0, 20);
$ref = is_array($p['image'] ?? null) ? $p['image'] : [];
$image = is_string($ref['id'] ?? null) && $ref['id'] !== '' ? $ctx['media']($ref['id']) : null;
$alt = $str($ref['alt'] ?? null);
$coord = static function($v) use ($str): ?float {
    $s = strtr($str($v), ['۰'=>'0','۱'=>'1','۲'=>'2','۳'=>'3','۴'=>'4','۵'=>'5','۶'=>'6','۷'=>'7','۸'=>'8','۹'=>'9','٠'=>'0','١'=>'1','٢'=>'2','٣'=>'3','٤'=>'4','٥'=>'5','٦'=>'6','٧'=>'7','٨'=>'8','٩'=>'9','٫'=>'.']);
    if (!preg_match('/\A[0-9]{1,3}(?:\.[0-9]{1,2})?\z/D', $s)) return null;
    $n=(float)$s; return $n>=0 && $n<=100 ? $n : null;
};
$points=[];
foreach ($items as $item) { if (!is_array($item)) continue; $title=$str($item['title']??null); $desc=$str($item['description']??null); if ($title==='' || $desc==='') continue; $points[]=['title'=>$title,'description'=>$desc,'x'=>$coord($item['pointX']??null),'y'=>$coord($item['pointY']??null)]; }
$count=count($points);
?>
<section class="ea-edu ea-hotspot<?= $ctx['variant'] === 'hotspot-split' ? ' ea-hotspot--wide' : '' ?>" aria-label="<?= $e($heading !== '' ? $heading : ($fa ? 'نقاط تعاملی تصویر' : 'Image hotspots')) ?>">
    <?php if ($heading !== ''): ?><?= Partial::heading($ctx['headingLevel'], $heading) ?><?php endif; ?>
    <?php if ($intro !== ''): ?><p class="ea-edu__intro"><?= nl2br($e($intro)) ?></p><?php endif; ?>
    <fieldset class="ea-hotspot__fieldset"><legend class="ea-edu__hint"><?= $fa ? 'یک نقطه را انتخاب کنید.' : 'Select a point.' ?></legend>
        <div class="ea-hotspot__layout">
            <?php if ($image): ?><div class="ea-hotspot__stage"><?= Partial::figure($image, $alt, 'ea-hotspot__figure') ?>
                <?php foreach ($points as $i=>$point): if ($point['x']===null || $point['y']===null) continue; $id=$uid.'-p-'.($i+1); ?>
                <label class="ea-hotspot__marker" for="<?= $e($id) ?>" style="--ea-x:<?= number_format($point['x'],2,'.','') ?>%;--ea-y:<?= number_format($point['y'],2,'.','') ?>%" aria-hidden="true"><?= $i+1 ?></label>
                <?php endforeach; ?>
            </div><?php endif; ?>
            <div class="ea-hotspot__notes">
                <?php foreach ($points as $i=>$point): $id=$uid.'-p-'.($i+1); ?>
                <div class="ea-hotspot__entry"><input type="radio" name="<?= $e($uid.'-points') ?>" id="<?= $e($id) ?>"<?= $i===0 ? ' checked' : '' ?>><label for="<?= $e($id) ?>"><span class="ea-edu__number" aria-hidden="true"><?= $i+1 ?></span><?= $e($point['title']) ?></label><p class="ea-hotspot__description"><?= nl2br($e($point['description'])) ?></p></div>
                <?php endforeach; ?>
            </div>
        </div>
    </fieldset>
    <?php if (!$count): ?><p class="ea-edu__empty"><?= $fa ? 'هنوز محتوایی اضافه نشده است.' : 'No content has been added yet.' ?></p><?php endif; ?>
</section>
