<?php
declare(strict_types=1);
namespace ExpertsAcademy\Studio\Repo;

use ExpertsAcademy\Studio\Db;
use ExpertsAcademy\Studio\Env;
use ExpertsAcademy\Studio\Problem;
use ExpertsAcademy\Studio\Uuid;

/** Conservative, Studio-only usage discovery and removal. Retain tombstones to reject stale drafts. */
final class MediaManagement
{
    private const MAX_ITEMS = 5000;
    private const SOURCES = [
        'tbl_studio_revisions' => ['document', 'page_history'],
        'tbl_studio_templates' => ['document', 'templates'],
        'tbl_studio_component_presets' => ['props', 'presets'],
        'tbl_studio_design_tokens' => ['document', 'themes'],
        'tbl_studio_theme_drafts' => ['tokens', 'theme_drafts'],
        'tbl_studio_component_versions' => ['schema_document', 'component_versions'],
        'tbl_studio_component_proposals' => ['document', 'proposals'],
        'tbl_studio_component_meta' => ['docs_md', 'component_docs'],
    ];

    /** Serialize Studio API writes (including upload and the GET that creates design drafts). */
    public static function lock(): void
    {
        $row = Db::one("SELECT GET_LOCK(CONCAT('ea-media-', SHA1(DATABASE())), 10) AS acquired");
        if ((int) ($row['acquired'] ?? 0) !== 1) {
            throw new Problem(503, 'عملیات دیگری در حال انجام است؛ دوباره تلاش کنید.');
        }
        // Request-scoped PDO closes at shutdown; explicitly release even on Http::json exit.
        register_shutdown_function(static function (): void {
            try { Db::one("SELECT RELEASE_LOCK(CONCAT('ea-media-', SHA1(DATABASE()))) AS released"); }
            catch (\Throwable) { /* Connection close also releases the lock. */ }
        });
    }

    public static function tokens(mixed $value): array
    {
        $found = [];
        $walk = static function (mixed $v) use (&$walk, &$found): void {
            if (is_array($v)) { foreach ($v as $k => $x) { if (is_string($k)) $walk($k); $walk($x); } return; }
            if (!is_string($v)) return;
            $v = html_entity_decode($v, ENT_QUOTES | ENT_HTML5, 'UTF-8');
            for ($i = 0; $i < 3; $i++) {
                preg_match_all('/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{32}/i', $v, $matches);
                foreach ($matches[0] as $token) $found[strtolower($token)] = true;
                $next = rawurldecode($v);
                if ($next === $v) break;
                $v = $next;
            }
        };
        $walk($value);
        return array_keys($found);
    }

    private static function stem(string $key): ?string
    {
        return preg_match('~\Acms/[0-9]{4}/(?:0[1-9]|1[0-2])/([0-9a-f]{32})\.(?:jpg|png|webp|avif|svg|mp4|webm)\z~D', $key, $m) ? $m[1] : null;
    }

    private static function rows(bool $deleted = false): array
    {
        $where = $deleted ? 'IS NOT NULL' : 'IS NULL';
        $limit = self::MAX_ITEMS + 1;
        $rows = Db::all("SELECT id, storage_key, mime_type, size_bytes, original_name, width, height, alt_text, focal_x, focal_y, created_at FROM tbl_studio_media WHERE deleted_at $where ORDER BY created_at DESC, id LIMIT $limit");
        if (count($rows) > self::MAX_ITEMS) throw new Problem(409, 'تعداد رسانه‌ها از ظرفیت بررسی امن فعلی بیشتر است.');
        return $rows;
    }

    public static function assertNoDeletedReferences(array $body): void
    {
        $tokens = array_fill_keys(self::tokens($body), true);
        if (!$tokens) return;
        // Query tombstones only; never export deleted metadata to the browser.
        foreach (Db::all('SELECT id, storage_key FROM tbl_studio_media WHERE deleted_at IS NOT NULL') as $row) {
            $stem = self::stem((string) $row['storage_key']);
            if (isset($tokens[strtolower((string) $row['id'])]) || ($stem !== null && isset($tokens[$stem]))) {
                throw new Problem(409, 'محتوا به رسانه حذف‌شده ارجاع دارد. آن را جایگزین کنید.');
            }
        }
    }

