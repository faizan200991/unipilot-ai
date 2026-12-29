import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Task } from '../src/types';
import { findDuplicateTasks } from '../src/utils/taskDuplicates';

const existingTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task-1',
  title: 'Research Paper',
  subject: 'ENG 210',
  deadline: '2026-05-10T23:59:00Z',
  estimatedHours: 3,
  priority: 'Medium',
  status: 'pending',
  createdAt: '2026-05-01T00:00:00Z',
  updatedAt: '2026-05-01T00:00:00Z',
  ...overrides,
});

test('matches title and subject case-insensitively with normalized whitespace', () => {
  const task = existingTask();
  const duplicates = findDuplicateTasks(
    { title: '  research   paper ', subject: 'eng 210' },
    [task]
  );

  assert.deepEqual(duplicates, [task]);
});

test('requires both title and subject to match', () => {
  const task = existingTask();

  assert.deepEqual(findDuplicateTasks({ title: task.title, subject: 'ENG 211' }, [task]), []);
  assert.deepEqual(findDuplicateTasks({ title: 'Research Proposal', subject: task.subject }, [task]), []);
});

test('does not treat a task being edited as a duplicate of itself', () => {
  const task = existingTask();

  assert.deepEqual(findDuplicateTasks(task, [task], task.id), []);
});

test('does not match blank task details', () => {
  assert.deepEqual(findDuplicateTasks({ title: ' ', subject: 'ENG 210' }, [existingTask()]), []);
});
