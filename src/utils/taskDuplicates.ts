import { Task } from '../types';

const normalize = (value: string) => value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();

export function findDuplicateTasks(
  task: Pick<Task, 'title' | 'subject'>,
  existingTasks: Task[],
  excludeTaskId?: string
): Task[] {
  const title = normalize(task.title);
  const subject = normalize(task.subject);

  if (!title || !subject) return [];

  return existingTasks.filter(
    (existingTask) =>
      existingTask.id !== excludeTaskId &&
      normalize(existingTask.title) === title &&
      normalize(existingTask.subject) === subject
  );
}
