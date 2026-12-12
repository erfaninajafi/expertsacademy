<?php
declare(strict_types=1);

namespace ExpertsAcademy\Studio\Render;

use ExpertsAcademy\Studio\DesignTokens;
use ExpertsAcademy\Studio\Html;
use ExpertsAcademy\Studio\Registry\ComponentRegistry;
use ExpertsAcademy\Studio\Repo\TokenRepository;
use ExpertsAcademy\Studio\Sanitizer;
use ExpertsAcademy\Studio\Seo\SeoRenderer;
use Throwable;

require_once __DIR__ . '/DesignSystemCssBridge.php';

/**
 * Server-side renderer for the page contract. Explicit central themes resolve at render time.
 *
 * Security model:
 *  - the component type must exist in the code-owned registry;
 *  - the template path comes from the registry, never from the document;
 *  - every scalar is escaped with Html::e();
 *  - rich text is sanitized through an allowlist before output;
 *  - CSS values are generated from validated enums/integers only.
 *
 * The renderer never requires Node.js, Vite or a browser runtime.
 */
final class Renderer
{
    private const TEMPLATE_DIR = __DIR__ . '/templates/';

    public function __construct(private readonly MediaResolver $media = new NullMediaResolver()) {}

    public static function policy(): string
    {
        return "default-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; "
            . "script-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; "
            . "form-action 'self'; frame-ancestors 'self'";
    }

    public function document(array $document, string $cssHref, string $runtimeHref = '', string $pageUrl = '', bool $includeGlobalFooter = true): string
    {
        $document = $this->resolveTheme($document);
        $tokens = $document['theme']['tokens'] ?? DesignTokens::defaults();
        $direction = $document['direction'] === 'rtl' ? 'rtl' : 'ltr';
        $title = (string) ($document['seo']['title'] ?: $document['title']);
        $description = (string) ($document['seo']['description'] ?? '');
        $keywords = implode(', ', array_map('strval', $document['seo']['keywords'] ?? []));
        $css = DesignTokens::css($tokens) . $this->layoutCss($document) . DesignSystemCssBridge::css($tokens, $document);

        $head = '<!doctype html><html lang="' . Html::e($document['locale']) . '" dir="' . $direction . '"><head>'
            . '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            . '<title>' . Html::e($title) . '</title>'
            . '<meta name="description" content="' . Html::e($description) . '">'
            . ($keywords !== '' ? '<meta name="keywords" content="' . Html::e($keywords) . '">' : '')
            . ($pageUrl !== '' ? SeoRenderer::head($document, $this->media, $pageUrl) : '')
            . '<link rel="stylesheet" href="' . Html::e($cssHref) . '">'
            . '<style>' . $css . '</style></head><body class="cms-preview-body">';

        $needsRuntime = $this->hasMotion($document);
        $script = $needsRuntime && $runtimeHref !== ''
            ? '<script src="' . Html::e($runtimeHref) . '" defer></script>'
            : '';

        // EA_COOKIE_CONSENT_V1: load consent handler only on documents containing the component.
        $cookieScript = '';
        if ($this->hasCookieConsent($document)) {
            $cookieHref = preg_replace(
                '~asset_site/css/cms-pages\.css(?:\?.*)?$~',
                'asset_site/js/cms-cookie-consent.js',
                $cssHref
            );
            if (is_string($cookieHref) && $cookieHref !== $cssHref) {
                $cookieScript = '<script src="' . Html::e($cookieHref) . '" defer></script>';
            }
        }

        // EA_COMPONENT_LIBRARY_EXPANSION_V3: load a local, fixed interactive runtime only when needed.
        $interactiveScript = '';
        if ($this->hasInteractiveTools($document)) {
            $interactiveHref = preg_replace(
                '~asset_site/css/cms-pages\.css(?:\?.*)?$~',
                'asset_site/js/cms-interactive-tools.js?v=a6931aa902c02028',
                $cssHref
            );
            if (is_string($interactiveHref) && $interactiveHref !== $cssHref) {
                $interactiveScript = '<script src="' . Html::e($interactiveHref) . '" defer></script>';
            }
        }

        // EA_GLOBAL_FOOTER_RENDERER_V1: use the same public footer as legacy pages.
        return $head . $this->fragmentResolved($document, $includeGlobalFooter)
            . ($includeGlobalFooter ? $this->sharedFooter($document) : '')
            . $script . $cookieScript . $interactiveScript . '</body></html>';
    }

