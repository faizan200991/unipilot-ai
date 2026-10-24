import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  Info,
  Trash2,
  Edit2,
  Play,
  Sparkles,
  Award,
} from 'lucide-react';
import { Task, PriorityLevel, TaskStatus } from '../types';
import { formatDeadlineRelative, calculateTaskPriority } from '../utils/priority';
import { ConfirmDialog } from './common/ConfirmDialog';

interface TasksViewProps {
  tasks: Task[];
  onOpenAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleTask: (taskId: string) => void;
  onOpenFocusTimerForTask?: (task: Task) => void;
  onQuickAddTask?: (taskData: {
    title: string;
    subject: string;
    deadline: string;
    estimatedHours: number;
    priority: PriorityLevel;
    notes?: string;
  }) => void;
}

export function parseQuickTask(input: string, defaultSubject: string = 'CS 304'): {
  title: string;
  subject: string;
  deadline: string;
  estimatedHours: number;
  priority: PriorityLevel;
} {
  let text = input.trim();
  let subject = defaultSubject;
  let estimatedHours = 2.5;

  // Extract hours
  const hoursMatch = text.match(/(\d+(\.\d+)?)\s*(hours?|hrs?|h)\b/i);
  if (hoursMatch) {
    estimatedHours = parseFloat(hoursMatch[1]);
    text = text.replace(hoursMatch[0], '').trim();
  }

  // Extract course code
  const courseMatch = text.match(/\b([A-Z]{2,4}\s*\d{3})\b/i);
  if (courseMatch) {
    subject = courseMatch[1].toUpperCase().replace(/\s+/, ' ');
    text = text.replace(courseMatch[0], '').trim();
  }

  // Extract relative deadline
  const now = new Date();
  let deadline = new Date(now.getTime() + 48 * 3600 * 1000);

  if (/\btomorrow\b/i.test(text)) {
    deadline = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 23, 59);
    text = text.replace(/\btomorrow\b/i, '').trim();
  } else if (/\btoday\b/i.test(text)) {
    deadline = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59);
    text = text.replace(/\btoday\b/i, '').trim();
  } else {
    const inDaysMatch = text.match(/\bin\s*(\d+)\s*days?\b/i);
    if (inDaysMatch) {
      const days = parseInt(inDaysMatch[1], 10);
      deadline = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 23, 59);
      text = text.replace(inDaysMatch[0], '').trim();
    }
  }

  // Clean title
  text = text.replace(/^due\s+/i, '').replace(/\bdue\b/i, '').replace(/,/g, '').trim();
  const title = text || 'New Assignment';
  const priority = calculateTaskPriority(deadline.toISOString(), estimatedHours).priority;

  return {
    title,
    subject,
    deadline: deadline.toISOString(),
    estimatedHours,
    priority,
  };
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onOpenAddTask,
  onEditTask,
  onDeleteTask,
  onToggleTask,
  onOpenFocusTimerForTask,
  onQuickAddTask,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | PriorityLevel>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'hours' | 'priority'>('deadline');

  // Quick NLP Add Input State
  const [quickInput, setQuickInput] = useState('');
  const [taskPendingDelete, setTaskPendingDelete] = useState<Task | null>(null);

  // Extract distinct subjects
  const distinctSubjects = useMemo(() => {
    const subs = new Set<string>();
    tasks.forEach((t) => subs.add(t.subject));
    return Array.from(subs).sort();
  }, [tasks]);

  const parsedQuickDraft = useMemo(() => {
    if (!quickInput.trim()) return null;
    return parseQuickTask(quickInput, distinctSubjects[0] || 'CS 304');
  }, [quickInput, distinctSubjects]);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedQuickDraft || !onQuickAddTask) return;

    onQuickAddTask({
      title: parsedQuickDraft.title,
      subject: parsedQuickDraft.subject,
      deadline: parsedQuickDraft.deadline,
      estimatedHours: parsedQuickDraft.estimatedHours,
      priority: parsedQuickDraft.priority,
      notes: 'Added via Smart Quick-Add',
    });

    setQuickInput('');
  };

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        // Search
        if (
          searchQuery &&
          !t.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !t.subject.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !(t.notes || '').toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }

        // Status
        if (statusFilter !== 'all' && t.status !== statusFilter) {
          return false;
        }

        // Priority
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) {
          return false;
        }

        // Subject
        if (subjectFilter !== 'all' && t.subject !== subjectFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline') {
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        }
        if (sortBy === 'hours') {
          return b.estimatedHours - a.estimatedHours;
        }
        if (sortBy === 'priority') {
          const rank = { High: 3, Medium: 2, Low: 1 };
          return rank[b.priority] - rank[a.priority];
        }
        return 0;
      });
  }, [tasks, searchQuery, statusFilter, priorityFilter, subjectFilter, sortBy]);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <ConfirmDialog
        isOpen={taskPendingDelete !== null}
        title="Delete this task?"
        description={`"${taskPendingDelete?.title ?? ''}" and its planned study sessions will be removed. This can't be undone, but you can restore everything from a JSON backup.`}
        confirmLabel="Delete task"
        destructive
        onCancel={() => setTaskPendingDelete(null)}
        onConfirm={() => {
          if (taskPendingDelete) onDeleteTask(taskPendingDelete.id);
          setTaskPendingDelete(null);
        }}
      />
      {/* Header & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            My Tasks & Coursework
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Organize assignments, laboratory reports, and exam preparation.
          </p>
        </div>

        <button
          onClick={onOpenAddTask}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add assignment</span>
        </button>
      </div>

      {/* Smart Quick-Add Bar */}
      {onQuickAddTask && (
        <form
          onSubmit={handleQuickAddSubmit}
          className="bg-white rounded-lg border border-slate-200 p-3 shadow-xs space-y-2"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Quick add: e.g. CS 304 Multithreading Lab due in 3 days 4h"
              className="w-full text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!quickInput.trim()}
              className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors disabled:opacity-30 cursor-pointer whitespace-nowrap"
            >
              Add Task
            </button>
          </div>

          {parsedQuickDraft && (
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
              <span className="font-semibold text-slate-700">Preview:</span>
              <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-800 font-mono">
                {parsedQuickDraft.subject}
              </span>
              <span className="font-medium text-slate-900">{parsedQuickDraft.title}</span>
              <span>·</span>
              <span className="font-mono">{parsedQuickDraft.estimatedHours}h</span>
              <span>·</span>
              <span className="text-indigo-600">Priority: {parsedQuickDraft.priority}</span>
              <span className="text-slate-400 ml-auto">(Press Enter to save)</span>
            </div>
          )}
        </form>
      )}

      {/* Transparent Priority Explainer Callout */}
      <div className="p-4 bg-slate-100/70 border border-slate-200 rounded-lg flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
        <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-800">
            Deterministic Urgency Rules:{' '}
          </span>
          Priority is automatically calculated using deadline proximity and estimated workload:
          <span className="font-semibold text-slate-800"> High</span> (due within 72h or ≥8h
          effort within 5 days),
          <span className="font-semibold text-slate-800"> Medium</span> (due within 7 days),
          and <span className="font-semibold text-slate-800"> Low</span> (&gt;7 days).
          <span className="block mt-1 text-slate-500 italic">
            Priority is a workload scheduling heuristic designed to prevent cramming, not a
            prediction of academic performance.
          </span>
        </div>
      </div>

      {/* Interactive Controls Bar: Search, Status Segments, Dropdowns */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by assignment title, course code, or notes..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Interactive Status Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({tasks.length})
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'pending'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pending ({tasks.filter((t) => t.status === 'pending').length})
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === 'completed'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Completed ({tasks.filter((t) => t.status === 'completed').length})
            </button>
          </div>
        </div>

        {/* Secondary Filter Dropdowns & Sorter */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* Subject Filter */}
          <div className="flex items-center gap-1.5 text-slate-500">
            <span>Course:</span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="border border-slate-300 rounded-md px-2 py-1 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Courses</option>
              {distinctSubjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5 text-slate-500">
            <span>Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="border border-slate-300 rounded-md px-2 py-1 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="all">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 text-slate-500 ml-auto">
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="border border-slate-300 rounded-md px-2 py-1 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="deadline">Deadline (Soonest first)</option>
              <option value="hours">Workload (Longest first)</option>
              <option value="priority">Priority level</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs divide-y divide-slate-100">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-medium text-slate-700">No matching tasks found</p>
            <p className="text-xs text-slate-400">
              Try adjusting your search query or filters, or add a new assignment.
            </p>
            <button
              onClick={onOpenAddTask}
              className="px-3.5 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer"
            >
              Add assignment
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const deadlineDate = new Date(task.deadline);
            const relativeDeadline = formatDeadlineRelative(task.deadline);
            const formattedDate = deadlineDate.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            });

            return (
              <div
                key={task.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isCompleted ? 'bg-slate-50/50' : 'hover:bg-slate-50/60'
                }`}
              >
                {/* Checkbox and Task Information */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => onToggleTask(task.id)}
                    className="mt-0.5 text-slate-300 hover:text-indigo-600 transition-colors cursor-pointer shrink-0"
                    title={isCompleted ? 'Mark pending' : 'Mark completed'}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <h4
                        className={`text-sm font-semibold truncate ${
                          isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </h4>
                    </div>

                    {/* Metadata line */}
                    <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                      <span className="font-semibold text-slate-700">{task.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{task.estimatedHours}h effort</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          task.priority === 'High'
                            ? 'font-medium text-amber-700'
                            : 'font-normal text-slate-600'
                        }
                      >
                        Priority: {task.priority}
                      </span>
                      {task.gradeWeightPercent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-indigo-600 font-semibold flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            <span>{task.gradeWeightPercent}% of grade</span>
                          </span>
                        </>
                      )}
                      {isCompleted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-medium">Completed</span>
                        </>
                      )}
                    </div>

                    {task.notes && (
                      <p className="text-xs text-slate-500 line-clamp-1 pt-0.5">
                        {task.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Deadline & Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-8 sm:pl-0">
                  <div className="text-left sm:text-right">
                    <p
                      className={`text-xs font-semibold font-mono tabular-nums ${
                        relativeDeadline.startsWith('Overdue')
                          ? 'text-red-600'
                          : relativeDeadline.includes('hour')
                          ? 'text-amber-600'
                          : 'text-slate-800'
                      }`}
                    >
                      {relativeDeadline}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{formattedDate}</p>
                  </div>

                  {/* Focus on this task button */}
                  {onOpenFocusTimerForTask && !isCompleted && (
                    <button
                      onClick={() => onOpenFocusTimerForTask(task)}
                      className="px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer flex items-center gap-1"
                      title="Start Focus Timer for this assignment"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Focus</span>
                    </button>
                  )}

                  {/* Edit and Delete Actions */}
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => onEditTask(task)}
                      className="p-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                      title="Edit task"
                      aria-label={`Edit task: ${task.title}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setTaskPendingDelete(task)}
                      className="p-2.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                      title="Delete task"
                      aria-label={`Delete task: ${task.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
