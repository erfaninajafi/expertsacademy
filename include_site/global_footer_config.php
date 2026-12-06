<?php
/**
 * EA_GLOBAL_FOOTER_CONFIG_V1
 * One editable footer config for all PUBLIC pages. Edit only these text/links.
 * Path '/' = site home, '/page_site.php?code=...' = path under site root.
 * Do not add contact details or external URLs until verified.
 */
return [
    'fa' => [
        'brand' => 'آکادمی کارشناسان ایران',
        'description' => 'یادگیری و توسعه مهارت‌های حرفه‌ای',
        'navigation_title' => 'دسترسی سریع',
        'links' => [
            ['label' => 'صفحه اصلی', 'href' => '/'],
        ],
        'contact_title' => 'ارتباط با ما',
        'email' => '', // e.g. info@example.com, left empty intentionally
        'phone' => '', // e.g. +9821... , left empty intentionally
        'address' => '',
        'socials' => [], // [['label'=>'LinkedIn','href'=>'https://...']]
        'legal' => 'تمام حقوق محفوظ است.',
        'top_label' => 'بازگشت به بالای صفحه',
    ],
    'en' => [
        'brand' => 'Experts Academy',
        'description' => 'Professional learning and skills development',
        'navigation_title' => 'Quick links',
        'links' => [
            ['label' => 'Home', 'href' => '/'],
        ],
        'contact_title' => 'Contact',
        'email' => '',
        'phone' => '',
        'address' => '',
        'socials' => [],
        'legal' => 'All rights reserved.',
        'top_label' => 'Back to top',
    ],
];
