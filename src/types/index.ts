export type Role = 'employee' | 'manager' | 'senior' | 'admin';
export type Locale = 'en' | 'ar';
export type View = 'overview' | 'tasks' | 'team' | 'evaluations' | 'reports' | 'settings';
export type TaskStatus = 'todo' | 'in-progress' | 'submitted' | 'completed' | 'revision';
export type Priority = 'High' | 'Medium' | 'Low';

export interface Person {
  id: string;
  name: string;
  nameAr: string;
  title: string;
  titleAr: string;
  managerId: string | null;
  department: string;
  initials: string;
}

export interface TaskUpdate {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface Evaluation {
  quality: number;
  objectives: number;
  timeliness: number;
  ownership: number;
  communication: number;
  score: number;
  feedback: string;
  reviewerId: string;
  reviewedAt: string;
}

export interface Task {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category: string;
  assigneeId: string;
  createdById: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
  updates: TaskUpdate[];
  evaluation?: Evaluation;
}

export interface Activity {
  id: string;
  actorId: string;
  targetId: string;
  taskId: string;
  type: 'assigned' | 'submitted' | 'completed' | 'graded' | 'commented';
  createdAt: string;
}

export interface Notification {
  id: string;
  recipientId: string;
  taskId: string;
  type: 'assigned' | 'submitted' | 'graded' | 'due' | 'comment';
  actorId: string;
  createdAt: string;
  read: boolean;
}

export interface WorkspaceData {
  tasks: Task[];
  activities: Activity[];
  notifications: Notification[];
}