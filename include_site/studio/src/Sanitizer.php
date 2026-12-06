<?php
declare(strict_types=1);

namespace ExpertsAcademy\Studio;

use DOMDocument;
use DOMElement;
use DOMNode;
use DOMXPath;

/**
 * Allowlist HTML sanitizer for rich-text properties.
 *
 * Input is parsed in a fragment context, then re-serialized from an allowlisted
 * DOM. Unknown elements are unwrapped; scripts, styles, frames, event handlers
 * and javascript:/data: URLs are removed. Output is safe to embed as HTML.
 */
final class Sanitizer
{
    private const ALLOWED = [
        'p' => ['dir', 'style'], 'br' => [],
        'strong' => [], 'b' => [], 'em' => [], 'i' => [], 'u' => [], 's' => [], 'del' => [],
        'ul' => ['data-type'], 'ol' => [], 'li' => ['data-type', 'data-checked'],
        'blockquote' => [], 'h2' => ['dir', 'style'], 'h3' => ['dir', 'style'], 'h4' => ['dir', 'style'],
        'span' => ['style'],
        'img' => ['src', 'alt', 'loading', 'decoding'],
        'a' => ['href', 'title', 'rel'],
        'code' => [], 'pre' => [], 'hr' => [],
        'table' => [], 'thead' => [], 'tbody' => [], 'tr' => [], 'th' => [], 'td' => [],
    ];

    private const DROP_WITH_CONTENT = ['script','style','iframe','object','embed','form','input','button','textarea','select','link','meta','svg','math','video','audio','source','template'];

    private const MAX_LENGTH = 20000;

    public static function richText(string $html): string
    {
        $html = mb_substr(trim($html), 0, self::MAX_LENGTH);
        if ($html === '') {
            return '';
        }
        if (!class_exists(DOMDocument::class)) {
            return '<p>' . Html::e(strip_tags($html)) . '</p>';
        }

        $previous = libxml_use_internal_errors(true);
        $document = new DOMDocument('1.0', 'UTF-8');
        $wrapped = '<div>' . $html . '</div>';
        $document->loadHTML('<?xml encoding="UTF-8">' . $wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_NONET);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $root = $document->getElementsByTagName('div')->item(0);
        if (!$root instanceof DOMElement) {
            return '';
        }
        self::clean($root);
        $output = '';
        foreach ($root->childNodes as $child) {
            $output .= $document->saveHTML($child);
        }
        return trim($output);
    }

    // EA_EDITOR_DOCS_TOOLBAR_V1 — tightly restricted HTML and CSS used by Page Studio.
    private static function clean(DOMNode $node): void
    {
        for ($child = $node->firstChild; $child !== null;) {
            $next = $child->nextSibling;
            if ($child instanceof DOMElement) {
                $name = strtolower($child->nodeName);
                if (in_array($name, self::DROP_WITH_CONTENT, true)) {
                    $node->removeChild($child);
                    $child = $next;
                    continue;
                }
                if (!array_key_exists($name, self::ALLOWED)) {
                    self::clean($child);
                    while ($child->firstChild !== null) {
                        $node->insertBefore($child->firstChild, $child);
                    }
                    $node->removeChild($child);
                    $child = $next;
                    continue;
                }

                $rawDir = strtolower(trim($child->getAttribute('dir')));
                $rawStyle = $child->getAttribute('style');
                $src = trim($child->getAttribute('src'));
                $href = trim($child->getAttribute('href'));
                $alt = $child->getAttribute('alt');
                $taskType = $child->getAttribute('data-type');
                $checked = $child->getAttribute('data-checked');

                $allowedAttributes = self::ALLOWED[$name];
                for ($i = $child->attributes->length - 1; $i >= 0; --$i) {
                    $attribute = $child->attributes->item($i);
                    if ($attribute === null) {
                        continue;
                    }
                    $attributeName = strtolower($attribute->nodeName);
                    if (!in_array($attributeName, $allowedAttributes, true) || str_starts_with($attributeName, 'on')) {
                        $child->removeAttribute($attribute->nodeName);
                    }
                }

                if (in_array($name, ['p', 'h2', 'h3', 'h4'], true)) {
                    if (in_array($rawDir, ['rtl', 'ltr', 'auto'], true)) {
                        $child->setAttribute('dir', $rawDir);
                    } else {
                        $child->removeAttribute('dir');
                    }
                }

                $safeStyle = self::cleanRichStyle($rawStyle, $name);
                if ($safeStyle !== '') {
                    $child->setAttribute('style', $safeStyle);
                } else {
                    $child->removeAttribute('style');
                }

                if ($name === 'ul' && $taskType === 'taskList') {
                    $child->setAttribute('data-type', 'taskList');
                } elseif ($name === 'ul') {
                    $child->removeAttribute('data-type');
                }
                if ($name === 'li' && $taskType === 'taskItem') {
                    $child->setAttribute('data-type', 'taskItem');
                    $child->setAttribute('data-checked', $checked === 'true' ? 'true' : 'false');
                } elseif ($name === 'li') {
                    $child->removeAttribute('data-type');
                    $child->removeAttribute('data-checked');
                }
                if ($name === 'a') {
                    if (self::isSafeUrl($href)) {
                        $child->setAttribute('href', $href);
                        $child->setAttribute('rel', 'noopener noreferrer');
                    } else {
                        $child->removeAttribute('href');
                        $child->removeAttribute('rel');
                    }
                }
                if ($name === 'img') {
                    // Image URLs must be site-relative or HTTP(S), never data:, javascript: or SVG HTML payloads.
                    if (!self::isSafeImageUrl($src)) {
                        $node->removeChild($child);
                        $child = $next;
                        continue;
                    }
                    $child->setAttribute('src', $src);
                    $child->setAttribute('alt', mb_substr($alt, 0, 300));
                    $child->setAttribute('loading', 'lazy');
                    $child->setAttribute('decoding', 'async');
                }
                self::clean($child);
            } elseif ($child->nodeType === XML_COMMENT_NODE || $child->nodeType === XML_PI_NODE) {
                $node->removeChild($child);
            }
            $child = $next;
        }
    }

