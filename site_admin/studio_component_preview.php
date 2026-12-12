<?php
declare(strict_types=1);

/** Renders a single registry component in a minimal document (editor preview iframe). */

require dirname(__DIR__) . '/include_site/studio/bootstrap.php';

use ExpertsAcademy\Studio\Auth\Auth;
use ExpertsAcademy\Studio\Contract\Samples;
use ExpertsAcademy\Studio\Contract\Validator;
use ExpertsAcademy\Studio\Http\Http;
use ExpertsAcademy\Studio\Problem;
use ExpertsAcademy\Studio\Registry\ComponentRegistry;
use ExpertsAcademy\Studio\Render\Renderer;
use ExpertsAcademy\Studio\Repo\MediaRepository;

try {
    Auth::actor();
    $method = Http::requireMethod('GET', 'POST');
    $input = $method === 'GET' ? $_GET : Http::body();
    $locale = in_array($input['locale'] ?? null, ['fa', 'en'], true) ? $input['locale'] : 'en';

    if (($input['demo'] ?? '') === '1' || ($input['demo'] ?? false) === true) {
        $document = Samples::demo($locale);
    } else {
        $type = is_string($input['type'] ?? null) ? $input['type'] : '';
        $definition = ComponentRegistry::get($type);
        if ($definition === null) {
            throw new Problem(400, 'Unknown component type.');
        }
        $variant = is_string($input['variant'] ?? null) ? $input['variant'] : '';
        if (!in_array($variant, ComponentRegistry::variantIds($type), true)) {
            $variant = $definition['variants'][0]['id'];
        }
        $document = Samples::single($type, $variant, $locale);
    }

    // EA_COMPONENT_SAMPLE_REAL_IMAGE_V1_20261205
    // Some sample cards contain synthetic image UUIDs, not stored media records.
    // Bind these to actual library photos for GET-only examples.
    if ($method === 'GET') {
        $sampleImages = [];
        try {
            $root = rtrim((string) \ExpertsAcademy\Studio\Env::paths()['media'], '/');
            foreach ((new MediaRepository())->listing(100) as $row) {
                $key = (string) ($row['storage_key'] ?? '');
                if (!str_starts_with((string) ($row['mime_type'] ?? ''), 'image/')
                    || !str_starts_with($key, 'cms/') || str_contains($key, '..')) {
                    continue;
                }
                $full = $root . '/' . substr($key, 4);
                if (is_file($full) && is_readable($full)) {
                    $sampleImages[] = (string) $row['id'];
                }
            }
        } catch (\Throwable $ignored) {
            // Missing library must not break the preview.
        }
        if ($sampleImages !== []) {
            $imageIndex = 0;
            $bindImages = static function (mixed &$value, string $key = '') use (&$bindImages, &$imageIndex, $sampleImages): void {
                if (!is_array($value)) return;
                if ($key === 'image' && isset($value['id']) && is_string($value['id'])
                    && \ExpertsAcademy\Studio\Uuid::isValid($value['id'])) {
                    $value['id'] = $sampleImages[$imageIndex % count($sampleImages)];
                    ++$imageIndex;
                    return;
                }
                foreach ($value as $childKey => &$child) {
                    $bindImages($child, (string) $childKey);
                }
                unset($child);
            };
            foreach ($document['sections'] as &$sampleSection) {
                foreach ($sampleSection['components'] as &$sampleComponent) {
                    $bindImages($sampleComponent['props']);
                }
                unset($sampleComponent);
            }
            unset($sampleSection);
        }
    }

    // EA_CQ_CYCLE1_LANDING_QUERY_PREVIEW_V1: whitelisted, GET-only, in-memory sample controls.
    // Never reads or writes real page data and never changes published documents.
    if ($method === 'GET' && ($type ?? '') === 'landing') {
        $landingOptions = [
            'landingImageSize' => ['default', 'small', 'medium', 'large', 'extra-large', 'full'],
            'landingImageAspect' => ['default', 'landscape', 'wide', 'square', 'portrait'],
            'landingImageFit' => ['cover', 'contain'],
            'landingTitleSize' => ['default', 'comfortable', 'compact'],
        ];
        foreach ($landingOptions as $field => $allowed) {
            $candidate = $input[$field] ?? null;
            if (is_string($candidate) && in_array($candidate, $allowed, true)) {
                $document['sections'][0]['components'][0]['props'][$field] = $candidate;
            }
        }
    }

    // EA_CQ_CYCLE2_BIND_LANDING_SAMPLE_IMAGE_V1
    // GET-only sample preview: Landing defaults contain no image ID, so the
    // existing media-ID replacement loop cannot display a real photo there.
    // Reuse one *existing, readable* CMS image; NEVER persist this into pages.
    if ($method === 'GET' && ($type ?? '') === 'landing'
        && in_array($variant ?? '', ['product', 'event', 'proof', 'overlay'], true)
        && isset($sampleImages) && $sampleImages !== []) {
        $landingProps =& $document['sections'][0]['components'][0]['props'];
        $existingId = $landingProps['image']['id'] ?? null;
        if (!is_string($existingId) || !\ExpertsAcademy\Studio\Uuid::isValid($existingId)) {
            $landingProps['image'] = [
                'id' => (string) $sampleImages[0],
                'alt' => $locale === 'fa'
                    ? 'تصویر نمونه از کتابخانه رسانه'
                    : 'Sample photo from the CMS media library',
            ];
        }
        unset($landingProps);
    }

    (new Validator())->assert($document);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    header('Content-Security-Policy: ' . Renderer::policy());
    $base = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/'))), '/');
    // EA_PREVIEW_CSS_VERSION_V2_20261206: content hash prevents stale preview CSS.
    $eaPreviewCssFile = dirname(__DIR__) . '/asset_site/css/cms-pages.css';
    $eaPreviewCssHash = is_readable($eaPreviewCssFile) ? hash_file('sha256', $eaPreviewCssFile) : false;
    $eaPreviewCssUrl = $base . '/asset_site/css/cms-pages.css';
    if (is_string($eaPreviewCssHash)) {
        $eaPreviewCssUrl .= '?v=' . substr($eaPreviewCssHash, 0, 16);
    }
    $html = (new Renderer((new MediaRepository())->resolverFor($document)))->document(
        $document,
        $eaPreviewCssUrl,
        $base . '/asset_site/js/cms-runtime.js',
        '',
        false // Component preview should show the selected component, not a second shared footer.
    );

    // EA_COMPONENT_PREVIEW_STATIC_VISIBILITY_V1
    // ComponentStudio's iframe runs without scripts. Keep animated components
    // visible as a static preview; do not change the public page renderer.
    $previewStyle = '<style id="ea-component-preview-static-visibility">'
        . '.cms-preview-body .cms-page .cms-component,'
        . '.cms-preview-body [data-cms-motion]'
        . '{opacity:1!important;visibility:visible!important;transform:none!important;animation:none!important;}'
        . '</style>';
    $headEnd = stripos($html, '</head>');
    if ($headEnd === false) {
        throw new \RuntimeException('Unexpected component preview HTML: missing </head>.');
    }
    echo substr_replace($html, $previewStyle, $headEnd, 0);
} catch (Throwable $error) {
    if ($error instanceof Problem) {
        http_response_code($error->status);
        header('Content-Type: text/plain; charset=utf-8');
        echo $error->getMessage();
        exit;
    }
    \ExpertsAcademy\Studio\Db::log('component preview failed: ' . $error->getMessage());
    http_response_code(500);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'The component preview could not be rendered.';
}
