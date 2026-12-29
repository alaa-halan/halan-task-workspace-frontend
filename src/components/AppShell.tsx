import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bell, ChartNoAxesCombined, CheckCheck, ChevronDown, ClipboardList, LayoutDashboard, Menu, Settings2, Users, X, CircleUserRound } from 'lucide-react';
import type { Locale, Notification, Role, View } from '../types';
import { getPerson } from '../lib/workspace';
import { t } from '../lib/i18n';
interface AppShellProps {
  children: ReactNode; activeView: View; setActiveView: (view: View) => void;
  locale: Locale; setLocale: (locale: Locale) => void; role: Role; setRole: (role: Role) => void;
  notifications: Notification[]; notificationTaskTitle: (id: string) => string;
  onOpenNotification: (taskId: string) => void; onMarkAllRead: () => void;
}
const navItems: { id: View; icon: typeof LayoutDashboard; label: string; managersOnly?: boolean }[] = [
  { id: 'overview', icon: LayoutDashboard, label: 'overview' }, { id: 'tasks', icon: ClipboardList, label: 'tasks' },
  { id: 'team', icon: Users, label: 'team', managersOnly: true }, { id: 'evaluations', icon: CheckCheck, label: 'evaluations' },
  { id: 'reports', icon: ChartNoAxesCombined, label: 'reports', managersOnly: true }, { id: 'settings', icon: Settings2, label: 'settings', managersOnly: true },
];
export function AppShell(props: AppShellProps) {
  const { children, activeView, setActiveView, locale, setLocale, role, setRole, notifications } = props;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isArabic = locale === 'ar';
  const user = getPerson(role === 'employee' ? 'hana' : role === 'manager' ? 'radwan' : 'fathallah');
  const unread = notifications.filter((notification) => !notification.read).length;
  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) setNotificationsOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);
  const visibleNav = navItems.filter((item) => !item.managersOnly || role !== 'employee');
  return <div className={`app-shell ${isArabic ? 'rtl' : 'ltr'}`} dir={isArabic ? 'rtl' : 'ltr'}>
    {mobileOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><img src="./assets/halan-wordmark-white.png" alt="Halan" className="brand-logo" /><span className="brand-label">WORKSPACE</span><button className="sidebar-close" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
      <div className="nav-section-label">{t(locale, 'workspace')}</div>
      <nav className="side-nav" aria-label="Main navigation">{visibleNav.map((item) => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${activeView === item.id ? 'active' : ''}`} onClick={() => { setActiveView(item.id); setMobileOpen(false); }}><Icon size={18} strokeWidth={1.8} /><span>{t(locale, item.label)}</span>{activeView === item.id && <span className="nav-active-indicator" />}</button>; })}</nav>
      <div className="sidebar-bottom"><div className="workspace-status"><span className="status-dot" /><div><small>{locale === 'ar' ? 'حالة النظام' : 'WORKSPACE STATUS'}</small><strong>{locale === 'ar' ? 'بيئة تجريبية' : 'Demo environment'}</strong></div></div>
        <div className="sidebar-profile"><div className="avatar avatar-sidebar">{user.initials}</div><div className="profile-text"><strong>{isArabic ? user.nameAr : user.name}</strong><small>{isArabic ? user.titleAr : user.title}</small></div><CircleUserRound size={17} className="profile-more" /></div>
      </div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={19} /></button><div className="breadcrumb"><span>{t(locale, 'workspace')}</span><b>/</b><strong>{t(locale, activeView)}</strong></div></div>
      <div className="topbar-actions"><div className="language-switch" aria-label={t(locale, 'language')}><button className={locale === 'en' ? 'selected' : ''} onClick={() => setLocale('en')}>EN</button><button className={locale === 'ar' ? 'selected' : ''} onClick={() => setLocale('ar')}>عربي</button></div>
        <label className="role-preview-label"><span className="sr-only">{t(locale, 'rolePreview')}</span><select value={role} onChange={(event) => setRole(event.target.value as Role)}><option value="employee">{t(locale, 'employee')} · {isArabic ? 'هنا' : 'Hana'}</option><option value="manager">{t(locale, 'managerRole')} · {isArabic ? 'رضوان' : 'Radwan'}</option><option value="senior">{t(locale, 'senior')} · {isArabic ? 'فتح الله' : 'Fathallah'}</option><option value="admin">{t(locale, 'admin')}</option></select><ChevronDown size={15} /></label>
        <div className="notification-wrap" ref={panelRef}><button className={`icon-button notification-button ${notificationsOpen ? 'opened' : ''}`} aria-label={t(locale, 'notifications')} onClick={() => setNotificationsOpen((open) => !open)}><Bell size={19} strokeWidth={1.8} />{unread > 0 && <span className="notification-count">{unread}</span>}</button>
          {notificationsOpen && <div className="notification-popover"><div className="notification-header"><div><strong>{t(locale, 'notifications')}</strong><small>{unread} {locale === 'ar' ? 'غير مقروء' : 'unread'}</small></div><button className="text-action" onClick={props.onMarkAllRead}>{t(locale, 'markAllRead')}</button></div><div className="notification-list">{notifications.length === 0 ? <div className="empty-state compact">{t(locale, 'allCaughtUp')}</div> : notifications.slice(0, 6).map((notification) => <button className={`notification-row ${notification.read ? '' : 'unread'}`} key={notification.id} onClick={() => { props.onOpenNotification(notification.taskId); setNotificationsOpen(false); }}><span className="notification-symbol"><Bell size={15} /></span><span className="notification-copy"><strong>{notificationTitle(locale, notification.type)}</strong><small>{props.notificationTaskTitle(notification.taskId)}</small><em>{formatRelative(notification.createdAt, locale)}</em></span>{!notification.read && <i className="unread-dot" />}</button>)}</div></div>}
        </div>
      </div></header>
      {children}
      <footer className="app-footer"><span>HALAN TASK & PERFORMANCE WORKSPACE</span><span>{t(locale, 'prototype')}</span></footer>
    </main>
  </div>;
}
function notificationTitle(locale: Locale, type: Notification['type']): string {
  const en: Record<Notification['type'], string> = { assigned: 'New task assigned', submitted: 'Task submitted for review', graded: 'Evaluation published', due: 'Upcoming deadline', comment: 'New task update' };
  const ar: Record<Notification['type'], string> = { assigned: 'تم إسناد مهمة جديدة', submitted: 'تم إرسال مهمة للمراجعة', graded: 'تم نشر التقييم', due: 'موعد تسليم قريب', comment: 'تحديث جديد على المهمة' };
  return (locale === 'ar' ? ar : en)[type];
}
function formatRelative(date: string, locale: Locale): string {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 60) return locale === 'ar' ? `منذ ${minutes} دقيقة` : `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return locale === 'ar' ? `منذ ${hours} ساعة` : `${hours}h ago`;
  return locale === 'ar' ? 'أمس' : 'Yesterday';
}