    // EA_COOKIE_CONSENT_V1: lightweight document-level dependency detection.
    private function hasCookieConsent(array $document): bool
    {
        foreach ($document['sections'] ?? [] as $section) {
            foreach ($section['components'] ?? [] as $component) {
                if (($component['type'] ?? '') === 'cookie-consent') {
                    return true;
                }
            }
        }
        return false;
    }

    private function hasInteractiveTools(array $document): bool
    {
        foreach ($document['sections'] ?? [] as $section) {
            foreach ($section['components'] ?? [] as $component) {
                if (in_array($component['type'] ?? '', ['countdown', 'interactive-calculator'], true)) return true;
            }
        }
        return false;
    }

    private function sharedFooter(array $document): string
    {
        require_once dirname(__DIR__, 3) . '/global_footer.php';
        return \ea_render_global_footer((string) ($document['locale'] ?? 'fa'));
    }

    public function needsRuntime(array $document): bool
    {
        return $this->hasMotion($document);
    }

    /** Resolve only explicit opt-in pages; never write the saved snapshot or a database record.
     * Missing or invalid active themes fall back to the page's original token document.
     */
    private function resolveTheme(array $document): array
    {
        if (($document['theme']['source'] ?? 'snapshot') !== 'central') {
            return $document;
        }
        $locale = $document['locale'] ?? null;
        if (!in_array($locale, ['fa', 'en'], true)) {
            return $document;
        }
        try {
            $active = (new TokenRepository())->defaultFor($locale);
            $tokens = $active['tokens'] ?? null;
            if (!is_array($tokens) || DesignTokens::errors($tokens) !== []) {
                return $document;
            }
            // PHP arrays are passed by value. Section/component overrides and the
            // saved theme identity remain untouched. Only effective render tokens change.
            $document['theme']['tokens'] = DesignTokens::withDefaults($tokens);
        } catch (Throwable $error) {
            error_log('Page Studio: active theme unavailable; using saved page snapshot.');
        }
        return $document;
    }

    public function fragment(array $document, bool $excludeLocalFooter = false): string
    {
        return $this->fragmentResolved($this->resolveTheme($document), $excludeLocalFooter);
    }

    private function fragmentResolved(array $document, bool $excludeLocalFooter): string
    {
        $tokens = $document['theme']['tokens'] ?? DesignTokens::defaults();
        $direction = $document['direction'] === 'rtl' ? 'rtl' : 'ltr';
        $html = '<div class="cms-page" dir="' . $direction . '" lang="' . Html::e($document['locale']) . '">'
            . '<style>' . DesignTokens::css($tokens) . $this->layoutCss($document) . DesignSystemCssBridge::css($tokens, $document) . '</style>';

        foreach ($document['sections'] as $sectionIndex => $section) {
            $html .= $this->section($section, (int) $sectionIndex, $excludeLocalFooter, (string) ($document['locale'] ?? 'en'));
        }
        return $html . '</div>';
    }

