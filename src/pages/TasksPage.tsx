import { useMemo, useState } from 'react';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { PageHeading, PrimaryButton, TaskTable } from '../components/Shared';
import { t } from '../lib/i18n';
import type { PageProps } from './types';
import type { TaskStatus, Priority } from '../types';
export function TasksPage({ locale, role, visibleTasks, onCreateTask, onOpenTask }: PageProps) {
  const [search, setSearch] = useState(''); const [status, setStatus] = useState<'all' | TaskStatus>('all'); const [priority, setPriority] = useState<'all' | Priority>('all');
  const filtered = useMemo(() => visibleTasks.filter((task) => {
    const text = `${task.title} ${task.titleAr} ${task.category} ${task.id}`.toLowerCase();
    return (status === 'all' || task.status === status) && (priority === 'all' || task.priority === priority) && (!search || text.includes(search.toLowerCase()));
  }), [visibleTasks, status, priority, search]);
  const isAr = locale === 'ar';
  return <div className="page-content">
    <PageHeading eyebrow={isAr ? 'إدارة العمل' : 'WORK MANAGEMENT'} title={t(locale, 'tasks')} subtitle={isAr ? (role === 'employee' ? 'تابع مهامك وحدّث حالة التنفيذ.' : 'تابع المهام داخل نطاق صلاحياتك الإدارية.') : (role === 'employee' ? 'Track your work and keep each task up to date.' : 'Track tasks and delivery across your reporting scope.')} action={<PrimaryButton onClick={onCreateTask}><Plus size={16} /> {t(locale, 'createTask')}</PrimaryButton>} />
    <section className="panel tasks-panel">
      <div className="filter-toolbar"><div className="filter-title"><SlidersHorizontal size={17} /><div><strong>{isAr ? 'قائمة المهام' : 'Task list'}</strong><small>{filtered.length} {isAr ? 'مهمة' : 'tasks'}</small></div></div>
        <div className="filter-controls"><label className="search-field"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t(locale, 'searchTasks')} /></label>
          <select value={status} onChange={(event) => setStatus(event.target.value as 'all' | TaskStatus)}><option value="all">{t(locale, 'allStatuses')}</option><option value="todo">{t(locale, 'todo')}</option><option value="in-progress">{t(locale, 'doing')}</option><option value="submitted">{t(locale, 'submitted')}</option><option value="completed">{t(locale, 'done')}</option><option value="revision">{t(locale, 'revision')}</option></select>
          <select value={priority} onChange={(event) => setPriority(event.target.value as 'all' | Priority)}><option value="all">{t(locale, 'allPriorities')}</option><option value="High">{t(locale, 'high')}</option><option value="Medium">{t(locale, 'medium')}</option><option value="Low">{t(locale, 'low')}</option></select>
        </div>
      </div>
      <TaskTable tasks={filtered} locale={locale} onOpen={onOpenTask} />
    </section>
    <div className="demo-inline-note"><span>{t(locale, 'prototype')}</span>{t(locale, 'demoWarning')}</div>
  </div>;
}