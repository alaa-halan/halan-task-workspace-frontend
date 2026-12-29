import { Database, KeyRound, LockKeyhole, ShieldCheck, Users } from 'lucide-react';
import { PageHeading, Panel } from '../components/Shared';
import { t } from '../lib/i18n';
import type { PageProps } from './types';
export function SettingsPage({ locale, role }: PageProps) {
  const isAr = locale === 'ar';
  const items = [
    { icon: Users, title: isAr ? 'الموظفون والهيكل الإداري' : 'Employees & reporting structure', body: isAr ? 'استيراد بيانات الموظفين وربط كل موظف بمديره المباشر.' : 'Import employee records and connect each person to their direct manager.' },
    { icon: KeyRound, title: isAr ? 'تسجيل الدخول المؤسسي' : 'Company authentication', body: isAr ? 'ربط البريد الإلكتروني المؤسسي وتفعيل آلية آمنة لتسجيل الدخول وإدارة الجلسات.' : 'Connect company email identities and enable secure sign-in and session management.' },
    { icon: LockKeyhole, title: isAr ? 'صلاحيات الوصول' : 'Access permissions', body: isAr ? 'فرض الصلاحيات في قاعدة البيانات وفق الهيكل الإداري، وليس عبر إخفاء العناصر في الواجهة.' : 'Enforce permissions in the database according to reporting hierarchy, not by hiding UI elements.' },
    { icon: Database, title: isAr ? 'قاعدة البيانات والنسخ الاحتياطي' : 'Database & backups', body: isAr ? 'ربط قاعدة بيانات دائمة وتحديد النسخ الاحتياطية وسياسات الاحتفاظ بالبيانات.' : 'Connect a persistent database and define backup and data-retention policies.' },
  ];
  return <div className="page-content">
    <PageHeading eyebrow={isAr ? 'التحكم والحوكمة' : 'CONTROL & GOVERNANCE'} title={t(locale, 'settings')} subtitle={t(locale, 'accessSettings')} />
    <div className="settings-warning"><ShieldCheck size={21} /><div><strong>{t(locale, 'demoMode')}</strong><p>{t(locale, 'demoText')}</p></div></div>
    <Panel title={isAr ? 'متطلبات الانتقال للتشغيل الفعلي' : 'Production readiness checklist'} subtitle={isAr ? 'هذه الخطوات مطلوبة قبل استخدام بيانات حقيقية.' : 'These requirements must be completed before using real employee data.'}>
      <div className="settings-checklist">{items.map((item, index) => { const Icon = item.icon; return <div className="settings-item" key={index}><span className="settings-icon"><Icon size={18} /></span><div><strong>{item.title}</strong><p>{item.body}</p></div><span className="settings-state">{isAr ? 'مطلوب' : 'Required'}</span></div>; })}</div>
    </Panel>
    <Panel title={isAr ? 'نطاق العرض الحالي' : 'Current preview role'} subtitle={isAr ? 'تغيير الدور هنا للتجربة فقط.' : 'Role switching is only a design preview in this front-end.'}><div className="settings-current-role"><span>{isAr ? 'الدور الحالي' : 'Current role'}</span><strong>{role === 'employee' ? t(locale, 'employee') : role === 'manager' ? t(locale, 'managerRole') : role === 'senior' ? t(locale, 'senior') : t(locale, 'admin')}</strong></div></Panel>
  </div>;
}