    private function section(array $section, int $index, bool $excludeLocalFooter = false, string $locale = 'en'): string
    {
        $layout = $section['layout'];
        $classes = Html::classes(
            'cms-section',
            'cms-section--bg-' . $layout['background'],
            'cms-section--' . $layout['width'],
            $this->visibilityClasses($section['visibility']['devices'])
        );
        // The editor's legacy default values represent inherited theme spacing.
        // Explicit non-default values, including zero, remain local overrides.
        $gap = (int) $layout['gap'];
        $paddingY = (int) $layout['paddingY'];
        $style = '--cms-section-gap:' . ($gap === 24 ? 'var(--ea-ds-section-gap,24px)' : $gap . 'px') . ';'
            . '--cms-section-pad:' . ($paddingY === 72 ? 'var(--ea-ds-section-pad,72px)' : $paddingY . 'px') . ';'
            . '--cms-cols:' . (int) $layout['columns'] . ';';
        $attributes = Html::attrs([
            'id' => 'section-' . $index,
            'class' => $classes,
            'style' => $style,
            'data-cms-section' => (string) $index,
            'aria-label' => $section['label'] !== '' ? $section['label'] : null,
        ]);
        $inner = '';
        foreach ($section['components'] as $component) {
            // A page-local Footer is superseded by the site-wide footer, without deleting document data.
            if ($excludeLocalFooter && ($component['type'] ?? '') === 'footer') {
                continue;
            }
            $inner .= $this->component($component, (int) $layout['columns'], $locale);
        }
        if ($excludeLocalFooter && $inner === '' && count($section['components']) > 0) {
            return '';
        }
        $grid = '<div class="cms-grid">' . $inner . '</div>';

        $container = $layout['width'] === 'contained'
            ? '<div class="cms-container">' . $grid . '</div>'
            : '<div class="cms-container cms-container--full">' . $grid . '</div>';

        return '<section' . $attributes . '>' . $container . '</section>';
    }

    private function component(array $component, int $sectionColumns, string $locale = 'en'): string
    {
        $definition = ComponentRegistry::get((string) $component['type']);
        if ($definition === null) {
            // A stored document can only contain registry types; if the registry
            // changed under a published revision, fail closed and visible.
            return '';
        }
        $variantIds = ComponentRegistry::variantIds((string) $component['type']);
        $variant = in_array($component['variant'], $variantIds, true) ? $component['variant'] : ($variantIds[0] ?? 'default');

        $headingLevel = max(2, min(4, (int) ($component['a11y']['headingLevel'] ?? 2)));
        $uid = substr(hash('sha256', (string) $component['id']), 0, 10);
        $ctx = [
            'component'    => $component,
            'props'        => $component['props'],
            'variant'      => $variant,
            'locale'       => $locale, // EA_PRICING_CURRENCY_LOCALE_V1
            'headingLevel' => $headingLevel,
            'uid'          => $uid,
            'e'            => static fn (mixed $value): string => Html::e($value),
            'rich'         => static fn (string $html): string => Sanitizer::richText($html),
            'media'        => fn (?string $id): ?array => $this->media->resolve($id),
            'url'          => static fn (string $path): string => Html::e($path),
        ];

        $template = self::TEMPLATE_DIR . $definition['template'];
        if (!is_file($template)) {
            return '';
        }

        ob_start();
        try {
            (static function (array $ctx, string $__template): void {
                require $__template;
            })($ctx, $template);
        } catch (Throwable $error) {
            ob_end_clean();
            \ExpertsAcademy\Studio\Db::log('render failed for ' . $component['type'] . ': ' . $error->getMessage());
            return '';
        }
        $inner = (string) ob_get_clean();
        if (trim($inner) === '') {
            return '';
        }

        $design = $component['design'] ?? ['align' => 'start', 'tone' => 'default', 'spacing' => 'md'];
        $classes = Html::classes(
            'cms-component',
            'cms-' . $component['type'],
            'cms-tone-' . $design['tone'],
            'cms-align-' . $design['align'],
            'cms-space-' . $design['spacing'],
            'cms-variant-' . $variant,
            $this->visibilityClasses($component['visibility']['devices'])
        );
        $style = $this->componentCss((string) $component['id'], $component, $sectionColumns);
        $animation = is_array($component['animation'] ?? null) ? $component['animation'] : [];
        // EA_COMPONENT_PARAMETER_UPGRADE_V7: use the existing animation contract.
        $preset = $animation['preset'] ?? 'none';
        // Legacy stored fade is the same visual effect as the current muted preset.
        if ($preset === 'fade') $preset = 'muted';
        $preset = is_string($preset) && in_array($preset, ['none', 'muted', 'rise', 'slide', 'scale', 'stagger'], true) ? $preset : 'none';
        $duration = max(0, min(2000, (int) (is_numeric($animation['duration'] ?? null) ? $animation['duration'] : 480)));
        $delay = max(0, min(2000, (int) (is_numeric($animation['delay'] ?? null) ? $animation['delay'] : 0)));
        $easing = ($animation['easing'] ?? 'calm') === 'snappy' ? 'snappy' : 'calm';
        $motion = $preset !== 'none'
            ? Html::attrs([
                'data-cms-motion' => $preset,
                'data-cms-duration' => (string) $duration,
                'data-cms-delay' => (string) $delay,
                'data-cms-easing' => $easing,
                'style' => '--ea-motion-duration:' . $duration . 'ms;--ea-motion-delay:' . $delay . 'ms;',
            ])
            : '';

        $landmark = $component['a11y']['landmark'] ?? 'none';
        $role = $landmark === 'none' ? '' : ' role="' . Html::e($landmark) . '"';
        $label = ($component['a11y']['label'] ?? '') !== ''
            ? ' aria-label="' . Html::e($component['a11y']['label']) . '"'
            : '';

        return '<div class="' . $classes . '" data-cms-id="' . Html::e($component['id']) . '"'
            . ' data-cms-type="' . Html::e($component['type']) . '"' . $role . $label . $motion . '>'
            . ($style !== '' ? '<style>' . $style . '</style>' : '')
            . $inner . '</div>';
    }

