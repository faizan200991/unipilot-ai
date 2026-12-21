import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildAcademicReportCsv } from '../src/utils/exportCsv';

test('coursework keeps commas, quotes and multiline notes in their original cells', () => {
  const deadline = '2026-05-10T12:00:00Z';
  const local = new Date(deadline).toLocaleString().replace(/"/g, '""');
  const report = buildAcademicReportCsv([{
    id: 'task-1', subject: '音楽, arts', title: 'Study "Café"', deadline,
    estimatedHours: 2, priority: 'High', status: 'pending',
    notes: 'First line\r\nSecond, "final" line',
    createdAt: '2026-05-01', updatedAt: '2026-05-02',
  }], []);

  const expected = '"task-1","音楽, arts","Study ""Café""","' + deadline + '","' + local +
    '","2","High","pending","First line\r\nSecond, ""final"" line","2026-05-01"';
  assert.ok(report.includes('\r\n' + expected + '\r\n'));
});

test('study sessions preserve Unicode and embedded newlines before trailing columns', () => {
  const report = buildAcademicReportCsv([], [{
    id: 'session-1', taskId: 'task-1', subject: 'Español', taskTitle: 'Uno, dos',
    sessionTitle: 'Leer "hola"\n再见', date: '2026-05-03',
    durationHours: 1.5, isCompleted: false, orderIndex: 0,
  }]);

  assert.ok(report.endsWith(
    '\r\n"session-1","task-1","Español","Uno, dos","Leer ""hola""\n再见","2026-05-03","1.5","NO"'
  ));
});
