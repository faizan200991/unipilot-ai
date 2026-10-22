import { Task, StudySession } from '../types';

function formatIcalDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeIcalText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function exportAcademicIcalendar(tasks: Task[], sessions: StudySession[]): void {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UniPilot AI//Academic Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:UniPilot Academic Calendar',
    'X-WR-TIMEZONE:UTC',
  ];

  // 1. Add Assignment Deadlines as VEVENT with alarms
  for (const task of tasks) {
    const deadline = new Date(task.deadline);
    if (isNaN(deadline.getTime())) continue;

    const start = new Date(deadline.getTime() - 60 * 60 * 1000); // 1 hour block for submission
    const end = deadline;
    const uid = `task-${task.id}@unipilot.ai`;

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uid}`);
    lines.push(`DTSTAMP:${formatIcalDate(new Date())}`);
    lines.push(`DTSTART:${formatIcalDate(start)}`);
    lines.push(`DTEND:${formatIcalDate(end)}`);
    lines.push(`SUMMARY:${escapeIcalText(`[DEADLINE] ${task.subject}: ${task.title}`)}`);
    lines.push(
      `DESCRIPTION:${escapeIcalText(
        `Course: ${task.subject}\\nEstimated Workload: ${task.estimatedHours}h\\nPriority: ${task.priority}${
          task.gradeWeightPercent ? `\\nGrade Weight: ${task.gradeWeightPercent}%` : ''
        }\\nNotes: ${task.notes || 'None'}`
      )}`
    );
    lines.push('STATUS:CONFIRMED');
    lines.push(`CATEGORIES:${escapeIcalText(task.subject)},DEADLINE`);

    // Add reminder alarms (24h before & 2h before)
    lines.push('BEGIN:VALARM');
    lines.push('TRIGGER:-P1D');
    lines.push('ACTION:DISPLAY');
    lines.push(`DESCRIPTION:${escapeIcalText(`Reminder: ${task.title} is due tomorrow!`)}`);
    lines.push('END:VALARM');

    lines.push('BEGIN:VALARM');
    lines.push('TRIGGER:-PT2H');
    lines.push('ACTION:DISPLAY');
    lines.push(`DESCRIPTION:${escapeIcalText(`Urgent: ${task.title} is due in 2 hours!`)}`);
    lines.push('END:VALARM');

    lines.push('END:VEVENT');
  }

  // 2. Add Scheduled Study Sessions
  for (const session of sessions) {
    try {
      const [year, month, day] = session.date.split('-').map(Number);
      const sessionStart = new Date(Date.UTC(year, month - 1, day, 14, 0, 0)); // 2:00 PM UTC default
      const durationMillis = Math.round(session.durationHours * 60 * 60 * 1000);
      const sessionEnd = new Date(sessionStart.getTime() + durationMillis);
      const uid = `session-${session.id}@unipilot.ai`;

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${uid}`);
      lines.push(`DTSTAMP:${formatIcalDate(new Date())}`);
      lines.push(`DTSTART:${formatIcalDate(sessionStart)}`);
      lines.push(`DTEND:${formatIcalDate(sessionEnd)}`);
      lines.push(`SUMMARY:${escapeIcalText(`[STUDY] ${session.subject}: ${session.sessionTitle}`)}`);
      lines.push(
        `DESCRIPTION:${escapeIcalText(
          `Focus block for ${session.taskTitle}\\nDuration: ${session.durationHours}h\\nSubject: ${session.subject}\\nStatus: ${
            session.isCompleted ? 'Completed' : 'Pending'
          }`
        )}`
      );
      lines.push('STATUS:CONFIRMED');
      lines.push(`CATEGORIES:${escapeIcalText(session.subject)},STUDY`);
      lines.push('END:VEVENT');
    } catch (e) {
      // skip malformed date
    }
  }

  lines.push('END:VCALENDAR');

  const icalContent = lines.join('\r\n');
  const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `unipilot_academic_schedule.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
