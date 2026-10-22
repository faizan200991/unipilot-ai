import { Task, StudySession } from '../types';

export function generateClientStudySchedule(
  tasks: Task[],
  dailyAvailableHours: number = 3.5,
  startDateStr?: string
): StudySession[] {
  const pendingTasks = tasks.filter((t) => t.status !== 'completed' && t.estimatedHours > 0);

  // Sort by deadline ascending (earliest first)
  const sortedTasks = [...pendingTasks].sort((a, b) => {
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  const baseDate = startDateStr ? new Date(startDateStr) : new Date();
  baseDate.setHours(0, 0, 0, 0);

  // Prepare 7-day planning horizon
  const days: { dateStr: string; dateObj: Date; remainingHours: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    days.push({
      dateStr: d.toISOString().split('T')[0],
      dateObj: d,
      remainingHours: dailyAvailableHours,
    });
  }

  const sessions: StudySession[] = [];

  for (const task of sortedTasks) {
    const taskDeadline = new Date(task.deadline);
    let hoursRemaining = task.estimatedHours;
    const totalChunks = Math.max(1, Math.ceil(task.estimatedHours / 2.0));
    let chunkIndex = 1;

    for (const day of days) {
      if (hoursRemaining <= 0) break;

      // Rule: Do not schedule study sessions after task deadline!
      const endOfDay = new Date(day.dateObj);
      endOfDay.setHours(23, 59, 59, 999);
      if (endOfDay.getTime() > taskDeadline.getTime() + 1000 * 60 * 60) {
        // If the entire day is strictly after deadline, skip
        continue;
      }

      if (day.remainingHours >= 0.5) {
        const sessionHours = Math.min(2.0, hoursRemaining, day.remainingHours);
        const roundedHours = Math.round(sessionHours * 10) / 10;

        if (roundedHours >= 0.5) {
          const sessionTitle =
            totalChunks > 1
              ? `Block ${chunkIndex}/${totalChunks}: ${task.title}`
              : `Deep Work: ${task.title}`;

          sessions.push({
            id: `sess-${task.id}-${day.dateStr}-${chunkIndex}`,
            taskId: task.id,
            taskTitle: task.title,
            subject: task.subject,
            date: day.dateStr,
            durationHours: roundedHours,
            sessionTitle,
            isCompleted: false,
            orderIndex: sessions.length,
          });

          day.remainingHours = Math.max(0, Math.round((day.remainingHours - roundedHours) * 10) / 10);
          hoursRemaining = Math.max(0, Math.round((hoursRemaining - roundedHours) * 10) / 10);
          chunkIndex++;
        }
      }
    }
  }

  return sessions;
}
