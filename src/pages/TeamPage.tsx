import { ArrowDown, ChevronRight, Users } from 'lucide-react';
import { Avatar, MetricCard, PageHeading, Panel, ProgressBar } from '../components/Shared';
import { getPerson } from '../lib/workspace';
import { t } from '../lib/i18n';
import type { PageProps } from './types';
export function TeamPage({ locale, role, currentUserId, visiblePeople, visibleTasks }: PageProps) {
  const isAr = locale === 'ar'; const members = visiblePeople.filter((person) => person.id !== currentUserId); const scored = visibleTasks.filter((task) => task.evaluation);
  const average = scored.length ? (scored.reduce((sum, task) => sum + (task.evaluation?.score ?? 0), 0) / scored.length).toFixed(1) : '—';
  const root = getPerson(currentUserId); const childrenOf = (managerId: string) => visiblePeople.filter((person) => person.managerId === managerId); const direct = childrenOf(currentUserId);
  return <div className="page-content">
    <PageHeading eyebrow={isAr ? 'الأشخاص والهيكل' : 'PEOPLE & STRUCTURE'} title={t(locale, 'team')} subtitle={isAr ? 'استعرض أعضاء الفريق والتسلسل الإداري ضمن نطاق صلاحياتك.' : 'Explore your reporting structure and the people within your access scope.'} />
    <div className="metrics-grid metrics-three"><MetricCard label={t(locale, 'teamMembers')} value={members.length} caption={isAr ? 'ضمن النطاق الإداري' : 'Within reporting scope'} icon="users" tone="violet" /><MetricCard label={t(locale, 'totalTasks')} value={visibleTasks.length} caption={isAr ? 'مهام الفريق والمدير' : 'Team and manager tasks'} icon="tasks" tone="mint" /><MetricCard label={t(locale, 'averageScore')} value={average} caption={isAr ? 'من 5 نقاط' : 'Out of 5 points'} icon="star" tone="sand" /></div>
    <div className="team-grid">
      <Panel title={t(locale, 'teamStructure')} subtitle={isAr ? 'عرض هرمي حسب المدير المباشر' : 'Reporting lines based on direct manager relationships'} className="org-panel">
        <div className="org-chart"><div className="org-node org-root"><Avatar person={root} size="lg" /><div><strong>{isAr ? root.nameAr : root.name}</strong><small>{isAr ? root.titleAr : root.title}</small></div><span className="node-tag">{isAr ? 'أنت' : 'YOU'}</span></div>
          {direct.length > 0 && <div className="org-connector"><span /></div>}<div className="org-children">{direct.map((manager) => <div className="org-branch" key={manager.id}><div className="org-node"><Avatar person={manager} /><div><strong>{isAr ? manager.nameAr : manager.name}</strong><small>{isAr ? manager.titleAr : manager.title}</small></div><ChevronRight size={15} className="node-chevron" /></div>
            {childrenOf(manager.id).length > 0 && <div className="org-branch-members">{childrenOf(manager.id).map((person) => <div className="org-member" key={person.id}><Avatar person={person} size="sm" /><div><strong>{isAr ? person.nameAr : person.name}</strong><small>{isAr ? person.titleAr : person.title}</small></div></div>)}</div>}</div>)}</div>
          {role === 'senior' && <div className="org-caption"><ArrowDown size={14} /> {isAr ? 'يظهر جميع الموظفين في المستويات التابعة لك' : 'All reporting levels under your role are included'}</div>}{direct.length === 0 && <div className="empty-state">{t(locale, 'noTeam')}</div>}
        </div>
      </Panel>
      <Panel title={t(locale, 'teamMembers')} subtitle={`${members.length} ${isAr ? 'أعضاء ضمن النطاق' : 'members in scope'}`}>
        <div className="team-member-list">{members.map((person) => { const assigned = visibleTasks.filter((task) => task.assigneeId === person.id); const closed = assigned.filter((task) => task.status === 'completed').length; const parent = person.managerId ? getPerson(person.managerId) : null;
          return <div className="team-member-card" key={person.id}><div className="team-member-top"><Avatar person={person} size="md" /><div className="team-member-name"><strong>{isAr ? person.nameAr : person.name}</strong><small>{isAr ? person.titleAr : person.title}</small></div><span className="team-member-count">{assigned.length} {isAr ? 'مهام' : 'tasks'}</span></div><div className="team-member-meta"><span>{person.department}</span><span>{parent ? `${isAr ? 'المدير:' : 'Manager:'} ${isAr ? parent.nameAr : parent.name}` : ''}</span></div><div className="team-member-progress"><ProgressBar value={assigned.length ? (closed / assigned.length) * 100 : 0} /><small>{assigned.length ? Math.round((closed / assigned.length) * 100) : 0}% {isAr ? 'مكتمل' : 'completed'}</small></div></div>;
        })}{members.length === 0 && <div className="empty-state">{t(locale, 'noTeam')}</div>}</div>
      </Panel>
    </div>
    <div className="scope-banner"><Users size={18} /><span>{t(locale, 'activityScope')}</span></div>
  </div>;
}