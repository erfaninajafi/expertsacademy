import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { animate } from 'motion';
import { ApiError, createApi, validate, type ApiClient } from './api';
import { useEditor } from './store';
import { backupDraft, readDraftBackup, clearDraftBackup, savedDraftState, type DraftBackup } from './draftSafety';
import { deviceLabel, localizeComponent } from './i18n';
import type {
  ComponentDefinition,
  Device,
  MediaItem,
  MediaStats,
  MediaDeleteResult,
  PageDocument,
  PageRecord,
  PageSummary,
  QualityChecks,
  RoleUser,
  StudioConfig,
  ThemeRecord,
  ValidationResult,
} from './types';
import { Library } from './components/Library';
import { Canvas } from './components/Canvas';
import { Inspector } from './components/Inspector';
import { Preview } from './components/Preview';
import { CreatePageDialog, MediaDialog, PublishingDialog, Modal } from './components/Dialogs';
import { RoleManagementPanel } from './components/RoleManagementPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DesignSystemManager } from './components/DesignSystemWorkbench';
import { ComponentStudio } from './components/ComponentStudio';
import { HistoryDialog } from './components/HistoryDialog';
import { PageStatusSummary } from './components/PageStatusSummary';
import { PagesBrowserDialog } from './components/PagesBrowserDialog';
import { TemplatesDialog } from './components/TemplatesDialog';
import { StudioTour } from './components/StudioTour';
import { LayersPanel } from './components/LayersPanel';

type Status = { tone: 'ok' | 'error' | 'info'; message: string };

type LegacyPageTarget = {
  legacyCode: string;
  titleFa: string;
  titleEn: string;
  hasFa: boolean;
  hasEn: boolean;
};

function readConfig(): StudioConfig {
  const node = document.getElementById('ea-studio-config');
  if (!node?.textContent) throw new Error('تنظیمات Page Studio یافت نشد.');
  return JSON.parse(node.textContent) as StudioConfig;
}