    private static function usage(array $rows): array
    {
        $lookup = []; $result = [];
        foreach ($rows as $row) {
            $id = (string) $row['id']; $result[$id] = [];
            $lookup[strtolower($id)][] = $id;
            $stem = self::stem((string) $row['storage_key']);
            if ($stem !== null) $lookup[$stem][] = $id;
            else $result[$id]['unsafe_storage'] = true;
        }
        if (!$lookup) return $result;
        // A duplicate generated stem (even under another record) is ambiguous ownership.
        $owners = [];
        foreach (Db::all('SELECT id, storage_key FROM tbl_studio_media') as $owner) {
            $stem = self::stem((string) $owner['storage_key']);
            if ($stem !== null) $owners[$stem][] = (string) $owner['id'];
        }
        foreach ($owners as $stem => $ids) {
            if (count($ids) > 1) foreach ($lookup[$stem] ?? [] as $id) $result[$id]['unsafe_storage'] = true;
        }
        // Corrupt/cross-linked variant ownership must never authorize removal of another original.
        foreach (Db::all('SELECT media_id, storage_key FROM tbl_studio_media_variants') as $variant) {
            foreach (self::tokens((string) $variant['storage_key']) as $token) {
                foreach ($lookup[$token] ?? [] as $id) {
                    if ($id !== (string) $variant['media_id']) $result[$id]['unsafe_storage'] = true;
                }
            }
        }
        foreach (Db::all('SELECT DISTINCT media_id FROM tbl_studio_media_usages') as $row) {
            if (isset($result[$row['media_id']])) $result[$row['media_id']]['usage_index'] = true;
        }
        foreach (self::SOURCES as $table => [$column, $label]) {
            // Fixed schema identifiers. Missing tables or invalid JSON fail closed.
            $statement = Db::pdo()->query("SELECT `$column` FROM `$table`");
            while (($raw = $statement->fetchColumn()) !== false) {
                $value = $column === 'docs_md' ? (string) $raw : json_decode((string) $raw, true, 128, JSON_THROW_ON_ERROR);
                foreach (self::tokens($value) as $token) {
                    foreach ($lookup[$token] ?? [] as $id) $result[$id][$label] = true;
                }
            }
            $statement->closeCursor();
        }
        return $result;
    }

    /** No arbitrary path supplied by client. Only exact generated keys and derivatives. */
    public static function pathsFor(array $row, array $variants, string $root): array
    {
        $key = (string) $row['storage_key']; $stem = self::stem($key);
        if ($stem === null) throw new Problem(409, 'مسیر رسانه معتبر نیست؛ حذف متوقف شد.');
        $dir = dirname(substr($key, 4));
        $root = realpath($root);
        if ($root === false || !is_dir($root)) throw new Problem(409, 'پوشه رسانه در دسترس نیست.');
        $folder = $root;
        foreach (explode('/', $dir) as $part) {
            $folder .= DIRECTORY_SEPARATOR . $part;
            if (is_link($folder) || (file_exists($folder) && (!is_dir($folder) || realpath($folder) !== $folder))) {
                throw new Problem(409, 'مسیر غیرعادی رسانه؛ حذف متوقف شد.');
            }
        }
        $name = basename($key); $names = [$name];
        if (preg_match('/\.(mp4|webm)$/D', $name)) $names[] = $name . '.poster.jpg';
        $pattern = '~\A' . preg_quote($stem, '~') . '-(?:480|960|1440)w\.(?:avif|webp|png|jpg)\z~D';
        foreach ($variants as $variant) {
            $vk = (string) $variant['storage_key'];
            if (dirname($vk) !== dirname($key) || !preg_match($pattern, basename($vk))) throw new Problem(409, 'مسیر نسخه بهینه‌شده معتبر نیست.');
            $names[] = basename($vk);
        }
        // Include deterministic orphan derivatives if optimization wrote a file before its DB record.
        if (is_dir($folder)) {
            $entries = @scandir($folder);
            if ($entries === false) throw new Problem(409, 'پوشه رسانه قابل بررسی نیست.');
            foreach ($entries as $candidate) if (preg_match($pattern, $candidate)) $names[] = $candidate;
        }
        $files = [];
        foreach (array_unique($names) as $name) {
            $path = $folder . DIRECTORY_SEPARATOR . $name;
            if (is_link($path) || (file_exists($path) && (!is_file($path) || realpath($path) !== $path))) throw new Problem(409, 'فایل غیرعادی رسانه؛ حذف متوقف شد.');
            if (is_file($path)) $files[] = $path;
        }
        return $files;
    }

