import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  Circle,
  AlertCircle,
  Plus,
  BookOpen,
} from 'lucide-react';
import { Task, StudySession } from '../../types';
import { getKeyboardNavigationDate } from './calendarNavigation';

interface CalendarViewProps {
  tasks: Task[];
  sessions: StudySession[];
  onToggleTask: (taskId: string) => void;
  onToggleSession: (sessionId: string) => void;
  onOpenAddTaskForDate?: (dateStr: string) => void;
}

const formatDateKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  sessions,
  onToggleTask,
  onToggleSession,
  onOpenAddTaskForDate,
}) => {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(() => formatDateKey(new Date()));
  const [calendarMode, setCalendarMode] = useState<'month' | 'week'>('month');
  const dayButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const restoreDayFocus = useRef(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(formatDateKey(today));
  };

  useEffect(() => {
    if (restoreDayFocus.current) {
      dayButtonRefs.current[selectedDateStr]?.focus();
      restoreDayFocus.current = false;
    }
  }, [selectedDateStr]);

  const handleDayKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, dateStr: string) => {
    const navigationDate = getKeyboardNavigationDate(
      new Date(`${dateStr}T12:00:00`),
      event.key
    );
    if (!navigationDate) return;

    event.preventDefault();
    restoreDayFocus.current = true;
    setSelectedDateStr(formatDateKey(navigationDate));
    if (navigationDate.getFullYear() !== year || navigationDate.getMonth() !== month) {
      setCurrentDate(new Date(navigationDate.getFullYear(), navigationDate.getMonth(), 1));
    }
  };

  // Build grid days for Month view
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const calendarDays: Array<{
    dateStr: string;
    dayNum: number;
    isCurrentMonth: boolean;
    isToday: boolean;
  }> = [];

  const todayKey = formatDateKey(new Date());

  // Previous month trailing days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, daysInPrevMonth - i);
    calendarDays.push({
      dateStr: formatDateKey(d),
      dayNum: daysInPrevMonth - i,
      isCurrentMonth: false,
      isToday: formatDateKey(d) === todayKey,
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(year, month, i);
    calendarDays.push({
      dateStr: formatDateKey(d),
      dayNum: i,
      isCurrentMonth: true,
      isToday: formatDateKey(d) === todayKey,
    });
  }

  // Next month leading days to complete 35 or 42 cells
  const remainingCells = 35 - calendarDays.length > 0 ? 35 - calendarDays.length : 42 - calendarDays.length;
  for (let i = 1; i <= remainingCells; i++) {
    const d = new Date(year, month + 1, i);
    calendarDays.push({
      dateStr: formatDateKey(d),
      dayNum: i,
      isCurrentMonth: false,
      isToday: formatDateKey(d) === todayKey,
    });
  }

  const rovingDateStr = calendarDays.some((cell) => cell.dateStr === selectedDateStr)
    ? selectedDateStr
    : formatDateKey(new Date(year, month, 1));

  // Selected Day Items
  const selectedDayTasks = tasks.filter((t) => t.deadline.startsWith(selectedDateStr));
  const selectedDaySessions = sessions.filter((s) => s.date === selectedDateStr);

  return (
    <div className="space-y-6">
      {/* Calendar Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h3 aria-live="polite" className="text-base font-bold text-slate-900 tracking-tight">
            {monthNames[month]} {year}
          </h3>

          <button
            onClick={handleToday}
            className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
          >
            Today
          </button>
        </div>

        {/* View Segmented Switcher & Summary */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            <button
              onClick={() => setCalendarMode('month')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                calendarMode === 'month'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Month Grid
            </button>
            <button
              onClick={() => setCalendarMode('week')}
              className={`px-3 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                calendarMode === 'week'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7-Day Focus
            </button>
          </div>

          {onOpenAddTaskForDate && (
            <button
              onClick={() => onOpenAddTaskForDate(selectedDateStr)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add for Date</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid & Selected Day Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8/12): Month Grid / Week Focus */}
        <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
          {calendarMode === 'month' ? (
            <div>
              {/* Day of Week Header */}
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold text-slate-600 py-2.5">
                <span>Sun</span>
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
              </div>

              {/* Day Cells Grid */}
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                {calendarDays.map((cell) => {
                  const isSelected = cell.dateStr === selectedDateStr;
                  const dayDeadlines = tasks.filter((t) => t.deadline.startsWith(cell.dateStr));
                  const daySessions = sessions.filter((s) => s.date === cell.dateStr);
                  const dateLabel = new Date(`${cell.dateStr}T12:00:00`).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <button
                      key={cell.dateStr}
                      ref={(element) => { dayButtonRefs.current[cell.dateStr] = element; }}
                      onClick={() => setSelectedDateStr(cell.dateStr)}
                      onKeyDown={(event) => handleDayKeyDown(event, cell.dateStr)}
                      type="button"
                      aria-label={`${dateLabel}${dayDeadlines.length ? `, ${dayDeadlines.length} deadline${dayDeadlines.length === 1 ? '' : 's'}` : ''}${daySessions.length ? `, ${daySessions.length} study session${daySessions.length === 1 ? '' : 's'}` : ''}`}
                      aria-pressed={isSelected}
                      tabIndex={cell.dateStr === rovingDateStr ? 0 : -1}
                      className={`min-h-[92px] p-1.5 text-left transition-colors cursor-pointer flex flex-col justify-between focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600 ${
                        !cell.isCurrentMonth
                          ? 'bg-slate-50/40 text-slate-400'
                          : isSelected
                          ? 'bg-indigo-50/40 ring-2 ring-indigo-500 ring-inset'
                          : 'hover:bg-slate-50/80 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-mono font-medium rounded-full w-5 h-5 flex items-center justify-center ${
                            cell.isToday
                              ? 'bg-indigo-600 text-white font-bold'
                              : isSelected
                              ? 'text-indigo-700 font-bold'
                              : 'text-slate-700'
                          }`}
                        >
                          {cell.dayNum}
                        </span>

                        {dayDeadlines.length > 0 && (
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="Assignment Deadline" />
                        )}
                      </div>

                      {/* Badges / Micro Indicators */}
                      <div className="space-y-1 mt-1 flex-1 overflow-hidden">
                        {dayDeadlines.slice(0, 1).map((t) => (
                          <div
                            key={t.id}
                            className="text-[10px] bg-red-50 text-red-700 border border-red-200/60 rounded px-1 py-0.5 truncate font-medium"
                            title={`Due: ${t.subject} - ${t.title}`}
                          >
                            ⚠️ {t.subject} Due
                          </div>
                        ))}

                        {daySessions.slice(0, 1).map((s) => (
                          <div
                            key={s.id}
                            className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200/60 rounded px-1 py-0.5 truncate font-medium"
                            title={`${s.subject} · ${s.durationHours}h`}
                          >
                            📖 {s.subject} ({s.durationHours}h)
                          </div>
                        ))}

                        {dayDeadlines.length + daySessions.length > 2 && (
                          <div className="text-[9px] text-slate-400 font-mono text-center">
                            +{dayDeadlines.length + daySessions.length - 2} more
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* 7-Day Week Focus View */
            <div className="p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-700">7-Day Coursework Schedule</p>
              <div className="space-y-2">
                {Array.from({ length: 7 }).map((_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() + i);
                  const dKey = formatDateKey(d);
                  const dTasks = tasks.filter((t) => t.deadline.startsWith(dKey));
                  const dSessions = sessions.filter((s) => s.date === dKey);
                  const dayName = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'long' });

                  return (
                    <button
                      key={dKey}
                      onClick={() => setSelectedDateStr(dKey)}
                      type="button"
                      aria-label={`${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}, ${dTasks.length} deadline${dTasks.length === 1 ? '' : 's'}, ${dSessions.length} study session${dSessions.length === 1 ? '' : 's'}`}
                      aria-pressed={dKey === selectedDateStr}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                        dKey === selectedDateStr
                          ? 'border-indigo-600 bg-indigo-50/30 ring-1 ring-indigo-200'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 text-center">
                          <p className="text-xs font-bold text-slate-900">{d.getDate()}</p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            {d.toLocaleDateString('en-US', { month: 'short' })}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">{dayName}</p>
                          <p className="text-[11px] text-slate-500">
                            {dSessions.length} study block{dSessions.length === 1 ? '' : 's'} · {dTasks.length} deadline{dTasks.length === 1 ? '' : 's'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {dTasks.map((t) => (
                          <span
                            key={t.id}
                            className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded"
                          >
                            Due: {t.subject}
                          </span>
                        ))}
                        {dSessions.map((s) => (
                          <span
                            key={s.id}
                            className="text-[11px] font-mono text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded"
                          >
                            {s.durationHours}h {s.subject}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (4/12): Selected Date Inspector Panel */}
        <div className="lg:col-span-4 bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-5">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-mono text-slate-400 uppercase">Selected Day</p>
              <h4 className="text-sm font-bold text-slate-900">
                {new Date(`${selectedDateStr}T12:00:00`).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h4>
            </div>
            {selectedDateStr === todayKey && (
              <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded">
                Today
              </span>
            )}
          </div>

          {/* Section: Deadlines on this Date */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-red-600" />
              <span>Assignment Deadlines ({selectedDayTasks.length})</span>
            </span>

            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-1">
                No assignment submissions due on this date.
              </p>
            ) : (
              selectedDayTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 bg-red-50/50 border border-red-200/80 rounded-lg text-xs space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-600 cursor-pointer"
                    >
                      {task.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <div className="flex-1">
                      <p
                        className={`font-semibold ${
                          task.status === 'completed'
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {task.subject} · {task.estimatedHours}h effort
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Section: Study Sessions on this Date */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>Scheduled Study Blocks ({selectedDaySessions.length})</span>
            </span>

            {selectedDaySessions.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-1">
                No study sessions allocated for this date.
              </p>
            ) : (
              selectedDaySessions.map((sess) => (
                <div
                  key={sess.id}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => onToggleSession(sess.id)}
                      className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                    >
                      {sess.isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <div>
                      <p
                        className={`font-semibold leading-tight ${
                          sess.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {sess.sessionTitle}
                      </p>
                      <p className="text-[11px] text-slate-500">{sess.subject}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-600 font-semibold shrink-0">
                    {sess.durationHours}h
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
