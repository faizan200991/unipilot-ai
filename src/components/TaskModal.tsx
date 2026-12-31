import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar, Clock, BookOpen, AlertCircle, Sparkles } from 'lucide-react';
import { Task, PriorityLevel } from '../types';
import { calculateTaskPriority } from '../utils/priority';
import { findDuplicateTasks } from '../utils/taskDuplicates';
import { handleDialogKeydown } from './common/dialogKeyboard';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onSave: (taskData: {
    id?: string;
    title: string;
    subject: string;
    deadline: string;
    estimatedHours: number;
    priority: PriorityLevel;
    notes?: string;
  }) => void;
  taskToEdit?: Task | null;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onSave,
  taskToEdit,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('CS 304');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('23:59');
  const [estimatedHours, setEstimatedHours] = useState(3.0);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [duplicateTasks, setDuplicateTasks] = useState<Task[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    titleRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      const focusableElements = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button, input, select, textarea, [tabindex]'
        ) ?? []
      ).filter(
        (element) =>
          element.tabIndex >= 0 &&
          !element.matches(':disabled') &&
          element.getAttribute('type') !== 'hidden' &&
          element.getClientRects().length > 0
      );

      handleDialogKeydown(event, {
        onEscape: () => onCloseRef.current(),
        focusableElements,
        activeElement: document.activeElement,
      });
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setSubject(taskToEdit.subject);
      const d = new Date(taskToEdit.deadline);
      setDeadlineDate(d.toISOString().split('T')[0]);
      setDeadlineTime(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      );
      setEstimatedHours(taskToEdit.estimatedHours);
      setNotes(taskToEdit.notes || '');
    } else {
      // Default to 4 days from now at 23:59
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 4);
      setTitle('');
      setSubject('CS 304');
      setDeadlineDate(defaultDate.toISOString().split('T')[0]);
      setDeadlineTime('23:59');
      setEstimatedHours(3.0);
      setNotes('');
    }
    setErrorMsg('');
    setDuplicateTasks([]);
  }, [taskToEdit, isOpen]);

  if (!isOpen) return null;

  // Calculate live priority preview
  const combinedIso = deadlineDate
    ? new Date(`${deadlineDate}T${deadlineTime || '23:59'}:00`).toISOString()
    : new Date().toISOString();

  const priorityCalc = calculateTaskPriority(combinedIso, estimatedHours);

  const saveTask = () => {
    onSave({
      id: taskToEdit?.id,
      title: title.trim(),
      subject: subject.trim().toUpperCase(),
      deadline: combinedIso,
      estimatedHours: Number(estimatedHours),
      priority: priorityCalc.priority,
      notes: notes.trim(),
    });

    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please enter an assignment or task title.');
      return;
    }
    if (!subject.trim()) {
      setErrorMsg('Please provide a course code or subject.');
      return;
    }
    if (!deadlineDate) {
      setErrorMsg('Please select a deadline date.');
      return;
    }
    if (estimatedHours <= 0) {
      setErrorMsg('Estimated effort must be greater than 0.');
      return;
    }

    const matches = findDuplicateTasks(
      { title: title.trim(), subject: subject.trim() },
      tasks,
      taskToEdit?.id
    );
    if (matches.length) {
      setDuplicateTasks(matches);
      return;
    }

    saveTask();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="bg-white rounded-xl border border-slate-200 shadow-lg max-w-lg w-full overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 id="task-modal-title" className="text-sm font-bold text-slate-900">
            {taskToEdit ? 'Edit Assignment' : 'Add New Assignment'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task dialog"
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {duplicateTasks.length > 0 && (
            <div
              role="alert"
              className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs space-y-2"
            >
              <p className="font-semibold">A matching task already exists:</p>
              <ul className="list-disc pl-4">
                {duplicateTasks.map((task) => (
                  <li key={task.id}>{task.title} ({task.subject})</li>
                ))}
              </ul>
              <p>You can still create this task. Existing tasks will not be changed.</p>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Assignment / Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              ref={titleRef}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDuplicateTasks([]);
              }}
              placeholder="e.g., Process Scheduler & Concurrency Lab"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Course Subject & Estimated Hours */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Course Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setDuplicateTasks([]);
                }}
                placeholder="e.g., CS 304"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Estimated Workload (Hours) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0.5"
                max="100"
                step="0.5"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(parseFloat(e.target.value) || 1)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Deadline Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Due Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Due Time</label>
              <input
                type="time"
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Notes / Rubric</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add key rubric requirements, submission format, or lecture references..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Live Heuristic Priority Preview */}
          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Calculated Priority:</span>
              <span
                className={`font-semibold ${
                  priorityCalc.priority === 'High'
                    ? 'text-amber-700'
                    : priorityCalc.priority === 'Medium'
                    ? 'text-blue-700'
                    : 'text-slate-600'
                }`}
              >
                {priorityCalc.priority} Priority
              </span>
            </div>
            <p className="text-[11px] text-slate-500">{priorityCalc.reason}</p>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            {duplicateTasks.length > 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => setDuplicateTasks([])}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Keep Editing
                </button>
                <button
                  type="button"
                  onClick={saveTask}
                  className="px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Create Anyway
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  {taskToEdit ? 'Save Changes' : 'Create Assignment'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