    private static function variants(): array
    {
        $out = [];
        foreach (Db::all('SELECT media_id, storage_key FROM tbl_studio_media_variants') as $row) $out[$row['media_id']][] = $row;
        return $out;
    }

    public function listing(): array
    {
        $rows = self::rows(); $usage = self::usage($rows); $variants = self::variants();
        $root = Env::paths()['media']; $total = 0; $original = 0; $unknown = 0;
        foreach ($rows as &$row) {
            $id = $row['id']; $original += (int) $row['size_bytes']; $bytes = 0;
            try {
                foreach (self::pathsFor($row, $variants[$id] ?? [], $root) as $path) {
                    $size = @filesize($path); if ($size === false) throw new \RuntimeException('size'); $bytes += $size;
                }
                $total += $bytes;
            } catch (\Throwable) { $usage[$id]['unsafe_storage'] = true; $bytes = null; $unknown++; }
            $row['usage_sources'] = array_keys($usage[$id]); $row['in_use'] = $usage[$id] !== [];
            $row['disk_bytes'] = $bytes;
        }
        unset($row);
        return ['items' => (new MediaRepository())->decorate($rows), 'stats' => ['totalCount' => count($rows), 'totalBytes' => (string) $original, 'diskBytes' => $total, 'unknownDiskCount' => $unknown]];
    }

    public function delete(array $ids, string $actor): array
    {
        if (!$ids || !array_is_list($ids) || count($ids) > self::MAX_ITEMS) throw new Problem(422, 'فهرست رسانه‌ها معتبر نیست.');
        foreach ($ids as $id) Uuid::require($id);
        $ids = array_values(array_unique($ids));
        $rows = array_column(self::rows(), null, 'id'); $selected = [];
        foreach ($ids as $id) {
            if (!isset($rows[$id])) throw new Problem(409, 'فهرست تغییر کرده است؛ دوباره بارگذاری کنید.');
            $selected[] = $rows[$id];
        }
        $usage = self::usage($selected); $variants = self::variants(); $paths = [];
        foreach ($selected as $row) {
            $id = $row['id'];
            if ($usage[$id]) throw new Problem(409, 'حداقل یک رسانه در محتوا استفاده شده یا مسیر آن ناامن است؛ هیچ رسانه‌ای حذف نشد.');
            $paths[$id] = self::pathsFor($row, $variants[$id] ?? [], Env::paths()['media']);
        }
        // Preserve IDs and original keys as tombstones; no FK cascade or loss of history.
        Db::transaction(static function () use ($ids, $actor): void {
            foreach ($ids as $id) {
                if (Db::run('UPDATE tbl_studio_media SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL', [$id]) !== 1) throw new Problem(409, 'رسانه تغییر کرده است.');
                (new AuditRepository())->record($actor, 'media.delete', 'media', $id, null, ['permanent' => true]);
            }
        });
        $failed = []; $removed = 0;
        foreach ($paths as $id => $files) {
            foreach ($files as $path) {
                clearstatcache(true, $path);
                if (!file_exists($path) && !is_link($path)) continue;
                if (is_link($path) || realpath($path) !== $path || !is_file($path) || !@unlink($path)) {
                    $failed[$id] = true; Db::log('media cleanup failed: ' . $id); continue;
                }
                $removed++;
            }
        }
        return ['deletedIds' => $ids, 'removedFiles' => $removed, 'cleanupFailedIds' => array_keys($failed)];
    }
}
