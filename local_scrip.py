#!/usr/bin/env python3
"""Phase 2: safely link legacy CMS page rows to matching Studio pages.

Run from /opt/lampp/htdocs/expertsacademy. This does not change database data.
"""
from pathlib import Path
from datetime import datetime
import shutil
import sys
import difflib

ROOT = Path.cwd()
expected = ['site_admin/category_manage.php', 'site_admin/studio/src/App.tsx',
            'site_admin/studio/src/components/Dialogs.tsx',
            'site_admin/studio_api.php',
            'include_site/studio/src/Repo/PageRepository.php']
for name in expected:
    if not (ROOT / name).is_file():
        sys.exit(f'STOP: Expected project file missing: {name}')

replacements = {}

def change(path, old, new, count=1):
    content = replacements.get(path)
    if content is None:
        content = (ROOT / path).read_bytes().decode('utf-8')
    if content.count(old) != count:
        sys.exit(f'STOP: {path}: Expected marker count={count}, found={content.count(old)}: {old[:90]!r}')
    replacements[path] = content.replace(old, new, count)

# The live category_manage.php was already edited to remove the obsolete builder.
p = 'site_admin/category_manage.php'
mark = '<strong class="cms-page-row__title"><?= htmlspecialchars((string) $read[\'tbl_categories_title\'], ENT_QUOTES, \'UTF-8\') ?></strong>'
addition = '''
                                                 <?php if ((int) $t === 4): ?>
                                                     <?php
                                                     $studioLocaleEntries = [];
                                                     $rowLocale = (string) ($read['tbl_categories_lng'] ?? '');
                                                     if (in_array($rowLocale, ['fa', 'en'], true)) {
                                                         $studioLocaleEntries[$rowLocale] = $read;
                                                     }
                                                     if (is_array($readEn)) {
                                                         $studioLocaleEntries['en'] = $readEn;
                                                     }
                                                     ?>
                                                     <?php foreach ($studioLocaleEntries as $studioLocale => $studioLegacyEntry): ?>
                                                         <?php
                                                         $studioParams = http_build_query([
                                                             'legacy_code' => (string) $studioLegacyEntry['tbl_categories_code'],
                                                             'locale' => $studioLocale,
                                                             'title' => (string) $studioLegacyEntry['tbl_categories_title'],
                                                         ], '', '&', PHP_QUERY_RFC3986);
                                                         ?>
                                                         <a class="btn btn-xs btn-primary"
                                                            href="page_studio.php?<?= htmlspecialchars($studioParams, ENT_QUOTES, 'UTF-8') ?>">
                                                            ویرایش در Page Studio (<?= $studioLocale === 'fa' ? 'فارسی' : 'انگلیسی' ?>)
                                                         </a>
                                                     <?php endforeach; ?>
                                                 <?php endif; ?>'''
change(p, mark, mark + addition)
# Make the legacy edit action explicit for the main category rows.
change(p, '<a href="?t=<?= $t . \'&id=\' . $read[\'tbl_categories_code\'] ?>&do=edit" class="btn btn-xs btn-warning" style="font-size:8px;"><?= $lang[23] ?></a>',
       '<a href="?t=<?= $t . \'&id=\' . $read[\'tbl_categories_code\'] ?>&do=edit" class="btn btn-xs btn-warning" style="font-size:8px;"><?= ((int) $t === 4 ? \'ویرایش با CMS قدیمی\' : $lang[23]) ?></a>')

# Include standalone Studio pages in the legacy "Design Pages" listing. These
# are not converted into fake CMS categories and disappear as soon as deleted.
marker = '''<?php
                        // start pagination'''
