<?php
ob_start();
include './includer_site.php';
?>
<!DOCTYPE html>
<html <?= ($lng == 'fa' ? 'lang="fa" dir="rtl"' : 'lang="en" dir="ltr"') ?>>

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <?php if (empty($studioSeoHead)): ?>
    <meta name="keywords" content="<?= (!empty($keywords) ? $keywords : '') ?>">
    <meta name="description" content="<?= (!empty($discription) ? $discription : '') ?>">
    <?php endif; ?>
    <?= $studioSeoHead ?? '' ?>
    <link rel="icon" type="image/png" href="<?= $site_url ?>asset_site/images/fav.png">
    <noscript>
        <META HTTP-EQUIV="Refresh" CONTENT="0; URL=noscript.php">
    </noscript>
    <title><?= (!empty($siteTitlePage) ? $siteTitlePage : $siteTitle) ?></title>
    <link rel="stylesheet" href="<?= $site_url ?>asset_site/css/bootstrap.min.css">
    <?php if ($lng == 'en') { ?>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Cal+Sans&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Roboto:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
    <?php } else { ?>
        <link rel="stylesheet" href="<?= $site_url ?>asset_site/css/bootstrap.rtl.min.css">
    <?php } ?>
    <link rel="stylesheet" href="<?= $site_url ?>asset_site/css/jquery.lightbox.css">
    <link rel="stylesheet" href="https://cdn.plyr.io/3.7.8/plyr.css" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.9.0/slick-theme.min.css" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.9.0/slick.min.css" />

    <link rel="stylesheet" href="<?= $site_url ?>asset_site/css/style_<?= $lng ?>.css?version=<?= rand(10, 1000) ?>">
    <?php if (isset($studioDocument) && $studioDocument !== null) : ?>
        <link rel="stylesheet" href="<?= htmlspecialchars($site_url . 'asset_site/css/page-studio.css', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') ?>">
    <?php endif; ?>
</head>

<body>
    <div class="modal fade" id="videoModal" tabindex="-1" aria-labelledby="videoModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="videoModalLabel">پخش ویدیو</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="بستن"></button>
                </div>
                <div class="modal-body text-center">
                    <!-- ویدیو در اینجا بارگذاری می‌شود -->
                    <div id="videoContainer"></div>
                </div>
            </div>
        </div>
    </div>
    <?php require_once __DIR__ . '/include_site/global_header.php'; ?>
    <?php ea_header_render($lng, $site_url, $lang); ?>
