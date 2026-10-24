import { ConfirmDialog } from './common/ConfirmDialog';
import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  RefreshCw,
  CheckCircle2,
  Circle,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  BookOpen,
  Play,
} from 'lucide-react';
import { Task, StudySession, StudentProfile } from '../types';

interface PlannerViewProps {
  tasks: Task[];
  sessions: StudySession[];
  profile: StudentProfile;
  onUpdateDailyHours: (hours: number) => void;
  onRegeneratePlan: (hours: number) => void;
  onToggleSession: (sessionId: string) => void;
  onOpenFocusTimerForSession?: (session: StudySession) => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  tasks,
  sessions,
  profile,
  onUpdateDailyHours,
  onRegeneratePlan,
  onToggleSession,
  onOpenFocusTimerForSession,
}) => {
  const [dailyHours, setDailyHours] = useState(profile.targetDailyHours);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [confirmRegen, setConfirmRegen] = useState(false);

  // Group sessions by date
  const now = new Date();
  const days: { dateStr: string; displayLabel: string; sessions: StudySession[] }[] = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const fullDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    days.push({
      dateStr,
      displayLabel: `${dayName}, ${fullDate}`,
      sessions: sessions.filter((s) => s.date === dateStr),
    });
  }

  // Work that is due within the 7-day planning window but doesn't fit in the daily budget
  const horizonMs = 7 * 24 * 3600 * 1000;
  const shortfalls = tasks
    .filter((t) => t.status !== 'completed')
    .map((t) => {
      const dueIn = new Date(t.deadline).getTime() - now.getTime();
      const planned = sessions.filter((x) => x.taskId === t.id).reduce((sum, x) => sum + x.durationHours, 0);
      return { task: t, dueIn, missing: Math.round((t.estimatedHours - planned) * 10) / 10 };
    })
    .filter((x) => x.dueIn >= 0 && x.dueIn <= horizonMs && x.missing > 0.1);
  const overdueUnplanned = tasks.filter((t) => t.status !== 'completed' && new Date(t.deadline).getTime() < now.getTime());

  const totalScheduledHours = sessions.reduce((sum, s) => sum + s.durationHours, 0);
  const completedHours = sessions
    .filter((s) => s.isCompleted)
    .reduce((sum, s) => sum + s.durationHours, 0);

  const pendingTasks = tasks.filter((t) => t.status !== 'completed');
  const totalPendingWorkload = pendingTasks.reduce((sum, t) => sum + t.estimatedHours, 0);

  const handleRegenerate = () => {
    setIsRegenerating(true);
    onUpdateDailyHours(dailyHours);
    onRegeneratePlan(dailyHours);
    setTimeout(() => {
      setIsRegenerating(false);
    }, 400);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <ConfirmDialog
        isOpen={confirmRegen}
        title="Replace your current study plan?"
        description="A new plan will be generated from your pending tasks and a daily budget of the hours you chose. Sessions you've already ticked off will be cleared."
        confirmLabel="Replace plan"
        onCancel={() => setConfirmRegen(false)}
        onConfirm={() => { setConfirmRegen(false); handleRegenerate(); }}
      />
      {(shortfalls.length > 0 || overdueUnplanned.length > 0) && (
        <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 space-y-2">
          <p className="font-bold">This plan can't cover everything before the deadlines.</p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            {shortfalls.map(({ task, missing }) => (
              <li key={task.id}>{task.subject}: {task.title} is short by about {missing}h before it's due.</li>
            ))}
            {overdueUnplanned.map((t) => (
              <li key={t.id}>{t.subject}: {t.title} is already overdue and isn't scheduled.</li>
            ))}
          </ul>
          <p className="text-xs">Options: raise your daily hours, ask for an extension, or reduce the scope of the task.</p>
        </div>
      )}
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Study Planner & Workload Allocation
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Bounded daily scheduling that partitions large tasks and guarantees zero sessions past deadlines.
          </p>
        </div>

        <button
          onClick={() => setConfirmRegen(true)}
          disabled={isRegenerating}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
          <span>Regenerate Study Plan</span>
        </button>
      </div>

      {/* Daily Capacity Slider & Invariants Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Slider Box */}
        <div className="md:col-span-1 bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Daily Study Capacity
            </span>
            <span className="text-sm font-mono font-bold text-indigo-600 tabular-nums">
              {dailyHours} hours / day
            </span>
          </div>

          <input
            type="range"
            min="1.0"
            max="8.0"
            step="0.5"
            value={dailyHours}
            onChange={(e) => setDailyHours(parseFloat(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>1.0h Light</span>
            <span>3.5h Recommended</span>
            <span>8.0h Heavy</span>
          </div>

          <p className="text-xs text-slate-500 pt-1 leading-relaxed">
            The planner uses this cap to prevent student fatigue and balance attention across courses.
          </p>
        </div>

        {/* Scheduling Invariants & Summary */}
        <div className="md:col-span-2 bg-white p-5 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Strict Scheduling Invariants</span>
            </h3>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>
                  <strong>Deadline Precedence:</strong> No study session is ever scheduled after its assignment's deadline date.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>
                  <strong>Workload Chunking:</strong> Assignments exceeding 2 hours are partitioned into 1.5–2.0h deep work blocks.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>
                  <strong>Capacity Ceiling:</strong> Daily scheduled study will never exceed your specified {dailyHours}h limit.
                </span>
              </li>
            </ul>
          </div>

          {/* Quick Stats Bar */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 flex-wrap gap-4">
            <div>
              <span>Scheduled this week: </span>
              <strong className="text-slate-900 font-mono tabular-nums">
                {totalScheduledHours} hours
              </strong>
            </div>
            <div>
              <span>Completed: </span>
              <strong className="text-emerald-600 font-mono tabular-nums">
                {completedHours} hours
              </strong>
            </div>
            <div>
              <span>Pending Task Workload: </span>
              <strong className="text-slate-900 font-mono tabular-nums">
                {totalPendingWorkload} hours
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Visual Schedule Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">
          7-Day Rolling Workload Distribution
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {days.map((day, idx) => {
            const dayTotalHours = day.sessions.reduce((sum, s) => sum + s.durationHours, 0);
            const isToday = idx === 0;

            return (
              <div
                key={day.dateStr}
                className={`bg-white rounded-lg border p-3 flex flex-col justify-between min-h-[220px] transition-colors ${
                  isToday
                    ? 'border-indigo-300 ring-1 ring-indigo-200'
                    : 'border-slate-200'
                }`}
              >
                {/* Day Header */}
                <div className="pb-2 border-b border-slate-100 mb-2">
                  <p
                    className={`text-xs font-semibold ${
                      isToday ? 'text-indigo-600' : 'text-slate-800'
                    }`}
                  >
                    {day.displayLabel.split(',')[0]}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {day.displayLabel.split(',')[1]}
                  </p>
                  <div className="text-[11px] text-slate-500 font-mono mt-1">
                    {dayTotalHours}h / {dailyHours}h
                  </div>
                </div>

                {/* Day Sessions List */}
                <div className="space-y-2 flex-1">
                  {day.sessions.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-[11px] text-slate-400 italic py-6 text-center">
                      Rest / Review
                    </div>
                  ) : (
                    day.sessions.map((sess) => (
                      <div
                        key={sess.id}
                        className={`p-2 rounded text-left border text-xs transition-colors group ${
                          sess.isCompleted
                            ? 'bg-slate-50 border-slate-200 text-slate-400'
                            : 'bg-slate-50/70 border-slate-200/90 text-slate-800 hover:border-indigo-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <button
                            onClick={() => onToggleSession(sess.id)}
                            className="mt-0.5 text-slate-400 hover:text-indigo-600 cursor-pointer shrink-0"
                          >
                            {sess.isCompleted ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Circle className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-[11px] font-semibold truncate leading-tight ${
                                sess.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {sess.sessionTitle}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {sess.subject} · {sess.durationHours}h
                            </p>
                          </div>
                          {onOpenFocusTimerForSession && !sess.isCompleted && (
                            <button
                              onClick={() => onOpenFocusTimerForSession(sess)}
                              className="text-slate-400 hover:text-indigo-600 p-0.5 transition-colors cursor-pointer"
                              title="Start Focus Timer for this session"
                            >
                              <Play className="w-3 h-3 fill-current" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Day Capacity Bar */}
                <div className="pt-2 mt-2 border-t border-slate-100">
                  <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-1 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (dayTotalHours / dailyHours) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
