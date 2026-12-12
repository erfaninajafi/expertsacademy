<?php
declare(strict_types=1);

namespace ExpertsAcademy\Studio\Repo;

use ExpertsAcademy\Studio\Db;
use ExpertsAcademy\Studio\Env;
use ExpertsAcademy\Studio\Problem;
use ExpertsAcademy\Studio\Uuid;
use ExpertsAcademy\Studio\Render\MapMediaResolver;

/**
 * Media metadata and safe upload handling.
 *
 * Files are renamed with a random key, validated by MIME sniffing, size and
 * extension, and stored under a dedicated directory that denies script
 * execution. The original filename is kept only as metadata.
 */
final class MediaRepository
{
    private const ALLOWED = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/avif' => 'avif',
        'image/svg+xml' => 'svg',
        'video/mp4' => 'mp4',
        'video/webm' => 'webm',
    ];
    private const MAX_IMAGE_BYTES = 32 * 1024 * 1024;
    private const MAX_VIDEO_BYTES = 256 * 1024 * 1024;
    // EA_MEDIA_PHASE4_SAFE_V1_20261206


    /**
     * EA_MEDIA_URL_AND_SRCSET_ROUTE_V1_20261205
     * Respect an explicit asset URL. Otherwise infer local subdirectory from
     * the current PHP entrypoint; root-domain deployment remains root-relative.
     */
    private static function publicAssetBase(): string
    {
        $configured = rtrim(Env::string('asset_url', '/'), '/');
        if ($configured !== '') {
            return $configured;
        }
        $entry = (string) ($_SERVER['SCRIPT_NAME'] ?? '');
        $folder = basename(dirname(__DIR__, 4));
        $segment = '/' . $folder . '/';
        $at = strpos($entry, $segment);
        return $at === false ? '' : rtrim(substr($entry, 0, $at) . '/' . $folder, '/');
    }

    // EA_VIDEO_POSTER_32_256_V2_20261206: deterministic sidecar for uploaded videos.
    // Input files have random server-generated names and were already MIME-checked.
    private static function generateVideoPoster(string $source): void
    {
        $poster = $source . '.poster.jpg';
        if (is_file($poster)) {
            return;
        }
        $ffmpeg = '/usr/bin/ffmpeg';
        $timeout = '/usr/bin/timeout';
        if (!is_file($source) || !is_executable($ffmpeg) || !is_executable($timeout)
            || !function_exists('exec')) {
            Db::log('video poster: ffmpeg, timeout, or PHP exec unavailable');
            return;
        }
        $temp = $poster . '.ea-' . bin2hex(random_bytes(6)) . '.jpg';
        $generated = false;
        foreach (['0.5', '0'] as $seek) {
            $command = escapeshellarg($timeout) . ' -k 2 25 '
                . escapeshellarg($ffmpeg)
                . ' -hide_banner -loglevel error -nostdin -threads 1 -ss ' . $seek
                . ' -i ' . escapeshellarg($source)
                . ' -an -sn -dn -frames:v 1 -vf ' . escapeshellarg('scale=960:-2:force_original_aspect_ratio=decrease')
                . ' -q:v 3 -y ' . escapeshellarg($temp) . ' 2>&1';
            $output = [];
            $status = -1;
            exec($command, $output, $status);
            if ($status === 0 && is_file($temp) && filesize($temp) > 0
                && @getimagesize($temp) !== false) {
                $generated = true;
                break;
            }
            @unlink($temp);
        }
        if ($generated && @rename($temp, $poster)) {
            @chmod($poster, 0644);
        } else {
            @unlink($temp);
            Db::log('video poster extraction failed; original video preserved: ' . basename($source));
        }
    }

    /** The URL is returned only for server-owned, existing sidecar files. */
    public static function posterForVideoUrl(string $videoUrl): ?string
    {
        $path = parse_url($videoUrl, PHP_URL_PATH);
        if (!is_string($path) || !preg_match(
            '~(?:^|/)upload_site/(cms/[0-9]{4}/[0-9]{2}/[0-9a-f]{32}\\.(?:mp4|webm))$~i',
            $path, $match
        )) {
            return null;
        }
        $key = $match[1];
        $file = rtrim(Env::paths()['media'], '/') . '/' . substr($key, 4) . '.poster.jpg';
        if (!is_file($file) || !is_readable($file)) {
            return null;
        }
        return self::publicAssetBase() . '/upload_site/' . $key . '.poster.jpg';
    }

    /** @return list<array<string,mixed>> */
    public function listing(int $limit = 100): array
    {
        $limit = max(1, min(200, $limit));
        $rows = Db::all(
            "SELECT id, storage_key, original_name, mime_type, size_bytes, width, height, alt_text, focal_x, focal_y, created_at
             FROM tbl_studio_media WHERE deleted_at IS NULL
             ORDER BY created_at DESC LIMIT {$limit}"
        );
        return $this->decorate($rows);
    }

    /** Shared URL/metadata normalization for the management catalogue. */
    public function decorate(array $rows): array
    {
        $base = self::publicAssetBase();
        foreach ($rows as &$row) {
            $row['url'] = $base . '/upload_site/' . ltrim((string) $row['storage_key'], '/');
            $row['poster_url'] = str_starts_with((string) $row['mime_type'], 'video/')
                ? self::posterForVideoUrl($row['url']) : null;
            $row['width'] = $row['width'] !== null ? (int) $row['width'] : null;
            $row['height'] = $row['height'] !== null ? (int) $row['height'] : null;
        }
        unset($row);
        return $rows;
    }

    /** @return array<string,mixed> */
    public function register(array $file, string $alt, string $actorId): array
    {
        if (!isset($file['tmp_name'], $file['name'], $file['size'], $file['error'])) {
            throw new Problem(400, 'No file was uploaded.');
        }
        if ((int) $file['error'] !== UPLOAD_ERR_OK) {
            throw new Problem(400, 'The upload did not complete.');
        }
        if ((int) $file['size'] <= 0 || (int) $file['size'] > self::MAX_VIDEO_BYTES) {
            throw new Problem(413, 'The file must be between 1 byte and 256 MB.');
        }
        if (!is_uploaded_file((string) $file['tmp_name'])) {
            throw new Problem(400, 'Invalid upload.');
        }

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = (string) $finfo->file((string) $file['tmp_name']);
        if (!isset(self::ALLOWED[$mime])) {
            throw new Problem(415, 'Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF, SVG, MP4, WebM.');
        }
        $isVideo = $mime === 'video/mp4' || $mime === 'video/webm';
        if (!$isVideo && (int) $file['size'] > self::MAX_IMAGE_BYTES) {
            throw new Problem(413, 'Images must be at most 32 MB.');
        }
        $extension = self::ALLOWED[$mime];
        $checksum = hash_file('sha256', (string) $file['tmp_name']);
        $key = 'cms/' . gmdate('Y/m') . '/' . bin2hex(random_bytes(16)) . '.' . $extension;

        $root = rtrim(Env::paths()['media'], '/');
        $target = $root . '/' . substr($key, 4);
        if (!is_dir(dirname($target)) && !mkdir(dirname($target), 0770, true)) {
            throw new Problem(500, 'The media directory is not writable.');
        }
        if (!move_uploaded_file((string) $file['tmp_name'], $target)) {
            throw new Problem(500, 'The upload could not be stored.');
        }
        @chmod($target, 0640);

        $width = null;
        $height = null;
        if (!$isVideo && $mime !== 'image/svg+xml') {
            $size = @getimagesize($target);
            if (is_array($size)) {
                $width = (int) $size[0];
                $height = (int) $size[1];
            }
        }

        $id = Uuid::v4();
        Db::run(
            'INSERT INTO tbl_studio_media
                (id, storage_key, original_name, mime_type, size_bytes, checksum, width, height, alt_text, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $id, $key, mb_substr((string) $file['name'], 0, 255), $mime, (int) $file['size'],
                $checksum, $width, $height, mb_substr($alt, 0, 500), $actorId,
            ]
        );
        if ($isVideo) {
            self::generateVideoPoster($target);
        }
        if (!$isVideo) {
            try {
                (new \ExpertsAcademy\Studio\Media\ImageOptimizer())->generate($id, $key, $mime, $width);
            } catch (\Throwable $error) {
                Db::log('image variants failed for ' . $id . ': ' . $error->getMessage());
            }
        }
        return ['id' => $id, 'storage_key' => $key, 'mime_type' => $mime, 'width' => $width, 'height' => $height, 'alt_text' => $alt,
            'poster_url' => $isVideo ? self::posterForVideoUrl(self::publicAssetBase() . '/upload_site/' . $key) : null];
    }

    /** Update alt text and the focal point (percent, 0-100). */
    public function updateMeta(string $id, string $alt, int $focalX, int $focalY, string $actorId): array
    {
        $row = Db::one('SELECT id FROM tbl_studio_media WHERE id = ? AND deleted_at IS NULL', [$id]);
        if ($row === null) {
            throw new Problem(404, 'Media item not found.');
        }
        if (mb_strlen($alt) > 500) {
            throw Problem::invalid(['alt' => 'Alt text must be at most 500 characters.']);
        }
        $focalX = max(0, min(100, $focalX));
        $focalY = max(0, min(100, $focalY));
        Db::run(
            'UPDATE tbl_studio_media SET alt_text = ?, focal_x = ?, focal_y = ? WHERE id = ?',
            [mb_substr($alt, 0, 500), $focalX, $focalY, $id]
        );
        (new AuditRepository())->record($actorId, 'media.meta', 'media', $id, null, [
            'focalX' => $focalX, 'focalY' => $focalY,
        ]);
        return ['id' => $id, 'alt_text' => $alt, 'focal_x' => $focalX, 'focal_y' => $focalY];
    }

    /** Resolves every media id referenced by a document in one query. */
    public function resolverFor(array $document): MapMediaResolver
    {
        $ids = [];
        $walk = static function (mixed $value) use (&$walk, &$ids): void {
            if (is_array($value)) {
                if (isset($value['id']) && is_string($value['id']) && Uuid::isValid($value['id'])) {
                    $ids[$value['id']] = true;
                }
                foreach ($value as $item) {
                    $walk($item);
                }
            }
        };
        $walk($document);
        if ($ids === []) {
            return new MapMediaResolver([]);
        }
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $rows = Db::all(
            "SELECT id, storage_key, mime_type, width, height, alt_text, focal_x, focal_y FROM tbl_studio_media
             WHERE deleted_at IS NULL AND id IN ({$placeholders})",
            array_keys($ids)
        );
        $variants = [];
        $variantRows = Db::all(
            "SELECT media_id, format, width, height, storage_key FROM tbl_studio_media_variants
             WHERE media_id IN ({$placeholders}) ORDER BY width",
            array_keys($ids)
        );
        foreach ($variantRows as $variant) {
            $variants[(string) $variant['media_id']][] = $variant;
        }
        $map = [];
        $base = self::publicAssetBase();
        foreach ($rows as $row) {
            $id = (string) $row['id'];
            $srcset = [];
            // EA_MEDIA_URL_AND_SRCSET_ROUTE_V1_20261205: avoid broken responsive images.
            // A missing generated variant can override a working <img src> in browsers.
            foreach ($variants[$id] ?? [] as $variant) {
                $variantKey = (string) ($variant['storage_key'] ?? '');
                $variantFile = rtrim(Env::paths()['media'], '/') . '/' . substr($variantKey, 4);
                if (!str_starts_with($variantKey, 'cms/') || str_contains($variantKey, '..')
                    || !is_file($variantFile) || !is_readable($variantFile)) {
                    continue;
                }
                $srcset[] = $base . '/upload_site/' . ltrim($variantKey, '/')
                    . ' ' . (int) $variant['width'] . 'w';
            }
            $map[$id] = [
                'url' => $base . '/upload_site/' . ltrim((string) $row['storage_key'], '/'),
                'alt' => (string) $row['alt_text'],
                'width' => $row['width'] !== null ? (int) $row['width'] : null,
                'height' => $row['height'] !== null ? (int) $row['height'] : null,
                'srcset' => $srcset,
                'focal' => (int) $row['focal_x'] . '% ' . (int) $row['focal_y'] . '%',
            ];
        }
        return new MapMediaResolver($map);
    }
}