    /** Per-instance responsive span/hide rules, generated from validated integers/enums only. */
    private function componentCss(string $id, array $component, int $sectionColumns): string
    {
        $selector = '[data-cms-id="' . $id . '"]';
        $rules = [];
        $overrides = $component['responsive'] ?? [];
        // Match the three mutually exclusive device bands in cms-pages.css.
        $breakpoints = [
            'mobile' => '(width < 768px)',
            'tablet' => '(768px <= width < 1024px)',
            'desktop' => '(width >= 1024px)',
        ];
        foreach ($breakpoints as $breakpoint => $query) {
            $override = $overrides[$breakpoint] ?? [];
            $span = isset($override['columns'])
                ? max(1, min($sectionColumns, (int) $override['columns']))
                : $sectionColumns;
            $declarations = 'grid-column:span ' . $span . ';';
            if (isset($override['align'])) {
                $declarations .= '--cms-component-align:' . match ($override['align']) {
                    'center' => 'center', 'end' => 'flex-end', default => 'flex-start'
                } . ';';
                // The old custom property was never consumed by the stylesheet.
                $align = match ($override['align']) {
                    'center' => 'center', 'end' => 'end', default => 'start'
                };
                $declarations .= 'text-align:' . $align . ';';
            }
            if (isset($override['size'])) {
                $declarations .= '--cms-component-size:' . $override['size'] . ';';
            }
            if (($override['hide'] ?? false) === true) {
                $declarations .= 'display:none!important;';
            }
            $inner = $selector . '{' . $declarations . '}';
            if (isset($override['align'])) {
                $justify = match ($override['align']) {
                    'center' => 'center', 'end' => 'flex-end', default => 'flex-start'
                };
                // Preserve explicit per-component button alignment.
                $inner .= $selector . ' .cms-actions:not([class*=" ea-buttonalign-"]){justify-content:' . $justify . ';}';
            }
            $rules[] = '@media ' . $query . '{' . $inner . '}';
        }
        return implode('', $rules);
    }

    private function layoutCss(array $document): string
    {
        $container = (int) ($document['settings']['container'] ?? 1280);
        $background = match ($document['settings']['background'] ?? 'canvas') {
            'surface' => 'var(--cms-surface)',
            'muted' => 'var(--cms-canvas)',
            default => 'var(--cms-canvas)',
        };
        return '.cms-page{--cms-page-container:' . $container . 'px;background:' . $background . ';}';
    }

    /** @param list<string> $devices */
    private function visibilityClasses(array $devices): string
    {
        if ($devices === ['desktop', 'tablet', 'mobile']) {
            return '';
        }
        $hidden = array_values(array_diff(['desktop', 'tablet', 'mobile'], $devices));
        $classes = [];
        foreach ($hidden as $device) {
            $classes[] = 'cms-hide-' . $device;
        }
        return implode(' ', $classes);
    }

    private function hasMotion(array $document): bool
    {
        foreach ($document['sections'] as $section) {
            foreach ($section['components'] as $component) {
                if (($component['animation']['preset'] ?? 'none') !== 'none') {
                    return true;
                }
            }
        }
        return false;
    }
}
