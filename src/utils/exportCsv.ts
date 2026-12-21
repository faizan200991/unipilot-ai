import { Task, StudySession, StudentProfile } from '../types';

function escapeCsvCell(val: string | number | boolean | null | undefined): string {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

export function buildAcademicReportCsv(
  tasks: Task[],
  sessions: StudySession[],
  profile?: StudentProfile,
  now = new Date()
): string {
  const lines: string[] = [];

  // Metadata Header
  lines.push('# UNIPILOT AI — ACADEMIC BACKUP REPORT');
  lines.push(`# Generated At: ${now.toISOString()}`);
  if (profile) {
    lines.push(`# Student: ${profile.fullName} | Major: ${profile.major} | University: ${profile.university}`);
    lines.push(`# Target Daily Study Capacity: ${profile.targetDailyHours} hours/day`);
  }
  lines.push('');

  // 1. Tasks Section
  lines.push('# SECTION 1: COURSEWORK & ASSIGNMENT TASKS');
  const taskHeaders = [
    'Task ID',
    'Subject',
    'Title',
    'Deadline (ISO)',
    'Deadline (Local)',
    'Estimated Hours',
    'Priority',
    'Status',
    'Notes',
    'Created At',
  ];
  lines.push(taskHeaders.map(escapeCsvCell).join(','));

  for (const t of tasks) {
    const localDeadline = new Date(t.deadline).toLocaleString();
    lines.push(
      [
        t.id,
        t.subject,
        t.title,
        t.deadline,
        localDeadline,
        t.estimatedHours,
        t.priority,
        t.status,
        t.notes || '',
        t.createdAt,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  lines.push('');
  lines.push('');

  // 2. Study Sessions Section
  lines.push('# SECTION 2: SCHEDULED STUDY SESSIONS');
  const sessionHeaders = [
    'Session ID',
    'Task ID',
    'Subject',
    'Task Title',
    'Session Title',
    'Scheduled Date',
    'Duration (Hours)',
    'Completed',
  ];
  lines.push(sessionHeaders.map(escapeCsvCell).join(','));

  for (const s of sessions) {
    lines.push(
      [
        s.id,
        s.taskId,
        s.subject,
        s.taskTitle,
        s.sessionTitle,
        s.date,
        s.durationHours,
        s.isCompleted ? 'YES' : 'NO',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return lines.join('\r\n');
}

export function exportAcademicReportCsv(
  tasks: Task[],
  sessions: StudySession[],
  profile?: StudentProfile
): void {
  const now = new Date();
  const dateFormatted = now.toISOString().split('T')[0];
  const csvContent = buildAcademicReportCsv(tasks, sessions, profile, now);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `unipilot_academic_report_${dateFormatted}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
