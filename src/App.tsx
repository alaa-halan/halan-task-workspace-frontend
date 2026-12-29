import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { CreateTaskDialog, GradeTaskDialog, TaskDetailsDialog } from './components/TaskDialogs';
import { OverviewPage } from './pages/OverviewPage';
import { TasksPage } from './pages/TasksPage';
import { TeamPage } from './pages/TeamPage';
import { EvaluationsPage } from './pages/EvaluationsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { getCurrentUserId, getPerson, getVisibleActivities, getVisibleNotifications, getVisiblePeople, getVisibleTasks, loadWorkspace, saveWorkspace, createActivity, createNotification, updateTask } from './lib/workspace';
import { t } from './lib/i18n';
import type { Locale, Role, TaskStatus, View, WorkspaceData } from './types';
import type { NewTaskPayload } from './components/TaskDialogs';
import './styles.css';
export default function App() {
  const [locale, setLocale] = useState<Locale>('en'); const [role, setRole] = useState<Role>('employee'); const [view, setView] = useState<View>('overview');
  const [workspace, setWorkspace] = useState<WorkspaceData>(() => loadWorkspace());
  const [createOpen, setCreateOpen] = useState(false); const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null); const [gradingTaskId, setGradingTaskId] = useState<string | null>(null); const [toast, setToast] = useState('');
  const currentUserId = getCurrentUserId(role);
  const visiblePeople = useMemo(() => getVisiblePeople(role), [role]);
  const visibleTasks = useMemo(() => getVisibleTasks(workspace.tasks, role), [workspace.tasks, role]);
  const visibleActivities = useMemo(() => getVisibleActivities(workspace.activities, role), [workspace.activities, role]);
  const visibleNotifications = useMemo(() => getVisibleNotifications(workspace.notifications, role), [workspace.notifications, role]);
  const selectedTask = selectedTaskId ? workspace.tasks.find((task) => task.id === selectedTaskId) ?? null : null;
  const gradingTask = gradingTaskId ? workspace.tasks.find((task) => task.id === gradingTaskId) ?? null : null;
  useEffect(() => { saveWorkspace(workspace); }, [workspace]);
  useEffect(() => { document.documentElement.lang = locale; document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'; }, [locale]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(timer); }, [toast]);
  const updateWorkspace = (updater: (current: WorkspaceData) => WorkspaceData) => setWorkspace((current) => updater(current));
  const showToast = (message: string) => setToast(message);
  const handleCreateTask = (payload: NewTaskPayload) => {
    const id = `TSK-${Date.now().toString().slice(-6)}`;
    const task = { id, title: payload.title, titleAr: payload.title, description: payload.description, descriptionAr: payload.description, category: payload.category, assigneeId: payload.assigneeId, createdById: currentUserId, priority: payload.priority, status: 'todo' as TaskStatus, dueDate: payload.dueDate, createdAt: new Date().toISOString(), updates: [] };
    updateWorkspace((current) => ({ ...current, tasks: [task, ...current.tasks], activities: [createActivity(currentUserId, payload.assigneeId, id, 'assigned'), ...current.activities], notifications: payload.assigneeId !== currentUserId ? [createNotification(payload.assigneeId, id, currentUserId, 'assigned'), ...current.notifications] : current.notifications }));
    setCreateOpen(false); setView('tasks'); showToast(t(locale, 'taskCreated'));
  };
  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    const task = workspace.tasks.find((item) => item.id === taskId); if (!task) return;
    const activityType = status === 'submitted' ? 'submitted' : status === 'completed' ? 'completed' : 'commented';
    const managerId = getPerson(task.assigneeId).managerId;
    updateWorkspace((current) => ({ ...updateTask(current, taskId, (item) => ({ ...item, status })), activities: [createActivity(currentUserId, task.assigneeId, taskId, activityType), ...current.activities], notifications: status === 'submitted' && managerId ? [createNotification(managerId, taskId, currentUserId, 'submitted'), ...current.notifications] : current.notifications }));
    setSelectedTaskId(null); showToast(t(locale, 'taskUpdated'));
  };
  const handleAddUpdate = (taskId: string, text: string) => {
    const task = workspace.tasks.find((item) => item.id === taskId); if (!task) return;
    const managerId = getPerson(task.assigneeId).managerId;
    updateWorkspace((current) => ({ ...updateTask(current, taskId, (item) => ({ ...item, updates: [...item.updates, { id: `UPD-${Date.now()}`, authorId: currentUserId, text, createdAt: new Date().toISOString() }] })), activities: [createActivity(currentUserId, task.assigneeId, taskId, 'commented'), ...current.activities], notifications: managerId && managerId !== currentUserId ? [createNotification(managerId, taskId, currentUserId, 'comment'), ...current.notifications] : current.notifications }));
    showToast(t(locale, 'taskUpdated'));
  };
  const handleSaveEvaluation = (taskId: string, values: Omit<NonNullable<(typeof workspace.tasks)[number]['evaluation']>, 'score' | 'reviewerId' | 'reviewedAt'>) => {
    const score = (values.quality + values.objectives + values.timeliness + values.ownership + values.communication) / 5;
    const assigneeId = workspace.tasks.find((task) => task.id === taskId)?.assigneeId;
    updateWorkspace((current) => ({ ...updateTask(current, taskId, (task) => ({ ...task, status: 'completed', evaluation: { ...values, score: Number(score.toFixed(1)), reviewerId: currentUserId, reviewedAt: new Date().toISOString() } })), activities: [createActivity(currentUserId, assigneeId ?? currentUserId, taskId, 'graded'), ...current.activities], notifications: assigneeId ? [createNotification(assigneeId, taskId, currentUserId, 'graded'), ...current.notifications] : current.notifications }));
    setGradingTaskId(null); setSelectedTaskId(null); setView('evaluations'); showToast(t(locale, 'evaluationSaved'));
  };
  const handleMarkAllRead = () => { updateWorkspace((current) => ({ ...current, notifications: current.notifications.map((notification) => role === 'admin' || notification.recipientId === currentUserId ? { ...notification, read: true } : notification) })); showToast(t(locale, 'readAll')); };
  const openTaskFromNotification = (taskId: string) => {
    const task = visibleTasks.find((item) => item.id === taskId);
    if (task) setSelectedTaskId(taskId); else showToast(locale === 'ar' ? 'المهمة غير متاحة ضمن نطاق صلاحياتك.' : 'This task is outside your access scope.');
  };
  const pageProps = { locale, role, currentUserId, workspace, visibleTasks, visiblePeople, visibleActivities, onNavigate: setView, onCreateTask: () => setCreateOpen(true), onOpenTask: setSelectedTaskId };
  const renderPage = () => { switch (view) {
    case 'overview': return <OverviewPage {...pageProps} />; case 'tasks': return <TasksPage {...pageProps} />; case 'team': return <TeamPage {...pageProps} />;
    case 'evaluations': return <EvaluationsPage {...pageProps} />; case 'reports': return <ReportsPage {...pageProps} />; case 'settings': return <SettingsPage {...pageProps} />; default: return <OverviewPage {...pageProps} />;
  }};
  return <>
    <AppShell activeView={view} setActiveView={setView} locale={locale} setLocale={setLocale} role={role} setRole={(nextRole) => { setRole(nextRole); setView('overview'); }} notifications={visibleNotifications} notificationTaskTitle={(id) => { const task = visibleTasks.find((item) => item.id === id); return task ? (locale === 'ar' ? task.titleAr : task.title) : id; }} onOpenNotification={openTaskFromNotification} onMarkAllRead={handleMarkAllRead}>
      {renderPage()}
    </AppShell>
    {createOpen && <CreateTaskDialog locale={locale} role={role} currentUserId={currentUserId} people={visiblePeople} onClose={() => setCreateOpen(false)} onSave={handleCreateTask} />}
    {selectedTask && !gradingTask && <TaskDetailsDialog task={selectedTask} locale={locale} role={role} currentUserId={currentUserId} onClose={() => setSelectedTaskId(null)} onStatusChange={handleStatusChange} onAddUpdate={handleAddUpdate} onGrade={(id) => setGradingTaskId(id)} />}
    {gradingTask && <GradeTaskDialog task={gradingTask} locale={locale} onClose={() => setGradingTaskId(null)} onSave={handleSaveEvaluation} />}
    {toast && <div className="toast-message" role="status">{toast}</div>}
  </>;
}