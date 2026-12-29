import type { ReactNode } from 'react';
import { ArrowUpRight, Check, Clock3, FileText, Star, Users } from 'lucide-react';
import type { Locale, Person, Task, TaskStatus } from '../types';
import { getPerson } from '../lib/workspace';
import { t } from '../lib/i18n';

export function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="page-eyebrow">{eyebrow}</div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action && <div className="page-heading-actions">{action}</div>}</div>;
}
export function PrimaryButton({ children, onClick, variant = 'primary', type = 'button' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'dark' | 'outline' | 'soft'; type?: 'button' | 'submit' }) {
  return <button type={type} className={`button button-${variant}`} onClick={onClick}>{children}</button>;
}
export function MetricCard({ label, value, caption, icon, tone = 'mint' }: { label: string; value: string | number; caption: string; icon: 'tasks' | 'clock' | 'check' | 'users' | 'star'; tone?: 'mint' | 'violet' | 'sand' | 'blue' }) {
  const iconMap = { tasks: FileText, clock: Clock3, check: Check, users: Users, star: Star };
  const Icon = iconMap[icon];
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon tone-${tone}`}><Icon size={18} strokeWidth={1.8} /></span></div><strong>{value}</strong><small>{caption}</small></article>;
}
export function Avatar({ person, size = 'md' }: { person: Person; size?: 'sm' | 'md' | 'lg' }) {
  return <span className={`avatar avatar-${size}`}>{person.initials}</span>;
}
export function StatusPill({ status, locale }: { status: TaskStatus; locale: Locale }) {
  const labels: Record<TaskStatus, [string, string]> = { todo: ['To do', 'لم تبدأ'], 'in-progress': ['In progress', 'قيد التنفيذ'], submitted: ['Submitted', 'مرسلة للمراجعة'], completed: ['Completed', 'مكتملة'], revision: ['Revision requested', 'مطلوب تعديل'] };
  return <span className={`status-pill status-${status}`}>{labels[status][locale === 'ar' ? 1 : 0]}</span>;
}
export function PriorityPill({ priority, locale }: { priority: Task['priority']; locale: Locale }) {
  const labels = { High: ['High', 'عالية'], Medium: ['Medium', 'متوسطة'], Low: ['Low', 'منخفضة'] };
  return <span className={`priority-pill priority-${priority.toLowerCase()}`}>{labels[priority][locale === 'ar' ? 1 : 0]}</span>;
}
export function TaskTable({ tasks, locale, onOpen }: { tasks: Task[]; locale: Locale; onOpen: (taskId: string) => void }) {
  const headers = locale === 'ar' ? ['المهمة', 'المسؤول', 'تاريخ التسليم', 'الأولوية', 'الحالة', ''] : ['Task', 'Assignee', 'Due date', 'Priority', 'Status', ''];
  return <div className="table-scroll"><table className="task-table"><thead><tr>{headers.map((header, index) => <th key={index}>{header}</th>)}</tr></thead><tbody>
    {tasks.length === 0 ? <tr><td colSpan={6}><div className="empty-state">{t(locale, 'noTasks')}</div></td></tr> : tasks.map((task) => {
      const person = getPerson(task.assigneeId);
      return <tr key={task.id} onClick={() => onOpen(task.id)} tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && onOpen(task.id)}>
        <td><div className="task-main-cell"><strong>{locale === 'ar' ? task.titleAr : task.title}</strong><small>{task.category} · {task.id}</small></div></td>
        <td><div className="assignee-cell"><Avatar person={person} size="sm" /><span>{locale === 'ar' ? person.nameAr : person.name}</span></div></td>
        <td><span className="date-cell">{new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'short' })}</span></td>
        <td><PriorityPill priority={task.priority} locale={locale} /></td><td><StatusPill status={task.status} locale={locale} /></td>
        <td><button className="row-open" aria-label={t(locale, 'view')} onClick={(event) => { event.stopPropagation(); onOpen(task.id); }}><ArrowUpRight size={16} /></button></td>
      </tr>;
    })}
  </tbody></table></div>;
}
export function ProgressBar({ value, color = 'mint' }: { value: number; color?: string }) {
  return <div className="progress-track"><span className={`progress-fill progress-${color}`} style={{ width: `${Math.max(0, Math.min(value, 100))}%` }} /></div>;
}
export function Panel({ title, subtitle, action, children, className = '' }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>;
}