insert = '''<?php if ((int) $t === 4 && !isset($do)): ?>
                            <?php
                            $independentStudioPages = Query(
                                "SELECT id, title, locale, status, full_path FROM tbl_studio_pages
                                 WHERE legacy_code IS NULL ORDER BY updated_at DESC, id DESC"
                            );
                            ?>
                            <div class="card mt-3 mb-3">
                                <div class="card-body">
                                    <h6>صفحات مستقل Page Studio</h6>
                                    <p class="text-muted">این صفحات به CMS قدیمی متصل نیستند.</p>
                                    <table class="table table-bordered table-striped">
                                        <thead><tr><th>عنوان</th><th>زبان</th><th>وضعیت</th><th>عملیات</th></tr></thead>
                                        <tbody>
                                        <?php while ($studioRow = mysqli_fetch_assoc($independentStudioPages)): ?>
                                            <tr>
                                                <td><?= htmlspecialchars((string) $studioRow['title'], ENT_QUOTES, 'UTF-8') ?></td>
                                                <td><?= htmlspecialchars((string) $studioRow['locale'], ENT_QUOTES, 'UTF-8') ?></td>
                                                <td><?= htmlspecialchars((string) $studioRow['status'], ENT_QUOTES, 'UTF-8') ?></td>
                                                <td><a class="btn btn-xs btn-primary"
                                                       href="page_studio.php?page_id=<?= rawurlencode((string) $studioRow['id']) ?>">ویرایش در Page Studio</a></td>
                                            </tr>
                                        <?php endwhile; ?>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        <?php endif; ?>
                        <?php
                        // start pagination'''
change(p,marker,insert)

# Resolve legacy_code+locale server-side so an existing page is never mistaken
# for a new one even when outside the 30-page dropdown listing.
p = 'include_site/studio/src/Repo/PageRepository.php'
marker = '    /** @return array<string,mixed> */\n    public function save('
insert = '''    /** Find a Studio page tied to a legacy CMS category, without loading its document. */
    public function idForLegacyCode(string $code, string $locale): ?string
    {
        if (preg_match('/\\A[A-Za-z0-9_-]{1,64}\\z/D', $code) !== 1 ||
            !in_array($locale, ['fa', 'en'], true)) {
            throw Problem::invalid(['legacyCode' => 'Invalid legacy page identifier or locale.']);
        }
        $row = Db::one(
            'SELECT id FROM tbl_studio_pages WHERE legacy_code = ? AND locale = ? LIMIT 1',
            [$code, $locale]
        );
        return $row !== null ? (string) $row['id'] : null;
    }

    /** @return array<string,mixed> */
    public function save('''
change(p,marker,insert)

p='site_admin/studio_api.php'
marker = '''            'pages' => isset($_GET['id'])'''
insert = '''            'page_lookup' => ['id' => $pages->idForLegacyCode(
                is_string($_GET['legacyCode'] ?? null) ? (string) $_GET['legacyCode'] : '',
                is_string($_GET['locale'] ?? null) ? (string) $_GET['locale'] : ''
            )],
            'pages' => isset($_GET['id'])'''
change(p,marker,insert)

p='site_admin/studio/src/App.tsx'
change(p,"  const [pages, setPages] = useState<PageSummary[]>([]);",
       """  const [pages, setPages] = useState<PageSummary[]>([]);
  const [pagesLoaded, setPagesLoaded] = useState(false);
  const [creationSource, setCreationSource] = useState<{
    title: string; locale: 'fa' | 'en'; legacyCode: string; fullPath: string;
  } | null>(null);
  const initialNavigationHandled = useRef(false);""")
change(p,"    setPages(response.pages);\n    return response.pages;",
       "    setPages(response.pages);\n    setPagesLoaded(true);\n    return response.pages;")
old = '''  useEffect(() => {
    if (activePage || pages.length === 0) return;
    void openPage(pages[0].id);
  }, [activePage, openPage, pages]);'''
new = '''  useEffect(() => {
    if (!pagesLoaded || initialNavigationHandled.current) return;
    initialNavigationHandled.current = true;
    const params = new URLSearchParams(window.location.search);
    const pageId = params.get('page_id');
    if (pageId) {
      void openPage(pageId);
      return;
    }
    const legacyCode = params.get('legacy_code');
    if (legacyCode) {
      const locale = params.get('locale') === 'en' ? 'en' : 'fa';
      const title = (params.get('title') ?? '').slice(0, 200);
      void (async () => {
        try {
          const found = await api.get<{ id: string | null }>('page_lookup', { legacyCode, locale });
          if (found.id) {
            await openPage(found.id);
          } else {
            setCreationSource({ title, locale, legacyCode, fullPath: '' });
            setCreateOpen(true);
            notify('info', 'این صفحه نسخهٔ Studio ندارد. می‌توانید نسخهٔ جدید بسازید یا آن را در CMS قدیمی ویرایش کنید.');
          }
        } catch (error) {
          notify('error', error instanceof Error ? error.message : 'یافتن صفحه در Studio ممکن نشد.');
        }
      })();
      return;
    }
    if (pages.length > 0) void openPage(pages[0].id);
  }, [api, openPage, pages, pagesLoaded]);'''
