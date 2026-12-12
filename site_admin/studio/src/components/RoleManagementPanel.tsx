import { useEffect, useMemo, useState } from 'react';
import type { RoleUser } from '../types';

interface RoleManagementPanelProps {
  open: boolean;
  onClose: () => void;
  users: RoleUser[];
  roles: string[];
  matrix: Record<string, string[]>;
  currentUserId: string;
  busy: boolean;
  onAssign: (userId: string, role: string) => Promise<void>;
}

const ROLE_META: Record<string, { label: string; description: string }> = {
  administrator: { label: 'مدیر کل', description: 'دسترسی کامل به صفحات، طراحی، کامپوننت‌ها، رسانه‌ها و مدیریت کاربران و نقش‌ها.' },
  developer: { label: 'توسعه‌دهنده', description: 'مدیریت فنی صفحات، سیستم طراحی و کامپوننت‌ها؛ بدون مدیریت کاربران.' },
  designer: { label: 'طراح', description: 'ویرایش طراحی، کامپوننت‌ها و رسانه‌ها.' },
  editor: { label: 'ویرایشگر', description: 'ایجاد و ویرایش محتوا، بارگذاری رسانه و پیش‌نمایش.' },
  reviewer: { label: 'بازبین', description: 'مشاهده پیش‌نمایش و گزارش‌های ممیزی.' },
  publisher: { label: 'ناشر', description: 'انتشار، لغو انتشار، آرشیو و بازیابی صفحات.' },
};

const PERMISSION_LABELS: Record<string, string> = {
  'pages.create': 'ایجاد صفحه',
  'pages.edit': 'ویرایش صفحه',
  'pages.restore': 'بازیابی نسخه',
  'pages.route': 'مدیریت آدرس صفحه',
  'pages.publish': 'انتشار صفحه',
  'pages.unpublish': 'لغو انتشار',
  'pages.archive': 'آرشیو صفحه',
  'design.edit': 'ویرایش سیستم طراحی',
  'components.manage': 'مدیریت کامپوننت‌ها',
  'templates.manage': 'مدیریت قالب‌ها',
  'media.upload': 'بارگذاری رسانه',
  'media.manage': 'مدیریت رسانه‌ها',
  'preview.draft': 'پیش‌نمایش پیش‌نویس',
  'seo.manage': 'مدیریت تنظیمات SEO',
  'redirects.manage': 'مدیریت تغییر مسیرها',
  'users.manage': 'مدیریت کاربران و نقش‌ها',
  'audit.read': 'مشاهده گزارش فعالیت‌ها',
};

const roleLabel = (role: string): string => ROLE_META[role]?.label ?? role;
const normalize = (value: string): string => value.toLocaleLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim();

