import type { Activity, Locale, Person, Role, Task, View, WorkspaceData } from '../types';

export interface PageProps {
  locale: Locale;
  role: Role;
  currentUserId: string;
  workspace: WorkspaceData;
  visibleTasks: Task[];
  visiblePeople: Person[];
  visibleActivities: Activity[];
  onNavigate: (view: View) => void;
  onCreateTask: () => void;
  onOpenTask: (id: string) => void;
}