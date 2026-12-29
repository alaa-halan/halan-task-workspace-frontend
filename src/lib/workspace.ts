import type { Activity, Notification, Person, Role, Task, WorkspaceData } from '../types';
import { initialWorkspaceData, people } from './seedData';

const STORAGE_KEY = 'halan-workspace-v1';

export function loadWorkspace(): WorkspaceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as WorkspaceData;
  } catch (error) {
    console.warn('Could not load saved demo workspace data.', error);
  }
  return structuredClone(initialWorkspaceData);
}

export function saveWorkspace(data: WorkspaceData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Could not save demo workspace data.', error);
  }
}

export function getPerson(id: string): Person {
  return people.find((person) => person.id === id) ?? people[0];
}

export function getCurrentUserId(role: Role): string {
  if (role === 'employee') return 'hana';
  if (role === 'manager') return 'radwan';
  return 'fathallah';
}

export function getDescendantIds(managerId: string): string[] {
  const descendants: string[] = [];
  let changed = true;
  while (changed) {
    changed = false;
    people.forEach((person) => {
      if (person.managerId && (person.managerId === managerId || descendants.includes(person.managerId)) && !descendants.includes(person.id)) {
        descendants.push(person.id);
        changed = true;
      }
    });
  }
  return descendants;
}

export function getVisiblePeople(role: Role): Person[] {
  if (role === 'admin') return people;
  if (role === 'employee') return [getPerson('hana')];
  const currentUserId = getCurrentUserId(role);
  return [getPerson(currentUserId), ...getDescendantIds(currentUserId).map(getPerson)];
}

export function getVisibleTasks(tasks: Task[], role: Role): Task[] {
  const ids = new Set(getVisiblePeople(role).map((person) => person.id));
  return tasks.filter((task) => ids.has(task.assigneeId));
}

export function getVisibleActivities(activities: Activity[], role: Role): Activity[] {
  if (role === 'admin') return activities;
  const ids = new Set(getVisiblePeople(role).map((person) => person.id));
  return activities.filter((activity) => ids.has(activity.actorId) || ids.has(activity.targetId));
}

export function getVisibleNotifications(notifications: Notification[], role: Role): Notification[] {
  if (role === 'admin') return notifications;
  const currentUserId = getCurrentUserId(role);
  return notifications.filter((notification) => notification.recipientId === currentUserId);
}

export function createActivity(actorId: string, targetId: string, taskId: string, type: Activity['type']): Activity {
  return { id: `ACT-${crypto.randomUUID()}`, actorId, targetId, taskId, type, createdAt: new Date().toISOString() };
}

export function createNotification(recipientId: string, taskId: string, actorId: string, type: Notification['type']): Notification {
  return { id: `NTF-${crypto.randomUUID()}`, recipientId, taskId, actorId, type, createdAt: new Date().toISOString(), read: false };
}

export function updateTask(data: WorkspaceData, taskId: string, updater: (task: Task) => Task): WorkspaceData {
  return { ...data, tasks: data.tasks.map((task) => task.id === taskId ? updater(task) : task) };
}