    private static function isSafeImageUrl(string $url): bool
    {
        if ($url === '' || strlen($url) > 2000 || preg_match('/[\\s"\'<>]/', $url) === 1) {
            return false;
        }
        if (preg_match('/\Ahttps?:\/\/[^\s"\'<>]+\z/iD', $url) === 1) {
            return true;
        }
        return preg_match('/\A\/(?!\/)[A-Za-z0-9._~!$&()*+,;=:@%\/?#-]+\z/D', $url) === 1;
    }

    private static function safeCssColor(string $value): string
    {
        $value = strtolower(trim($value));
        if (preg_match('/\A#[0-9a-f]{6}\z/D', $value) === 1) {
            return $value;
        }
        if (preg_match('/\Argb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)\z/D', $value, $rgb) === 1) {
            $r = (int) $rgb[1];
            $g = (int) $rgb[2];
            $b = (int) $rgb[3];
            if ($r <= 255 && $g <= 255 && $b <= 255) {
                return sprintf('#%02x%02x%02x', $r, $g, $b);
            }
        }
        return '';
    }

    private static function cleanRichStyle(string $style, string $tag): string
    {
        if (!in_array($tag, ['p', 'h2', 'h3', 'h4', 'span'], true)) {
            return '';
        }
        $rules = [];
        foreach (explode(';', $style) as $declaration) {
            if (!str_contains($declaration, ':')) {
                continue;
            }
            [$key, $raw] = array_map('trim', explode(':', $declaration, 2));
            $key = strtolower($key);
            if (in_array($tag, ['p', 'h2', 'h3', 'h4'], true)) {
                if ($key === 'text-align' && in_array(strtolower($raw), ['right', 'left', 'center', 'justify'], true)) {
                    $rules['text-align'] = strtolower($raw);
                } elseif ($key === 'line-height' && in_array($raw, ['1', '1.15', '1.5', '2', '2.5', '3'], true)) {
                    $rules['line-height'] = $raw;
                } elseif ($key === 'padding-inline-start' && preg_match('/\A(\d{1,3})px\z/D', $raw, $m) === 1
                    && (int) $m[1] <= 192 && (int) $m[1] % 24 === 0) {
                    $rules['padding-inline-start'] = (int) $m[1] . 'px';
                }
            } elseif ($tag === 'span') {
                if (in_array($key, ['color', 'background-color'], true)) {
                    $color = self::safeCssColor($raw);
                    if ($color !== '') {
                        $rules[$key] = $color;
                    }
                } elseif ($key === 'font-size' && preg_match('/\A(\d{1,2})(px|pt)\z/D', $raw, $m) === 1
                    && (int) $m[1] >= 8 && (int) $m[1] <= 72) {
                    $rules[$key] = (int) $m[1] . $m[2];
                } elseif ($key === 'font-family') {
                    $font = trim($raw, " \t\n\r\0\x0B\"'");
                    $family = ['arial' => 'Arial', 'tahoma' => 'Tahoma', 'verdana' => 'Verdana',
                        'georgia' => 'Georgia', 'times new roman' => 'Times New Roman',
                        'courier new' => 'Courier New'];
                    if (array_key_exists(strtolower($font), $family)) {
                        $rules['font-family'] = '"' . $family[strtolower($font)] . '"';
                    }
                }
            }
        }
        $parts = [];
        foreach ($rules as $key => $value) {
            $parts[] = $key . ': ' . $value;
        }
        return $parts ? implode('; ', $parts) . ';' : '';
    }
    public static function isSafeUrl(string $url): bool
    {
        if ($url === '') {
            return false;
        }
        if (preg_match('/\A\/(?!\/)[A-Za-z0-9._~!$&\'()*+,;=:@%\/?#-]*\z/D', $url) === 1) {
            return true;
        }
        if (preg_match('/\A#[A-Za-z0-9_-]{1,80}\z/D', $url) === 1) {
            return true;
        }
        if (preg_match('/\Ahttps?:\/\/[^\s"\'<>]{1,2000}\z/iD', $url) === 1) {
            return true;
        }
        return preg_match('/\A(mailto|tel):[^\s"\'<>]{1,200}\z/iD', $url) === 1;
    }

    /** Plain multi-line text: no markup at all. */
    public static function plainText(string $text): string
    {
        return Html::e(mb_substr(trim($text), 0, 8000));
    }
}