function AppShell() {
  const config = useMemo(readConfig, []);
  const api: ApiClient = useMemo(() => createApi(config), [config]);
  const permissions = config.permissions ?? [];
  const can = (permission: string): boolean => permissions.length > 0
    ? permissions.includes(permission)
    : config.capabilities.includes('publish');
  const canEdit = can('pages.edit') || (permissions.length === 0 && config.capabilities.includes('edit'));
  const canPublish = can('pages.publish');
  const canRoute = can('pages.route');
  const canManageUsers = can('users.manage');
  const roleActionRoot = document.getElementById('ea-studio-role-action');

  const { draft, page, selected, dirty, load, reset, select, past, future, undo, redo } = useEditor();
  const [registry, setRegistry] = useState<ComponentDefinition[]>([]);
  const [pages, setPages] = useState<PageSummary[]>([]);
  const [pagesLoaded, setPagesLoaded] = useState(false);
  const [creationSource, setCreationSource] = useState<{
    title: string; locale: 'fa' | 'en'; legacyCode: string; fullPath: string;
    hasLegacyEditor?: boolean;
  } | null>(null);
  const [legacyLanguageTarget, setLegacyLanguageTarget] = useState<LegacyPageTarget | null>(null);
  const initialNavigationHandled = useRef(false);
  const [activePage, setActivePage] = useState<string | null>(null);
  const [sectionId, setSectionId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  type Operation = 'save' | 'publish' | 'create' | 'upload' | 'open';
  const [busy, setBusy] = useState<Operation | null>(null);
  const operationRef = useRef<Operation | null>(null);
  const begin = useCallback((operation: Operation) => {
    if (operationRef.current !== null) return false;
    operationRef.current = operation;
    setBusy(operation);
    return true;
  }, []);
  const end = useCallback(() => { operationRef.current = null; setBusy(null); }, []);
  const [savePaused, setSavePaused] = useState(false);
  const failedDraft = useRef<PageDocument | null>(null);
  const [preview, setPreview] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [pagesBrowserOpen, setPagesBrowserOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [qualityChecks, setQualityChecks] = useState<QualityChecks | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [roleManagementOpen, setRoleManagementOpen] = useState(false);
  const [permissionData, setpermissionsData] = useState<{ users: RoleUser[]; roles: string[]; matrix: Record<string, string[]> }>({
    users: [], roles: [], matrix: {},
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [mediaStats, setMediaStats] = useState<MediaStats | undefined>(undefined);
  const [managedMedia, setManagedMedia] = useState<{ items: MediaItem[]; stats: MediaStats } | null>(null);
  const [mediaScanError, setMediaScanError] = useState('');
  const [mediaScanVersion, setMediaScanVersion] = useState(0);
  const canManageMedia = can('media.manage');
  useEffect(() => {
    if (!mediaOpen || !canManageMedia) return;
    let active = true;
    setManagedMedia(null); setMediaScanError('');
    api.get<{ items: MediaItem[]; stats: MediaStats }>('media_management').then(value => {
      if (active) setManagedMedia(value);
    }).catch(error => { if (active) setMediaScanError(error instanceof Error ? error.message : 'بررسی وابستگی‌ها ناموفق بود.'); });
    return () => { active = false; };
  }, [api, mediaOpen, canManageMedia, media, mediaScanVersion]);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [conflict, setConflict] = useState(false);
  const [recovery, setRecovery] = useState<DraftBackup | null>(null);
  const editable = canEdit && page?.status !== 'archived' && !recovery && !['open', 'publish', 'create'].includes(busy ?? '');
  const saveRef = useRef<(silent?: boolean) => Promise<void>>(async () => {});
  const [view, setView] = useState<'pages' | 'design' | 'components'>(() =>
    new URLSearchParams(window.location.search).get('view') === 'components' ? 'components' : 'pages'
  );
  const [leftTab, setLeftTab] = useState<'blocks' | 'layers'>('blocks');
  const [libraryGalleryOpen, setLibraryGalleryOpen] = useState(false);
  useEffect(() => { setLibraryGalleryOpen(false); }, [activePage, view]);
  const [device, setDevice] = useState<Device>('desktop');
  const [canvasFocus, setCanvasFocus] = useState(false);
  const [themes, setThemes] = useState<ThemeRecord[]>([]);
  const headerRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const definitions = useMemo(() => new Map(registry.map((item) => [item.type, item])), [registry]);
  const activeSection = useMemo(
    () => (selected ? draft?.sections.find((section) => section.components.some(component => component.id === selected)) : undefined)
      ?? draft?.sections.find((section) => section.id === sectionId) ?? null,
    [draft, sectionId, selected],
  );

  const notify = (tone: Status['tone'], message: string): void => setStatus({ tone, message });

  useEffect(() => {
    if (!statusRef.current) return;
    const controls = animate(statusRef.current, { opacity: [0.4, 1], y: [4, 0] }, { duration: 0.2 });
    return () => controls.stop();
  }, [status]);

  useEffect(() => {
    if (!headerRef.current) return;
    const context = gsap.context(() => {
      gsap.from('[data-toolbar-item]', { y: -6, opacity: 0, duration: 0.3, stagger: 0.04, ease: 'power2.out' });
    }, headerRef);
    return () => context.revert();
  }, []);

  const refreshPages = useCallback(async () => {
    const response = await api.get<{ pages: PageSummary[]; total: number }>('pages');
    setPages(response.pages);
    setPagesLoaded(true);
    return response.pages;
  }, [api]);

  useEffect(() => {
    void (async () => {
      try {
        const [registryResponse, mediaResponse, themesResponse] = await Promise.all([
          api.get<{ components: ComponentDefinition[] }>('registry'),
          api.get<{ items: MediaItem[]; stats?: MediaStats }>('media'),
          api.get<{ items: ThemeRecord[] }>('themes'),
        ]);
        setRegistry(registryResponse.components.map(localizeComponent));
        setMedia(mediaResponse.items);
        setMediaStats(mediaResponse.stats);
        setThemes(themesResponse.items);
        await refreshPages();
      } catch (error) {
        notify('error', error instanceof Error ? error.message : 'بارگذاری Page Studio ممکن نشد.');
      }
    })();
  }, [api, refreshPages]);

  const openPage = useCallback(
    async (id: string) => {
      if (!begin('open')) return;
      try {
        const previous = useEditor.getState();
        if (previous.dirty && previous.page && previous.draft) {
          if (!backupDraft(previous.page, previous.draft) && !window.confirm('ذخیره محلی در دسترس نیست. با خروج، تغییرات ذخیره‌نشده از دست می‌روند. ادامه می‌دهید؟')) return;
        }
        const response = await api.get<{ page: PageRecord }>('pages', { id });
        if (response.page.id !== id) throw new Error('پاسخ صفحه با درخواست مطابقت ندارد.');
        const latest = useEditor.getState();
        if (latest.dirty && latest.page && latest.draft && latest.draft !== previous.draft && !backupDraft(latest.page, latest.draft)) {
          notify('error', 'تغییرات تازه هنوز ذخیره نشده‌اند؛ صفحه فعلی حفظ شد.');
          return;
        }
        load(response.page);
        setActivePage(id);
        setSectionId(response.page.document?.sections[0]?.id ?? null);
        setValidation(null);
        setConflict(false);
        setSavePaused(false);
        failedDraft.current = null;
        setRecovery(readDraftBackup(response.page));
        setQualityChecks(null);
        setPreviewUrl(null);
        notify('info', `نسخهٔ ${response.page.version} از «${response.page.title}» بارگذاری شد.`);
      } catch (error) {
        notify('error', error instanceof Error ? error.message : 'بارگذاری صفحه ممکن نشد.');
      } finally { end(); }
    },
    [api, load, begin, end],
  );

  const openLegacyPage = useCallback(async (target: LegacyPageTarget, locale: 'fa' | 'en') => {
    setLegacyLanguageTarget(null);
    const title = (locale === 'fa' ? target.titleFa : target.titleEn)
      || target.titleFa || target.titleEn || 'صفحه جدید';
    try {
      const found = await api.get<{ id: string | null }>('page_lookup', {
        legacyCode: target.legacyCode, locale,
      });
      if (found.id) {
        await openPage(found.id);
        return;
      }
      const hasLegacyEditor = locale === 'fa' ? target.hasFa : target.hasEn;
      setCreationSource({ title, locale, legacyCode: target.legacyCode, fullPath: '', hasLegacyEditor });
      setCreateOpen(true);
      notify('info', hasLegacyEditor
        ? 'این صفحه هنوز نسخه Studio ندارد. می‌توانید آن را بسازید یا با CMS قدیمی ویرایش کنید.'
        : 'این زبان هنوز نسخه CMS قدیمی ندارد. می‌توانید نسخه جدید Studio را بسازید.');
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'یافتن صفحه در Studio ممکن نشد.');
    }
  }, [api, openPage]);

  useEffect(() => {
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
      const target: LegacyPageTarget = {
        legacyCode,
        titleFa: (params.get('title_fa') ?? params.get('title') ?? '').slice(0, 200),
        titleEn: (params.get('title_en') ?? '').slice(0, 200),
        hasFa: params.get('has_fa') !== '0',
        hasEn: params.get('has_en') === '1',
      };
      const locale = params.get('locale');
      if (locale === 'fa' || locale === 'en') {
        // Backward compatibility for older direct links specifying a locale.
        void openLegacyPage(target, locale);
      } else {
        setLegacyLanguageTarget(target);
      }
      return;
    }
    if (pages.length > 0) void openPage(pages[0].id);
  }, [openLegacyPage, openPage, pages, pagesLoaded]);

  const handleSave = useCallback(async (silent = false) => {
    const { page: target, draft: snapshot, dirty: changed } = useEditor.getState();
    if (!target || !snapshot || !changed || !canEdit || target.status === 'archived' || conflict || recovery) return;
    if (silent && (savePaused || failedDraft.current === snapshot)) return;
    if (!begin('save')) return;
    setSavePaused(false);
    try {
      const result = await validate(config, snapshot);
      if (useEditor.getState().page?.id !== target.id) return;
      setValidation(result);
      if (!result.valid) throw new Error('سند اعتبارسنجی نشد. پیش از ذخیره، فیلدهای مشخص‌شده را اصلاح کنید.');
      const response = await api.send<{ page: PageRecord }>('pages', 'PUT', {
        document: snapshot, expectedVersion: target.version,
      }, target.id);
      const current = useEditor.getState();
      const update = savedDraftState(current, target, snapshot, response.page);
      if (!update) return;
      useEditor.setState(update);
      if (update.dirty && current.draft) backupDraft(response.page, current.draft);
      else clearDraftBackup(target.id);
      failedDraft.current = null;
      setConflict(false);
      setQualityChecks(null);
      notify('ok', update.dirty
        ? `نسخهٔ ${response.page.version} ذخیره شد؛ تغییرات جدیدتر هنوز ذخیره نشده‌اند.`
        : silent ? `نسخهٔ ${response.page.version} به‌صورت خودکار ذخیره شد.`
        : `نسخهٔ ${response.page.version} ذخیره شد. صفحهٔ عمومی تا زمان انتشار تغییری نمی‌کند.`);
      // A failure refreshing the page list is not a failed save.
      void refreshPages().catch(() => {});
    } catch (error) {
      failedDraft.current = snapshot;
      setSavePaused(true);
      if (error instanceof ApiError && error.status === 409) {
        setConflict(true);
        notify('error', 'این صفحه در تب یا نشست دیگری تغییر کرده است. تغییرات محلی حفظ شده‌اند؛ آخرین نسخه را بارگذاری کنید.');
      } else {
        if (error instanceof ApiError) setValidation({ valid: false, errors: error.errors });
        notify('error', error instanceof Error ? error.message : 'ذخیره انجام نشد. برای تلاش مجدد روی ذخیره کلیک کنید.');
      }
    } finally { end(); }
  }, [api, config, canEdit, conflict, recovery, savePaused, begin, end, refreshPages]);

  const requireCleanPage = useCallback((target: PageRecord | null) => {
    const current = useEditor.getState();
    if (!target || current.page?.id !== target.id || current.page.version !== target.version || current.dirty || recovery || conflict) {
      notify('error', 'ابتدا تغییرات پیش‌نویس یا بازیابی محلی را تعیین تکلیف کنید و دوباره تلاش کنید.');
      return false;
    }
    return true;
  }, [conflict, recovery]);

  const loadChecks = useCallback(async (id: string) => {
    try {
      const version = useEditor.getState().page?.version;
      const response = await api.get<{ checks: QualityChecks }>('quality', { id });
      const current = useEditor.getState().page;
      if (current?.id === id && current.version === version) setQualityChecks(response.checks);
    } catch {
      if (useEditor.getState().page?.id === id) setQualityChecks(null);
    }
  }, [api]);

  const openPublishing = useCallback(() => {
    setPreviewUrl(null);
    setPublishOpen(true);
    setQualityChecks(null);
  }, []);

  useEffect(() => {
    if (!publishOpen || !page || dirty || busy !== null) return;
    setQualityChecks(null);
    void loadChecks(page.id);
  }, [publishOpen, page?.id, page?.version, dirty, busy, loadChecks]);

  const applyPage = useCallback(async (updated: PageRecord, message: string) => {
    const current = useEditor.getState();
    if (current.page?.id !== updated.id) return;
    // Publication/route metadata must never discard an unexpected local edit.
    if (current.dirty) {
      useEditor.setState({ page: updated });
      if (current.draft) backupDraft(updated, current.draft);
    } else {
      useEditor.setState({ page: updated, draft: updated.document ? structuredClone(updated.document) : current.draft, dirty: false, lastMergeKey: null, lastMergeAt: 0 });
    }
    setQualityChecks(null);
    notify('ok', message);
    void refreshPages().catch(() => {});
  }, [refreshPages]);

  const handlePublish = useCallback(async () => {
    if (!page || !canPublish || !qualityChecks?.ok || !page?.fullPath || !requireCleanPage(page)) return;
    if (!begin('publish')) return;
    try {
      const response = await api.send<{ page: PageRecord; checks?: QualityChecks }>('publish', 'POST', {
        expectedVersion: page.version,
      }, page.id);
      await applyPage(response.page, `نسخهٔ ${response.page.version} منتشر شد.`);
      setPublishOpen(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(true);
      if (error instanceof ApiError && error.status === 422) {
        await loadChecks(page.id);
        notify('error', error.message);
      } else {
        notify('error', error instanceof Error ? error.message : 'انتشار انجام نشد.');
      }
    } finally {
      end();
    }
  }, [api, applyPage, loadChecks, page, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks]);

  const handleUnpublish = useCallback(async () => {
    if (!page || !can('pages.unpublish') || !requireCleanPage(page)) return;
    if (!begin('publish')) return;
    try {
      const response = await api.send<{ page: PageRecord }>('unpublish', 'POST', {
        expectedVersion: page.version,
      }, page.id);
      await applyPage(response.page, 'انتشار صفحه لغو شد. بازدیدکنندگان دیگر این نسخه را نمی‌بینند.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(true);
      notify('error', error instanceof Error ? error.message : 'لغو انتشار انجام نشد.');
    } finally {
      end();
    }
  }, [api, applyPage, page, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks]);

  // EA_UIUX_STAGE19_SAFE_ARCHIVE_V1
  const handleRestoreArchived = useCallback(async () => {
    if (!page || page.status !== 'archived' || !can('pages.archive') || !requireCleanPage(page)) return;
    if (!begin('publish')) return;
    try {
      const response = await api.send<{ page: PageRecord }>('archive_restore', 'POST', {
        expectedVersion: page.version,
      }, page.id);
      load(response.page);
      setActivePage(response.page.id);
      setSectionId(response.page.document?.sections[0]?.id ?? null);
      void refreshPages().catch(() => {});
      notify('ok', 'صفحه از بایگانی خارج شد و به پیش‌نویس برگشت. انتشار عمومی انجام نشده است.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(true);
      notify('error', error instanceof Error ? error.message : 'بازیابی صفحه از بایگانی انجام نشد.');
    } finally {
      end();
    }
  }, [api, load, page, refreshPages, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks]);

  const handleArchive = useCallback(async () => {
    if (!page || page.status === 'archived' || !can('pages.archive') || !requireCleanPage(page)) return;
    if (dirty) {
      notify('error', 'ابتدا تغییرات ذخیره‌نشده صفحه را ذخیره کنید.');
      return;
    }
    const confirmed = window.prompt(`برای انتقال «${page.title}» به بایگانی، عنوان صفحه را دقیقاً وارد کنید:`);
    if (confirmed === null) return;
    if (confirmed.trim() !== page.title.trim()) {
      notify('error', 'عنوان واردشده با عنوان صفحه برابر نیست؛ هیچ تغییری انجام نشد.');
      return;
    }
    if (!begin('publish')) return;
    try {
      const response = await api.send<{ page: PageRecord }>('archive', 'POST', {
        expectedVersion: page.version,
      }, page.id);
      await applyPage(response.page, 'صفحه آرشیو شد.');
      setPublishOpen(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(true);
      notify('error', error instanceof Error ? error.message : 'آرشیو کردن انجام نشد.');
    } finally {
      end();
    }
  }, [api, applyPage, dirty, page, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks]);

  const handleRoute = useCallback(async (slug: string) => {
    if (!page || !canRoute || !requireCleanPage(page)) return;
    if (!begin('publish')) return;
    try {
      const response = await api.send<{ page: PageRecord }>('route', 'PUT', {
        slug, expectedVersion: page.version,
      }, page.id);
      await applyPage(response.page, 'مسیر ذخیره شد.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(true);
      notify('error', error instanceof Error ? error.message : 'ذخیرهٔ مسیر ممکن نشد.');
    } finally {
      end();
    }
  }, [api, applyPage, page, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks]);

  const handlePublicPath = useCallback(async (fullPath: string | null) => {
    if (!page || !canRoute || !requireCleanPage(page)) return;

    if (dirty) {
      notify('error', 'ابتدا تغییرات محتوای صفحه را ذخیره کنید.');
      return;
    }

    if (!begin('publish')) return;
    try {
      const response = await api.send<{ page: PageRecord }>(
        'public_path',
        'PUT',
        {
          fullPath,
          expectedVersion: page.version,
        },
        page.id,
      );

      await applyPage(response.page, 'آدرس عمومی صفحه ذخیره شد.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(true);
      const message = error instanceof ApiError
        ? error.errors.fullPath ?? error.message
        : error instanceof Error
          ? error.message
          : 'ذخیره آدرس عمومی ممکن نشد.';

      notify('error', message);
    } finally {
      end();
    }
  }, [api, applyPage, dirty, page, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks]);

  const handlePreviewLink = useCallback(async () => {
    if (!page || !requireCleanPage(page)) return;
    if (!begin('publish')) return;
    try {
      const response = await api.send<{ url: string; expiresAt: string }>('preview-token', 'POST', {}, page.id);
      const absolute = new URL(response.url, window.location.href).toString();
      setPreviewUrl(absolute);
      await navigator.clipboard?.writeText(absolute);
      notify('ok', `لینک پیش‌نمایش کپی شد. اعتبار آن تا ${response.expiresAt} است.`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setConflict(true);
      notify('error', error instanceof Error ? error.message : 'ساخت لینک پیش‌نمایش ممکن نشد.');
    } finally {
      end();
    }
  }, [api, page, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks]);

  const openPermissions = useCallback(async () => {
    try {
      const response = await api.get<{ users: RoleUser[]; roles: string[]; matrix: Record<string, string[]> }>('permissions');
      setpermissionsData(response);
      setRoleManagementOpen(true);
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'بارگذاری دسترسی‌ها ممکن نشد.');
    }
  }, [api]);

  const handleAssignRole = useCallback(async (userId: string, role: string) => {
    if (!begin('save')) return;
    try {
      const response = await api.send<{ users: RoleUser[] }>('role', 'POST', { userId, role });
      setpermissionsData((current) => ({ ...current, users: response.users }));
      notify('ok', 'نقش به‌روزرسانی شد.');
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'به‌روزرسانی نقش ممکن نشد.');
    } finally {
      end();
    }
  }, [api, begin, end]);

  const handleRestore = useCallback(
    async (revisionId: string) => {
      if (!page || !can('pages.restore') || !requireCleanPage(page)) return;
      if (!window.confirm('نسخه انتخاب‌شده به‌عنوان پیش‌نویس جدید بازیابی شود؟')) return;
      if (!begin('publish')) return;
      try {
        const response = await api.send<{ page: PageRecord }>('restore', 'POST', {
          revisionId,
          expectedVersion: page.version,
        }, page.id);
        if (useEditor.getState().dirty) {
          await applyPage(response.page, 'نسخه بازیابی شد؛ ویرایش محلی شما همچنان ذخیره نشده است.');
          setHistoryOpen(false);
          return;
        }
        load(response.page);
        setActivePage(response.page.id);
        setSectionId(response.page.document?.sections[0]?.id ?? null);
        clearDraftBackup(response.page.id);
        setSavePaused(false); failedDraft.current = null; setValidation(null);
        void refreshPages().catch(() => {});
        setConflict(false);
        setHistoryOpen(false);
        notify('ok', `نسخهٔ انتخاب‌شده به‌عنوان نسخهٔ جدید بازیابی شد (نسخهٔ صفحه ${response.page.version}).`);
      } catch (error) {
          if (error instanceof ApiError && error.status === 409) setConflict(true);
        notify('error', error instanceof Error ? error.message : 'بازیابی نسخه انجام نشد.');
      } finally {
        end();
      }
    },
    [api, load, page, begin, end, requireCleanPage, can, applyPage, refreshPages],
  );

  const handleRollback = useCallback(
    async (revisionId: string) => {
      if (!page || !can('pages.restore') || !requireCleanPage(page)) return;
      if (!begin('publish')) return;
      try {
        const response = await api.send<{ page: PageRecord }>('rollback', 'POST', {
          revisionId,
          expectedVersion: page.version,
        }, page.id);
        await applyPage(response.page, `بازگردانی شد: نسخهٔ ${revisionId.slice(0, 8)} اکنون منتشر است.`);
        setHistoryOpen(false);
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) setConflict(true);
        notify('error', error instanceof Error ? error.message : 'بازگردانی انجام نشد.');
      } finally {
        end();
      }
    },
    [api, applyPage, page, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks],
  );

  const handleCreate = useCallback(
    async (input: { title: string; locale: 'fa' | 'en'; fullPath: string }) => {
      if (!can('pages.create') || useEditor.getState().dirty || recovery || conflict) { notify('error', 'ابتدا پیش‌نویس فعلی را تعیین تکلیف کنید.'); return; }
      if (!begin('create')) return;
      try {
        const response = await api.send<{ page: PageRecord }>('pages', 'POST', {
          title: input.title,
          locale: input.locale,
          fullPath: input.fullPath || null,
        });
        setCreateOpen(false);
        void refreshPages().catch(() => {});
        if (useEditor.getState().dirty) {
          notify('ok', 'پیش‌نویس جدید ساخته شد؛ برای حفظ ویرایش فعلی آن را از فهرست صفحات باز کنید.');
          return;
        }
        load(response.page);
        setActivePage(response.page.id);
        setSectionId(response.page.document?.sections[0]?.id ?? null);
        setRecovery(null); setConflict(false); setValidation(null); setSavePaused(false); failedDraft.current = null;
        notify('ok', 'پیش‌نویس ساخته شد.');
      } catch (error) {
        const message = error instanceof ApiError && Object.keys(error.errors).length > 0
          ? Object.entries(error.errors)
              .map(([field, detail]) => `${field}: ${detail}`)
              .join(' | ')
          : error instanceof Error
            ? error.message
            : 'ساخت صفحه ممکن نشد.';

        notify('error', message);
      } finally {
        end();
      }
    },
    [api, load, refreshPages, begin, end, requireCleanPage, conflict, recovery, canPublish, canRoute, can, qualityChecks],
  );

  const handleMediaMeta = useCallback(async (id: string, alt: string, focalX: number, focalY: number) => {
    if (!begin('upload')) throw new Error('عملیات دیگری در حال انجام است؛ دوباره تلاش کنید.');
    try {
      await api.send('media', 'PUT', { alt, focalX, focalY }, id);
      const response = await api.get<{ items: MediaItem[]; stats?: MediaStats }>('media');
      setMedia(response.items);
      setMediaStats(response.stats);
      notify('ok', 'اطلاعات تصویر ذخیره شد.');
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'ذخیرهٔ اطلاعات تصویر ممکن نشد.');
      throw error;
    } finally {
      end();
    }
  }, [api, begin, end]);

  const handleUpload = useCallback(
    async (file: File, alt: string) => {
      if (!begin('upload')) throw new Error('عملیات دیگری در حال انجام است؛ دوباره تلاش کنید.');
      try {
        await api.upload(file, alt);
        const response = await api.get<{ items: MediaItem[]; stats?: MediaStats }>('media');
        setMedia(response.items);
        setMediaStats(response.stats);
        // EA_MEDIA_PHASE5_FRONTEND_V1_20261206: do not claim a video upload is an image upload.
        notify('ok', file.type.startsWith('video/')
          ? 'ویدئو به کتابخانه اضافه شد؛ آن را در فیلد ویدئو انتخاب کنید.'
          : 'تصویر به کتابخانه اضافه شد؛ آن را در فیلد تصویر انتخاب کنید.');
      } catch (error) {
        notify('error', error instanceof Error ? error.message : 'بارگذاری انجام نشد.');
        // Propagate to MediaLibraryWorkspace so failed uploads never look successful.
        throw error;
      } finally {
        end();
      }
    },
    [api, begin, end],
  );

  const handleMediaDelete = async (ids: string[]): Promise<MediaDeleteResult> => {
    if (!canManageMedia || useEditor.getState().dirty || recovery || conflict || !managedMedia) throw new Error('ابتدا پیش‌نویس و بررسی وابستگی‌ها را تعیین تکلیف کنید.');
    if (!begin('upload')) throw new Error('عملیات دیگری در حال انجام است.');
    try {
      const result = await api.send<MediaDeleteResult>('media_delete', 'POST', { ids, confirm: true });
      const removed = new Set(result.deletedIds);
      setMedia(current => current.filter(item => !removed.has(item.id)));
      setManagedMedia(null);
      setMediaScanVersion(v => v + 1);
      // A failure refreshing the picker must not turn a committed deletion into a false failure.
      try {
        const response = await api.get<{ items: MediaItem[]; stats?: MediaStats }>('media');
        setMedia(response.items); setMediaStats(response.stats);
      } catch { notify('error', 'حذف ثبت شد؛ به‌روزرسانی فهرست ناموفق بود. صفحه را تازه‌سازی کنید.'); }
      return result;
    } catch (error) {
      setManagedMedia(null); setMediaScanVersion(v => v + 1);
      throw error;
    } finally { end(); }
  };

  saveRef.current = handleSave;

  useEffect(() => {
    if (!dirty || !page || !draft || !canEdit || page.status === 'archived' || busy !== null || conflict || recovery || publishOpen || historyOpen || createOpen || templatesOpen || pagesBrowserOpen || savePaused || failedDraft.current === draft) return;
    const timer = window.setTimeout(() => void saveRef.current(true), 3000);
    return () => window.clearTimeout(timer);
  }, [busy, canEdit, conflict, draft, dirty, page, recovery, publishOpen, historyOpen, createOpen, templatesOpen, pagesBrowserOpen, savePaused]);

  useEffect(() => {
    if (!dirty || !page || !draft) return;
    backupDraft(page, draft);
  }, [dirty, draft, page]);

  useEffect(() => {
    if (!dirty && busy !== 'save' && !recovery) return;
    const warn = (event: BeforeUnloadEvent): void => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, busy, recovery]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest('input, textarea, select, [contenteditable="true"]') != null;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        if (canEdit && !busy) void handleSave();
        return;
      }
      if (typing || !editable || operationRef.current !== null || publishOpen || historyOpen || templatesOpen || createOpen || pagesBrowserOpen) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) redo(); else undo();
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [busy, canEdit, editable, handleSave, redo, undo, publishOpen, historyOpen, templatesOpen, createOpen, pagesBrowserOpen]);

  const errorCount = validation ? Object.keys(validation.errors).length : 0;

  return (
    <div dir="rtl" data-ea-studio-shell="polish-v1" className="rounded-2xl bg-slate-50 p-3 text-right text-slate-900">
      {canManageUsers && roleActionRoot && createPortal(
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => void openPermissions()}
        >
          مدیریت کاربران و نقش‌ها
        </button>,
        roleActionRoot
      )}
      <nav data-ea-studio-nav="v1" aria-label="بخش‌های Page Studio" className="mb-3 flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
        {([['pages', 'صفحه‌ها'], ['design', 'سیستم طراحی'], ['components', 'استودیوی کامپوننت']] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className={`rounded-lg px-3 py-2 text-xs font-semibold ${view === id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className={view === 'pages' ? '' : 'hidden'}>
      <div ref={headerRef} data-ea-toolbar="v2" className="mb-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <div data-toolbar-item className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="min-w-0 w-full flex-1 sm:min-w-[16rem]">
            <label className="mb-1.5 block text-xs font-bold text-slate-700" htmlFor="page-select">صفحه در حال ویرایش</label>
            <button
              type="button"
              id="page-select"
              data-ea-page-selector="browser-v1"
              aria-label="جست‌وجو و انتخاب صفحه در حال ویرایش"
              aria-haspopup="dialog"
              aria-expanded={pagesBrowserOpen}
              disabled={busy !== null}
              onClick={() => setPagesBrowserOpen(true)}
              className="flex w-full min-w-0 items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-right text-sm text-slate-800 transition-colors hover:border-indigo-400 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <span className="min-w-0 truncate font-medium">{draft?.title ?? page?.title ?? 'برای انتخاب صفحه کلیک کنید'}</span>
              <span className="shrink-0 text-xs font-semibold text-indigo-700">جست‌وجو و انتخاب</span>
            </button>
          </div>
          <PageStatusSummary
            page={page}
            dirty={dirty}
            saving={busy === 'save'}
            conflict={conflict}
            paused={savePaused && dirty}
            recovering={Boolean(recovery)}
          />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(9rem,0.75fr)_minmax(20rem,1.5fr)_minmax(18rem,1.25fr)]">
          <section data-toolbar-item role="group" aria-label="ویرایش" className="min-w-0 border border-slate-200 rounded-xl bg-slate-50/60 p-3">
            <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h3 className="text-xs font-bold text-slate-800">ویرایش</h3>
              <span className="text-[11px] text-slate-500">واگرد و تکرار</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" aria-label="واگرد" title="واگرد (Ctrl/Cmd+Z)" disabled={!editable || busy !== null || past.length === 0} onClick={undo} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400 disabled:opacity-40">↶</button>
              <button type="button" aria-label="ازنو" title="ازنو (Ctrl/Cmd+Shift+Z)" disabled={!editable || busy !== null || future.length === 0} onClick={redo} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400 disabled:opacity-40">↷</button>
            </div>
          </section>
          <section data-toolbar-item role="group" aria-label="مدیریت صفحه" className="min-w-0 border border-slate-200 rounded-xl bg-slate-50/60 p-3">
            <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h3 className="text-xs font-bold text-slate-800">مدیریت صفحه</h3>
              <span className="text-[11px] text-slate-500">ساخت، محتوا و نسخه‌ها</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button title="نمایش قالب‌های آماده برای ساخت یا طراحی صفحه" type="button" disabled={busy !== null || dirty || Boolean(recovery) || conflict || !can('pages.create')} onClick={() => setTemplatesOpen(true)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400">قالب‌ها</button>
              <button title="ایجاد یک صفحه جدید در Page Studio" type="button" disabled={busy !== null || dirty || Boolean(recovery) || conflict || !can('pages.create')} onClick={() => { setCreationSource(null); setCreateOpen(true); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400">صفحه جدید</button>
              <button title="بازکردن کتابخانه تصاویر و رسانه‌ها" type="button" onClick={() => setMediaOpen(true)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400">تصاویر</button>
              <button title="مشاهده نسخه‌های قبلی صفحه" type="button" disabled={!page || busy !== null} onClick={() => setHistoryOpen(true)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400 disabled:opacity-40">نسخه‌ها</button>
            </div>
          </section>
          <section data-toolbar-item role="group" aria-label="بررسی و انتشار" className="min-w-0 border border-slate-200 rounded-xl bg-slate-50/60 p-3">
            <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h3 className="text-xs font-bold text-slate-800">بررسی و انتشار</h3>
              <span className="text-[11px] text-slate-500">پیش‌نویس و انتشار</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button title="بررسی ظاهر صفحه بدون انتشار در سایت عمومی" type="button" disabled={!draft} onClick={() => setPreview(true)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400 disabled:opacity-40">پیش‌نمایش</button>
              <button title="ذخیره پیش‌نویس؛ صفحه عمومی تا زمان انتشار تغییر نمی‌کند" type="button" disabled={!editable || !draft || !dirty || busy !== null || conflict} onClick={() => void handleSave()} className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">
                          {busy === 'save' ? 'در حال ذخیره…' : dirty ? (savePaused ? 'تلاش مجدد برای ذخیره' : 'ذخیرهٔ تغییرات') : 'ذخیره شد'}
                        </button>
              <button title="بازکردن تنظیمات انتشار صفحه در سایت عمومی" type="button" disabled={!page || busy !== null} onClick={openPublishing} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">انتشار…</button>
            </div>
          </section>
        </div>
      </div>
      {page?.status === 'archived' && (
        <div data-ea-archive-notice="v1" role="status" className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <span><strong>این صفحه در بایگانی است.</strong> در سایت عمومی نمایش داده نمی‌شود. نسخه‌ها و تاریخچه آن حفظ شده‌اند.</span>
          <button
            type="button"
            disabled={busy !== null || !can('pages.archive')}
            onClick={() => void handleRestoreArchived()}
            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
          >بازیابی به پیش‌نویس</button>
        </div>
      )}

      {conflict && (
        <div role="alert" className="mb-2 flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          <span className="font-semibold">تضاد:</span>این صفحه جای دیگری ذخیره شده است. پیش از ادامه، آخرین نسخه را بارگذاری کنید.<button type="button" className="rounded bg-red-700 px-2 py-1 font-semibold text-white" disabled={busy !== null} onClick={() => activePage && void openPage(activePage)}>بارگذاری آخرین نسخه</button>
        </div>
      )}
      {recovery && (
        <div role="alert" className="mb-2 flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <span className="font-semibold">پیش‌نویس محلی:</span> یک نسخهٔ ذخیره‌نشده از {new Date(recovery.at).toLocaleString('fa-IR')} پیدا شد.
          {recovery.baseVersion !== page?.version && <span>نسخه سرور ممکن است جدیدتر باشد؛ بازیابی جایگزین پیش‌نویس فعلی می‌شود.</span>}
          <button type="button" disabled={busy !== null || !canEdit || page?.status === 'archived'} className="rounded bg-amber-700 px-2 py-1 font-semibold text-white" onClick={() => {
            if (!page || recovery.pageId !== page.id || operationRef.current !== null) return;
            if (recovery.baseVersion !== page.version && !window.confirm('نسخه محلی ممکن است قدیمی‌تر باشد. آن را به‌عنوان پیش‌نویس ویرایشی بازیابی می‌کنید؟')) return;
            useEditor.setState({ draft: recovery.document, dirty: true, selected: null, activeSection: recovery.document.sections[0]?.id ?? null, past: draft ? [draft] : [], future: [], lastMergeKey: null, lastMergeAt: 0 });
            setSectionId(recovery.document.sections[0]?.id ?? null);
            failedDraft.current = recovery.document;
            setSavePaused(true);
            setRecovery(null);
            notify('info', 'نسخه محلی بازیابی شد. قبل از ذخیره دستی، آن را بررسی کنید.');
          }}>بازیابی</button>
          <button type="button" disabled={busy !== null} className="rounded border border-amber-300 px-2 py-1 font-semibold" onClick={() => { if (page && recovery.pageId === page.id && window.confirm('نسخه محلی ذخیره‌نشده حذف شود؟')) { clearDraftBackup(page.id); setRecovery(null); } }}>دور انداختن</button>
        </div>
      )}
      <div ref={statusRef} data-testid="studio-status" data-ea-status-feedback="v2" className="mb-2 min-h-6">
        {busy === 'save' ? (
          <div role="status" aria-live="polite" className="inline-flex max-w-full items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
            <span aria-hidden="true" className="inline-block h-3 w-3 animate-pulse rounded-full bg-indigo-500" />
            <span>در حال ذخیره پیش‌نویس… این کار صفحه منتشرشده را تغییر نمی‌دهد.</span>
          </div>
        ) : busy === 'publish' ? (
          <div role="status" aria-live="polite" className="inline-flex max-w-full items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
            <span aria-hidden="true" className="inline-block h-3 w-3 animate-pulse rounded-full bg-indigo-500" />
            <span>در حال پردازش درخواست مربوط به انتشار یا مدیریت صفحه…</span>
          </div>
        ) : status && (
          <div
            role={status.tone === 'error' ? 'alert' : 'status'}
            aria-live={status.tone === 'error' ? 'assertive' : 'polite'}
            className={`inline-flex max-w-full items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
              status.tone === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : status.tone === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span className="mt-0.5 shrink-0 font-bold" aria-hidden="true">
              {status.tone === 'error' ? '!' : status.tone === 'ok' ? '✓' : 'ℹ'}
            </span>
            <div className="min-w-0">
              <span className="font-semibold">
                {status.tone === 'error' ? 'عملیات انجام نشد' : status.tone === 'ok' ? 'عملیات موفق' : 'اطلاع'}:
              </span>{' '}{status.message}
            </div>
            <button
              type="button"
              aria-label="بستن پیام وضعیت"
              title="بستن پیام"
              onClick={() => setStatus(null)}
              className="mr-1 shrink-0 rounded-md px-1.5 text-base leading-5 opacity-80 hover:bg-black/5 hover:opacity-100"
            >×</button>
          </div>
        )}
        {errorCount > 0 && (
          <p className="mt-1 text-xs font-semibold text-red-700" role="status">
            {errorCount} خطای اعتبارسنجی؛ فیلدهای مشخص‌شده را بررسی کنید.
          </p>
        )}
      </div>

      {!draft && (
        <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-base font-semibold">صفحه‌ای انتخاب نشده است</h2>
          <p className="mt-1 text-sm text-slate-500">یک صفحهٔ موجود را از بالا انتخاب کنید یا برای شروع، پیش‌نویس بسازید.</p>
          <button type="button" disabled={busy !== null || dirty || Boolean(recovery) || conflict || !can('pages.create')} onClick={() => { setCreationSource(null); setCreateOpen(true); }} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">ساخت صفحه</button>
        </div>
      )}

      {draft && (
        <div data-ea-workspace-shell="v1">
          <div data-ea-workspace-toolbar="v1">
            <div className="min-w-0">
              <h2 className="ea-workspace-title">فضای ویرایش صفحه</h2>
              <p className="ea-workspace-meta">{draft.sections.length.toLocaleString('fa-IR')} بخش · {draft.sections.reduce((sum, section) => sum + section.components.length, 0).toLocaleString('fa-IR')} بلوک</p>
            </div>
            <div className="ea-workspace-actions">
              <div role="group" aria-label="دستگاه بوم و پیش‌نمایش" className="ea-workspace-devices">
                {(['desktop', 'tablet', 'mobile'] as const).map(item => (
                  <button key={item} type="button" aria-pressed={device === item} onClick={() => setDevice(item)} title={`بررسی نمایش در ${deviceLabel(item)}`}>{deviceLabel(item)}</button>
                ))}
              </div>
              <button type="button" className="ea-workspace-focus" aria-pressed={canvasFocus} onClick={() => { setCanvasFocus(value => !value); setLibraryGalleryOpen(false); }}>
                {canvasFocus ? 'نمایش پنل‌ها' : 'تمرکز روی بوم'}
              </button>
            </div>
          </div>
          <div data-ea-workspace-grid="v1" data-focus={canvasFocus ? 'true' : 'false'}>
          <div data-ea-workspace-pane="library" className="flex flex-col rounded-xl border border-slate-200 bg-white p-3">
            <div role="tablist" aria-label="کتابخانه و لایه‌ها" className="mb-2 flex gap-1 rounded-lg bg-slate-100 p-1">
              {([['blocks', 'بلوک‌ها'], ['layers', 'لایه‌ها']] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={leftTab === id}
                  onClick={() => { setLeftTab(id); setLibraryGalleryOpen(false); }}
                  className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold ${leftTab === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div data-ea-library-content="v1" className="min-h-0 flex-1">
              {leftTab === 'blocks' ? (
                <Library components={registry} canEdit={editable && draft.sections.length > 0} galleryOpen={libraryGalleryOpen} onGalleryOpenChange={setLibraryGalleryOpen} onAdd={(definition) => {
                  const editor = useEditor.getState();
                  if (!editable || !editor.draft?.sections.length) return;
                  const target = activeSection?.id ?? sectionId;
                  if (target && !editor.draft.sections.some(section => section.id === target)) { notify('error', 'بخش مقصد دیگر وجود ندارد؛ یک بخش را انتخاب کنید.'); return; }
                  editor.addComponent(definition, target ?? undefined);
                }} />
              ) : (
                <LayersPanel
                  document={draft}
                  definitions={definitions}
                  selected={selected}
                  activeSection={activeSection?.id ?? null}
                  canEdit={editable}
                  onSelectComponent={(id, idSection) => { select(id); setSectionId(idSection); }}
                  onSelectSection={(id) => { setSectionId(id); select(null); }}
                />
              )}
            </div>
          </div>
          <div data-ea-workspace-pane="canvas">
            <Canvas
              document={draft}
              definitions={definitions}
              canEdit={editable}
              device={device}
              activeSectionId={activeSection?.id ?? null}
              onInspectComponent={(id, owner) => { setSectionId(owner); select(id); }}
              media={media}
              onUpload={handleUpload}
              busy={busy !== null}
              onAddComponent={(id) => { if (!editable) return; setCanvasFocus(false); setSectionId(id); select(null); setLeftTab('blocks'); setLibraryGalleryOpen(true); }}
              onInspectSection={(section) => { setCanvasFocus(false); setSectionId(section.id); select(null); }}
            />
          </div>
          <div data-ea-workspace-pane="inspector" className="ea-inspector-pane rounded-xl border border-slate-200 bg-white">
            <Inspector
              api={api}
              document={draft}
              definitions={definitions}
              section={activeSection}
              canEdit={editable}
              media={media}
              onUpload={handleUpload}
              onDeleteSection={(id) => { useEditor.getState().removeSection(id); setSectionId(null); }}
            />
          </div>
          </div>
        </div>
      )}

      {mediaOpen && (
        <MediaDialog open={mediaOpen} onOpenChange={open => { if (busy === null) { setMediaOpen(open); if (!open) setManagedMedia(null); } }}
          items={managedMedia?.items ?? media} stats={managedMedia?.stats ?? mediaStats}
          onUpload={handleUpload} onMeta={canManageMedia ? handleMediaMeta : undefined} busy={busy !== null}
          onDelete={canManageMedia && managedMedia && !dirty && !recovery && !conflict ? handleMediaDelete : undefined}
          scanNotice={!canManageMedia ? 'مجوز مدیریت و حذف رسانه ندارید.' : mediaScanError || (!managedMedia ? 'در حال بررسی وابستگی‌های رسانه‌ها…' : dirty || recovery || conflict ? 'برای حذف، ابتدا تغییرات ذخیره‌نشده را تعیین تکلیف کنید.' : '')}
          onRefresh={canManageMedia ? () => { setManagedMedia(null); setMediaScanVersion(v => v + 1); } : undefined} />
      )}
      <Modal
        open={legacyLanguageTarget !== null}
        onOpenChange={(open) => { if (!open) setLegacyLanguageTarget(null); }}
        title="انتخاب زبان صفحه"
        description="ابتدا زبان موردنظر را انتخاب کنید؛ اگر صفحه قبلاً در Studio ساخته شده باشد، همان صفحه باز می‌شود."
      >
        {legacyLanguageTarget && (
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button"
              className="rounded-xl border border-slate-200 p-4 text-right hover:border-indigo-500 hover:bg-indigo-50"
              onClick={() => void openLegacyPage(legacyLanguageTarget, 'fa')}>
              <span className="block text-sm font-semibold">فارسی</span>
              <span className="mt-1 block text-xs text-slate-600">{legacyLanguageTarget.titleFa || 'نسخه فارسی'}</span>
              {!legacyLanguageTarget.hasFa && <span className="mt-2 block text-xs text-amber-700">در CMS قدیمی موجود نیست</span>}
            </button>
            <button type="button"
              className="rounded-xl border border-slate-200 p-4 text-right hover:border-indigo-500 hover:bg-indigo-50"
              onClick={() => void openLegacyPage(legacyLanguageTarget, 'en')}>
              <span className="block text-sm font-semibold">انگلیسی</span>
              <span className="mt-1 block text-xs text-slate-600">{legacyLanguageTarget.titleEn || 'نسخه انگلیسی'}</span>
              {!legacyLanguageTarget.hasEn && <span className="mt-2 block text-xs text-amber-700">در CMS قدیمی موجود نیست؛ ایجاد نسخه Studio ممکن است</span>}
            </button>
          </div>
        )}
      </Modal>
      <CreatePageDialog
        initial={creationSource}
        legacyEditorUrl={creationSource?.legacyCode && creationSource.hasLegacyEditor !== false
          ? `category_manage.php?t=4&do=edit&id=${encodeURIComponent(creationSource.legacyCode)}`
          : undefined}
        open={createOpen} onOpenChange={setCreateOpen} busy={busy === 'create'} onCreate={handleCreate} />
      {page && (
        <PublishingDialog
          open={publishOpen}
          onOpenChange={setPublishOpen}
          busy={busy !== null}
          dirty={dirty || Boolean(recovery) || conflict}
          canUnpublish={can('pages.unpublish')}
          title={draft?.title ?? page.title}
          status={page.status}
          slug={page.slug}
          fullPath={page.fullPath}
          locale={page.locale}
          checks={qualityChecks}
          document={draft}
          canPublish={canPublish}
          canArchive={can('pages.archive')}
          canRoute={canRoute}
          previewUrl={previewUrl}
          onPublish={handlePublish}
          onUnpublish={handleUnpublish}
          onArchive={handleArchive}
          onRoute={handleRoute}
          onPublicPath={handlePublicPath}
          onPreviewLink={handlePreviewLink}
        />
      )}
      <RoleManagementPanel
        open={roleManagementOpen && canManageUsers}
        onClose={() => setRoleManagementOpen(false)}
        users={permissionData.users}
        roles={permissionData.roles}
        matrix={permissionData.matrix}
        currentUserId={config.actor.id}
        busy={busy !== null}
        onAssign={handleAssignRole}
      />
      <PagesBrowserDialog
        api={api}
        open={pagesBrowserOpen}
        onOpenChange={setPagesBrowserOpen}
        activeId={activePage}
        onSelect={(selectedPage) => {
          if (selectedPage.id === activePage) {
            setPagesBrowserOpen(false);
            return;
          }
          if (operationRef.current !== null) return;
          if (useEditor.getState().dirty && !window.confirm('صفحه دیگری باز شود؟ تغییرات ذخیره‌نشده در نسخه محلی همین صفحه نگهداری می‌شوند.')) return;
          // Keep the existing selector consistent if a page is older than its first 30 entries.
          setPages((current) => current.some((item) => item.id === selectedPage.id)
            ? current : [selectedPage, ...current]);
          setPagesBrowserOpen(false);
          void openPage(selectedPage.id);
        }}
      />
      <TemplatesDialog
        open={templatesOpen}
        onOpenChange={setTemplatesOpen}
        canCreate={can('pages.create') && !dirty && !recovery && !conflict && busy === null}
        onStartCreate={() => !useEditor.getState().dirty && !recovery && !conflict && begin('create')}
        onFinishCreate={end}
        api={api}
        onCreated={(created) => {
          if (useEditor.getState().dirty || operationRef.current !== 'create') {
            void refreshPages().catch(() => {});
            notify('ok', 'صفحه جدید ساخته شد؛ برای حفظ پیش‌نویس فعلی، آن را از فهرست صفحات باز کنید.');
            return;
          }
          load(created);
          setActivePage(created.id);
          setSectionId(created.document?.sections[0]?.id ?? null);
          setRecovery(readDraftBackup(created));
          setConflict(false);
          setValidation(null);
          setSavePaused(false);
          failedDraft.current = null;
          void refreshPages().catch(() => {});
          notify('ok', 'صفحه از قالب ساخته شد.');
        }}
      />
      {page && draft && (
        <HistoryDialog
          open={historyOpen}
          onOpenChange={setHistoryOpen}
          api={api}
          page={page}
          current={draft}
          busy={busy !== null}
          canRestore={can('pages.restore') && !dirty && !conflict && !recovery}
          onRestore={handleRestore}
          onRollback={can('pages.restore') ? handleRollback : undefined}
        />
      )}
      {preview && draft && <Preview api={api} document={draft} initialWidth={device} onClose={() => setPreview(false)} />}
      </div>
      {/* EA_UIUX_STAGE20_GUIDED_ONBOARDING_V1: guided UI help, view-only */}
      <StudioTour currentView={view} onNavigate={setView} hasDraft={Boolean(draft)} />
      {view === 'design' && <DesignSystemManager api={api} config={config} notify={notify} />}
      {view === 'components' && <ComponentStudio api={api} config={config} notify={notify} />}
      <p className="mt-3 text-xs text-slate-500">
        {themes.length} نسخهٔ پوسته · رجیستری {config.registryVersion} · طرح‌واره {config.schemaVersion}
      </p>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
