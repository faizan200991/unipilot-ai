import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  BarChart3,
  Clock,
  Plus,
  Download,
} from 'lucide-react';
import { Task, StudySession, StudentProfile } from '../types';
import { CalendarView } from './analytics/CalendarView';
import { AcademicCharts } from './analytics/AcademicCharts';
import { exportAcademicReportCsv } from '../utils/exportCsv';

interface TimeManagementViewProps {
  tasks: Task[];
  sessions: StudySession[];
  profile: StudentProfile;
  onOpenAddTask: () => void;
  onToggleTask: (taskId: string) => void;
  onToggleSession: (sessionId: string) => void;
  onOpenAddTaskForDate?: (dateStr: string) => void;
}

export const TimeManagementView: React.FC<TimeManagementViewProps> = ({
  tasks,
  sessions,
  profile,
  onOpenAddTask,
  onToggleTask,
  onToggleSession,
  onOpenAddTaskForDate,
}) => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'analytics'>('calendar');

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      {/* View Header with Segmented Switcher & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Academic Time Management & Analytics
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Visualize workload distribution across courses, completion rates, and your monthly calendar schedule.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Segmented Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'calendar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Academic Calendar</span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'analytics'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Recharts Analytics</span>
            </button>
          </div>

          <button
            onClick={() => exportAcademicReportCsv(tasks, sessions, profile)}
            className="p-2 text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs transition-colors cursor-pointer"
            title="Download CSV Report"
          >
            <Download className="w-4 h-4 text-slate-500" />
          </button>

          <button
            onClick={onOpenAddTask}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add assignment</span>
          </button>
        </div>
      </div>

      {/* Main Content: Calendar vs Analytics */}
      {activeTab === 'calendar' ? (
        <CalendarView
          tasks={tasks}
          sessions={sessions}
          onToggleTask={onToggleTask}
          onToggleSession={onToggleSession}
          onOpenAddTaskForDate={onOpenAddTaskForDate}
        />
      ) : (
        <AcademicCharts
          tasks={tasks}
          sessions={sessions}
          profile={profile}
        />
      )}
    </div>
  );
};
