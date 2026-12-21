import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { clearLegacyAuth } from '../src/utils/auth';
import { loadTasks, saveTasks, resetToSampleData, loadProfile, loadThemeMode, saveThemeMode, loadCourseDocuments, loadCourseGrades, loadFlashcardDecks, loadFocusLogs, loadStudySessions } from '../src/utils/storage';

const browser = new Map<string,string>();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: (k: string) => browser.get(k) ?? null,
  setItem: (k: string, v: string) => browser.set(k,v),
  removeItem: (k: string) => browser.delete(k),
} });

test('legacy credential records removed, academic records not read or erased', () => {
  browser.set('unipilot_active_user_v1','legacy secret');
  browser.set('unipilot_registered_users_v1','legacy secret');
  browser.set('unipilot_tasks_v1', JSON.stringify([{title:'old private task'}]));
  browser.set('unipilot_profile_v1', JSON.stringify({fullName:'old private student'}));
  clearLegacyAuth();
  assert.equal(browser.has('unipilot_active_user_v1'),false);
  assert.equal(browser.has('unipilot_registered_users_v1'),false);
  assert.equal(browser.has('unipilot_tasks_v1'),true);
  assert.notEqual(loadTasks()[0].title,'old private task');
  assert.notEqual(loadProfile().fullName,'old private student');
});

test('empty task collections stay empty and workspace resets', () => {
  resetToSampleData();
  saveTasks([]);
  assert.deepEqual(loadTasks(),[]);
  assert.equal(resetToSampleData().tasks.length,5);
  assert.equal(loadTasks().length,5);
  assert.equal(browser.get('unipilot_tasks_v1'),JSON.stringify([{title:'old private task'}]));
});

test('reset produces independent fixture objects', () => {
  const first = resetToSampleData();
  first.profile.fullName = 'changed';
  first.tasks[0].title = 'changed';
  first.documents[0].fileName = 'changed';
  const second = resetToSampleData();
  assert.notEqual(second.profile.fullName,'changed');
  assert.notEqual(second.tasks[0].title,'changed');
  assert.notEqual(second.documents[0].fileName,'changed');
});

test('all workspace collections ignore legacy browser records', () => {
  for (const key of ['study_sessions','documents','course_grades','flashcards','focus_logs']) browser.set(`unipilot_${key}_v1`,'[{"id":"legacy"}]');
  resetToSampleData();
  for(const collection of [loadStudySessions(loadTasks()),loadCourseDocuments(),loadCourseGrades(),loadFlashcardDecks(),loadFocusLogs()]) assert.ok(collection.every(x=>x.id!=='legacy'));
  saveThemeMode('dark');
  assert.equal(loadThemeMode(),'dark');
});

test('static hosting has no deployed API and frontend has no fetch calls', () => {
  assert.equal(existsSync('api/index.py'),false);
  const vercel = JSON.parse(readFileSync('vercel.json','utf8'));
  assert.equal(vercel.rewrites,undefined);
  function walk(dir: string): string[] { return readdirSync(dir,{withFileTypes:true}).flatMap(e => e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]); }
  for(const f of walk('src').filter(f=>/\.tsx?$/.test(f))) assert.doesNotMatch(readFileSync(f,'utf8'),/\bfetch\s*\(/,f);
  assert.equal(existsSync('src/components/auth/LoginView.tsx'),false);
  assert.equal(existsSync('src/components/auth/RegisterView.tsx'),false);
});