export function RoleManagementPanel({
  open, onClose, users, roles, matrix, currentUserId, busy, onAssign,
}: RoleManagementPanelProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [draftRoles, setDraftRoles] = useState<Record<string, string>>({});
  const [matrixOpen, setMatrixOpen] = useState(true);

  useEffect(() => {
    if (!open) return;
    setDraftRoles(Object.fromEntries(users.map((user) => [user.id, user.role])));
    setSearch('');
    setRoleFilter('all');
  }, [open, users]);

  const filteredUsers = useMemo(() => {
    const needle = normalize(search);
    return users.filter((user) => {
      const matchesSearch = needle === '' || normalize(user.username).includes(needle) || user.id.includes(needle);
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const permissionNames = useMemo(
    () => Array.from(new Set(roles.flatMap((role) => matrix[role] ?? []))),
    [roles, matrix],
  );
  const administratorCount = users.filter((user) => user.role === 'administrator').length;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[2200] bg-slate-950/45 p-2 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="ea-role-manager-title" dir="rtl">
      <section className="mx-auto flex h-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700" aria-hidden="true">♙</span>
            <div className="min-w-0">
              <h2 id="ea-role-manager-title" className="text-lg font-bold text-slate-900">مدیریت کاربران و نقش‌ها</h2>
              <p className="mt-1 text-xs text-slate-500">تعیین سطح دسترسی کاربران موجود در CMS</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">بازگشت به Page Studio</button>
        </header>

        <main className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3 sm:p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">کل کاربران CMS</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{users.length.toLocaleString('fa-IR')}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">مدیران کل</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{administratorCount.toLocaleString('fa-IR')}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">نقش‌های آماده</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{roles.length.toLocaleString('fa-IR')}</p>
            </div>
          </div>

          {administratorCount === 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
              هیچ کاربری با نقش مدیر کل در فهرست فعلی دیده نمی‌شود. پیش از تغییر نقش‌ها، دسترسی مدیر اصلی را بررسی کنید.
            </div>
          )}

          <section className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-slate-900">کاربران و تخصیص نقش</h3>
                <p className="mt-1 text-xs text-slate-500">نقش هر کاربر را انتخاب و جداگانه ذخیره کنید.</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{filteredUsers.length.toLocaleString('fa-IR')} کاربر</span>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_13rem]">
              <label className="block text-xs font-medium text-slate-600">
                جست‌وجوی کاربر
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="نام کاربری یا شناسه کاربر…"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
              </label>
              <label className="block text-xs font-medium text-slate-600">
                فیلتر نقش
                <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900">
                  <option value="all">همه نقش‌ها</option>
                  {roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
                </select>
              </label>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[690px] text-right text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="px-3 py-3 font-semibold">کاربر</th>
                    <th className="px-3 py-3 font-semibold">نقش فعلی / جدید</th>
                    <th className="px-3 py-3 font-semibold">منبع نقش</th>
                    <th className="px-3 py-3 font-semibold">دسترسی‌ها</th>
                    <th className="px-3 py-3 font-semibold">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => {
                    const selectedRole = draftRoles[user.id] ?? user.role;
                    const changed = selectedRole !== user.role;
                    return (
                      <tr key={user.id} className="border-t border-slate-100">
                        <td className="px-3 py-3">
                          <div className="font-semibold text-slate-800">{user.username}</div>
                          <div className="mt-1 text-[11px] text-slate-400">{user.id === currentUserId ? 'حساب شما' : `شناسه: ${user.id}`}</div>
                        </td>
                        <td className="px-3 py-3">
                          <select aria-label={`نقش ${user.username}`} value={selectedRole} disabled={busy}
                            onChange={(event) => setDraftRoles((current) => ({ ...current, [user.id]: event.target.value }))}
                            className="w-full max-w-44 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-800 disabled:opacity-60">
                            {roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`rounded-full px-2 py-1 text-[11px] ${user.role_source === 'assigned' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                            {user.role_source === 'assigned' ? 'تخصیص اختصاصی' : 'پیش‌فرض CMS'}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-600">{(matrix[selectedRole] ?? user.permissions).length.toLocaleString('fa-IR')}</td>
                        <td className="px-3 py-3">
                          <button type="button" disabled={busy || !changed} onClick={() => void onAssign(user.id, selectedRole)}
                            className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300">
                            {busy ? 'در حال ذخیره…' : 'ذخیره نقش'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredUsers.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-sm text-slate-500">کاربری با این مشخصات پیدا نشد.</td></tr>}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-500">کاربران از فهرست حساب‌های موجود CMS خوانده می‌شوند؛ ایجاد حساب کاربری در این بخش انجام نمی‌شود. تغییر نقش فقط پس از انتخاب و فشردن «ذخیره نقش» ثبت خواهد شد.</p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
            <button type="button" aria-expanded={matrixOpen} onClick={() => setMatrixOpen((value) => !value)} className="flex w-full items-center justify-between gap-3 text-right">
              <span>
                <span className="block font-bold text-slate-900">تعریف نقش‌ها و سطح دسترسی</span>
                <span className="mt-1 block text-xs text-slate-500">ماتریس دسترسی نقش‌های از پیش تعریف‌شده</span>
              </span>
              <span className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600">{matrixOpen ? 'جمع‌کردن' : 'مشاهده ماتریس'}</span>
            </button>
            {matrixOpen && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {roles.map((role) => (
                    <article key={role} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <h4 className="text-sm font-bold text-slate-800">{roleLabel(role)}</h4>
                      <p className="mt-1 text-xs leading-5 text-slate-600">{ROLE_META[role]?.description ?? 'سطح دسترسی تعریف‌شده در سیستم.'}</p>
                      <p className="mt-2 text-[11px] font-semibold text-indigo-700">{(matrix[role] ?? []).length.toLocaleString('fa-IR')} دسترسی</p>
                    </article>
                  ))}
                </div>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full min-w-[760px] text-right text-xs">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr><th className="px-3 py-3">دسترسی</th>{roles.map((role) => <th key={role} className="px-3 py-3 text-center">{roleLabel(role)}</th>)}</tr>
                    </thead>
                    <tbody>
                      {permissionNames.map((permission) => (
                        <tr key={permission} className="border-t border-slate-100">
                          <td className="px-3 py-2.5 text-slate-700">{PERMISSION_LABELS[permission] ?? permission}</td>
                          {roles.map((role) => <td key={role} className="px-3 py-2.5 text-center">{(matrix[role] ?? []).includes(permission) ? <span className="font-bold text-emerald-700">✓</span> : <span className="text-slate-300">—</span>}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs leading-6 text-slate-500">در این نسخه نقش‌ها و ماتریس دسترسی توسط کد سیستم تعریف شده‌اند. ساخت نقش سفارشی یا تغییر دستی مجوزهای هر نقش از این پنل انجام نمی‌شود.</p>
              </div>
            )}
          </section>
        </main>
      </section>
    </div>
  );
}
