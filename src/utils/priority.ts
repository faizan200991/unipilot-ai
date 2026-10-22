import { PriorityLevel } from '../types';

export function calculateTaskPriority(
  deadlineIso: string,
  estimatedHours: number = 2,
  gradeWeightPercent: number = 0
): {
  priority: PriorityLevel;
  score: number;
  reason: string;
} {
  const now = new Date();
  const deadline = new Date(deadlineIso);
  const diffHours = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (diffHours < 0) {
    return {
      priority: 'High',
      score: 100,
      reason: 'Past deadline. Immediate triage or extension discussion needed.',
    };
  }

  // Due within 72h, or heavy workload (>=8h within 120h), or high grade stakes (>=25% within 144h / 6 days)
  if (
    diffHours <= 72 ||
    (estimatedHours >= 8 && diffHours <= 120) ||
    (gradeWeightPercent >= 25 && diffHours <= 144)
  ) {
    const reasonDetail =
      gradeWeightPercent >= 25
        ? `High grade weight (${gradeWeightPercent}%) due in ${Math.round(diffHours / 24)}d.`
        : `Due in ${Math.round(diffHours)} hours (${estimatedHours}h effort).`;
    return {
      priority: 'High',
      score: 85,
      reason: `${reasonDetail} High focus required.`,
    };
  }

  // Due within 7 days (168 hours)
  if (diffHours <= 168) {
    return {
      priority: 'Medium',
      score: 55,
      reason: `Due in ${Math.round(diffHours / 24)} days. Needs regular study block scheduling.`,
    };
  }

  return {
    priority: 'Low',
    score: 25,
    reason: `Due in ${Math.round(diffHours / 24)} days. Queue for subsequent weeks.`,
  };
}

export function formatDeadlineRelative(deadlineIso: string): string {
  const now = new Date();
  const deadline = new Date(deadlineIso);
  const diffHours = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (diffHours < 0) {
    const overdueHours = Math.abs(Math.round(diffHours));
    if (overdueHours < 24) return `Overdue by ${overdueHours}h`;
    return `Overdue by ${Math.round(overdueHours / 24)}d`;
  }

  if (diffHours < 24) {
    const hours = Math.max(1, Math.round(diffHours));
    return `Due in ${hours} hour${hours === 1 ? '' : 's'}`;
  }

  const days = Math.round(diffHours / 24);
  return `Due in ${days} day${days === 1 ? '' : 's'}`;
}
