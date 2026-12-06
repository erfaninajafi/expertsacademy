<?php
declare(strict_types=1);

namespace ExpertsAcademy\Studio\Render;

/**
 * Safe CSS bridge for the token controls exposed by Page Studio.
 * Values are limited to known enums or clamped numbers; user-supplied CSS is not accepted.
 */
final class DesignSystemCssBridge
{
    private static function num(mixed $value, int $default, int $min, int $max): int
    {
        return max($min, min($max, is_numeric($value) ? (int) $value : $default));
    }

    public static function css(array $tokens, array $document = []): string
    {
        $typo = is_array($tokens['typography'] ?? null) ? $tokens['typography'] : [];
        $layout = is_array($tokens['layout'] ?? null) ? $tokens['layout'] : [];
        $spacing = is_array($tokens['spacing'] ?? null) ? $tokens['spacing'] : [];
        $radius = is_array($tokens['radius'] ?? null) ? $tokens['radius'] : [];
        $button = is_array($tokens['button'] ?? null) ? $tokens['button'] : [];
        $background = is_array($tokens['background'] ?? null) ? $tokens['background'] : [];
        $motion = is_array($tokens['motion'] ?? null) ? $tokens['motion'] : [];
        $settings = is_array($document['settings'] ?? null) ? $document['settings'] : [];

        $fontEnum = (string) ($typo['rtl'] ?? 'system');
        $font = match ($fontEnum) {
            'editorial' => 'Georgia, Tahoma, serif',
            'academy' => 'Vazirmatn, Tahoma, Arial, sans-serif',
            'manrope' => 'Manrope, Tahoma, Arial, sans-serif',
            default => 'Tahoma, Arial, system-ui, sans-serif',
        };
        $base = self::num($typo['base'] ?? null, 17, 12, 24);
        $display = self::num($typo['display'] ?? null, 72, 32, 110);
        $heading = self::num($typo['heading'] ?? null, 40, 20, 72);
        $scale = is_numeric($typo['scale'] ?? null) ? max(1.05, min(1.5, (float) $typo['scale'])) : 1.2;
        $display = (int) round($display * $scale / 1.2);
        $heading = (int) round($heading * $scale / 1.2);
        $lineHeight = is_numeric($typo['lineHeight'] ?? null)
            ? max(1.2, min(2.2, (float) $typo['lineHeight'])) : 1.8;

        $globalContainer = self::num($layout['container'] ?? null, 1280, 700, 1680);
        $pageContainer = self::num($settings['container'] ?? null, 1280, 700, 1680);
        // An explicitly customized per-page width wins; the default 1280 does not mask global design changes.
        $container = ($pageContainer !== 1280) ? $pageContainer : $globalContainer;
        $reading = self::num($layout['reading'] ?? null, 680, 420, 980);
        $section = self::num($spacing['section'] ?? null, 72, 20, 170);
        $gap = self::num($spacing['gap'] ?? null, 24, 4, 70);
        $cardPad = self::num($spacing['card'] ?? null, 28, 8, 70);
        $rSmall = self::num($radius['small'] ?? null, 8, 0, 40);
        $rMed = self::num($radius['medium'] ?? null, 12, 0, 48);
        $rLarge = self::num($radius['large'] ?? null, 18, 0, 56);
        $buttonHeight = self::num($button['height'] ?? null, 48, 30, 80);
        $buttonPad = self::num($button['paddingX'] ?? null, 24, 4, 60);
        $buttonWeight = self::num($button['weight'] ?? null, 600, 400, 900);
        $buttonRadius = match ((string) ($button['radius'] ?? 'medium')) {
            'small' => $rSmall, 'large' => $rLarge, 'xl' => min(64, $rLarge + 12),
            'قرصی' => 999, default => $rMed,
        };
        $shadow = match ((string) ($tokens['shadow'] ?? 'soft')) {
            'none' => 'none',
            'crisp' => '4px 4px 0 rgba(21,36,55,.16)',
            default => '0 12px 30px rgba(20,38,64,.10)',
        };
        $shadowLg = match ((string) ($tokens['shadow'] ?? 'soft')) {
            'none' => 'none',
            'crisp' => '7px 7px 0 rgba(21,36,55,.2)',
            default => '0 22px 48px rgba(20,38,64,.16)',
        };
        $buttonStyle = ((string) ($button['style'] ?? 'solid')) === 'outline' ? 'outline' : 'solid';
        $pattern = (string) ($background['pattern'] ?? 'none');
        $gradient = (string) ($background['gradient'] ?? 'none');
        $overlay = is_numeric($background['overlay'] ?? null) ? (float) $background['overlay'] : .15;
        $overlayPercent = (int) round(max(0.0, min(100.0, $overlay > 1 ? $overlay : $overlay * 100.0)));
        $backgroundCss = '';
        if ($pattern === 'grid') {
            $backgroundCss = '.cms-page .cms-section--bg-canvas{background-image:linear-gradient(color-mix(in srgb,var(--cms-brand) 12%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--cms-brand) 12%,transparent) 1px,transparent 1px);background-size:28px 28px;}';
        } elseif ($pattern === 'grain') {
            $backgroundCss = '.cms-page .cms-section--bg-canvas{background-image:radial-gradient(color-mix(in srgb,var(--cms-brand) 13%,transparent) 1px,transparent 1px);background-size:9px 9px;}';
        }
        if ($gradient === 'dawn') {
            $backgroundCss .= '.cms-page .cms-section--bg-accent{background-image:linear-gradient(120deg,color-mix(in srgb,var(--cms-accent) ' . $overlayPercent . '%,var(--cms-canvas)),var(--cms-surface));}';
        } elseif ($gradient === 'midnight') {
            $backgroundCss .= '.cms-page .cms-section--bg-accent{background-image:linear-gradient(120deg,color-mix(in srgb,var(--cms-brand) ' . $overlayPercent . '%,var(--cms-canvas)),var(--cms-surface));}';
        }
        $motionCss = '';
        if (($motion['enabled'] ?? false) === true && ($motion['preset'] ?? 'none') !== 'none') {
            $duration = self::num($motion['duration'] ?? null, 500, 100, 2000);
            $distance = self::num($motion['spacing'] ?? null, 20, 0, 80);
            $ease = (($motion['easing'] ?? 'calm') === 'snappy') ? 'cubic-bezier(.16,.88,.25,1)' : 'ease-out';
            $motionCss = '.cms-page .cms-component{animation:ea-ds-reveal ' . $duration . 'ms ' . $ease . ' both;--ea-ds-distance:' . $distance . 'px;}'
                . '@keyframes ea-ds-reveal{from{opacity:0;transform:translateY(var(--ea-ds-distance,20px));}to{opacity:1;transform:none;}}'
                . '@media (prefers-reduced-motion:reduce){.cms-page .cms-component{animation:none!important;}}';
            if (($motion['preset'] ?? '') === 'stagger') {
                $motionCss .= '.cms-page .cms-grid>.cms-component:nth-child(2){animation-delay:80ms;}'
                    . '.cms-page .cms-grid>.cms-component:nth-child(3){animation-delay:160ms;}'
                    . '.cms-page .cms-grid>.cms-component:nth-child(4){animation-delay:240ms;}';
            }
        }
        return '/* EA_DESIGN_SYSTEM_BRIDGE_V1 */'
            . '.cms-page{font-family:' . $font . ';font-size:' . $base . 'px;line-height:' . $lineHeight . ';'
            . '--cms-page-container:' . $container . 'px;--cms-reading:' . $reading . 'px;'
            . '--cms-section-pad:' . $section . 'px;--cms-space-gap:' . $gap . 'px;'
            . '--cms-space-card:' . $cardPad . 'px;--cms-radius-small:' . $rSmall . 'px;'
            . '--cms-radius-medium:' . $rMed . 'px;--cms-radius-large:' . $rLarge . 'px;'
            . '--cms-shadow:' . $shadow . ';--cms-shadow-md:' . $shadow . ';--cms-shadow-lg:' . $shadowLg . ';}'
            . '.cms-page .cms-display{font-family:' . $font . ';font-size:clamp(2rem,5vw,' . $display . 'px);}'
            . '.cms-page .cms-heading{font-family:' . $font . ';font-size:clamp(1.5rem,3vw,' . $heading . 'px);}'
            . '.cms-page .cms-richtext :is(h2,h3,h4),.cms-page .cms-quote__text,.cms-page .cms-stats__value{font-family:' . $font . ';}'
            . '.cms-page .cms-button{height:auto;min-height:' . $buttonHeight . 'px;padding-inline:' . $buttonPad . 'px;'
            . 'border-radius:' . $buttonRadius . 'px;font-weight:' . $buttonWeight . ';}'
            . ($buttonStyle === 'outline'
                ? '.cms-page .cms-button--primary{background:transparent;color:var(--cms-brand);border-color:var(--cms-brand);}'
                : '')
            . $backgroundCss . $motionCss;
    }
}