change(p,old,new)
# Both the toolbar and empty-state button create a fresh independent page.
change(p,'onClick={() => setCreateOpen(true)}',
       'onClick={() => { setCreationSource(null); setCreateOpen(true); }}',2)
# Existing create dialog block is passed optional prefill and CMS edit link.
marker = '''      <CreatePageDialog open={createOpen} onOpenChange={setCreateOpen} busy={busy === 'create'} onCreate={handleCreate} />'''
insert = '''      <CreatePageDialog
        initial={creationSource}
        legacyEditorUrl={creationSource?.legacyCode
          ? `category_manage.php?t=4&do=edit&id=${encodeURIComponent(creationSource.legacyCode)}`
          : undefined}
        open={createOpen} onOpenChange={setCreateOpen} busy={busy === 'create'} onCreate={handleCreate} />'''
change(p,marker,insert)

p='site_admin/studio/src/components/Dialogs.tsx'
change(p,'''  open: boolean;
  onOpenChange: (open: boolean) => void;
  busy: boolean;
  onCreate: (input: { title: string; locale: 'fa' | 'en'; legacyCode: string; fullPath: string }) => Promise<void>;
}''',
'''  open: boolean;
  onOpenChange: (open: boolean) => void;
  busy: boolean;
  initial?: { title: string; locale: 'fa' | 'en'; legacyCode: string; fullPath: string } | null;
  legacyEditorUrl?: string;
  onCreate: (input: { title: string; locale: 'fa' | 'en'; legacyCode: string; fullPath: string }) => Promise<void>;
}''')
change(p,"export function CreatePageDialog({ open, onOpenChange, busy, onCreate }: CreateProps) {",
       "export function CreatePageDialog({ open, onOpenChange, busy, onCreate, initial, legacyEditorUrl }: CreateProps) {")
marker = "  const [fullPath, setFullPath] = useState('');\n\n  return ("
insert = """  const [fullPath, setFullPath] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? '');
    setLocale(initial?.locale ?? 'en');
    setLegacyCode(initial?.legacyCode ?? '');
    setFullPath(initial?.fullPath ?? '');
  }, [open, initial?.title, initial?.locale, initial?.legacyCode, initial?.fullPath]);

  return ("""
change(p,marker,insert)
marker = '''           <button type="button" disabled={busy || title.trim() === ''}'''
insert = '''           {legacyEditorUrl && (
             <a href={legacyEditorUrl} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700">
               ویرایش با CMS قدیمی
             </a>
           )}
           <button type="button" disabled={busy || title.trim() === ''}'''
change(p,marker,insert)

# All checks pass before any modification is written.
backup = Path.home() / 'expertsacademy-quarantine' / 'studio-link-patch-backup' / datetime.now().strftime('%Y%m%d-%H%M%S')
backup.mkdir(parents=True, exist_ok=False)
for name, content in replacements.items():
    dest = ROOT / name
    backup_file = backup / name
    backup_file.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(dest, backup_file)
for name, content in replacements.items():
    original = (ROOT / name).read_bytes()
    updated = content.encode('utf-8')
    # The legacy PHP template has CRLF line endings. Git flags CR on changed
    # lines as trailing whitespace, so use LF on changed lines only, leaving
    # every untouched original line byte-for-byte intact.
    if name == 'site_admin/category_manage.php':
        before = original.splitlines(keepends=True)
        after = updated.splitlines(keepends=True)
        cleaned = []
        for tag, ai, aj, bi, bj in difflib.SequenceMatcher(
            a=before, b=after, autojunk=False
        ).get_opcodes():
            for line in after[bi:bj]:
                if tag != 'equal' and line.endswith(b'\r\n'):
                    line = line[:-2] + b'\n'
                cleaned.append(line)
        updated = b''.join(cleaned)
    (ROOT / name).write_bytes(updated)
    print('Updated:', name)
print('Backups:', backup)
print('No database records were changed. Run PHP lint + frontend build before testing in browser.')
