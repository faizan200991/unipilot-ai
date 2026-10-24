import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Send,
  Zap,
  Clock,
  Sparkles,
  Download,
  Check,
  BarChart3,
  CalendarDays,
  Play,
  GraduationCap,
  Flame,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
} from 'recharts';
import { Task, StudySession, StudentProfile } from '../types';
import { formatDeadlineRelative } from '../utils/priority';
import { exportAcademicReportCsv } from '../utils/exportCsv';

interface DashboardViewProps {
  tasks: Task[];
  sessions: StudySession[];
  profile: StudentProfile;
  onOpenAddTask: () => void;
  onToggleTask: (taskId: string) => void;
  onToggleSession: (sessionId: string) => void;
  onNavigateToTasks: () => void;
  onNavigateToPlanner: () => void;
  onNavigateToAssistant: (initialQuestion?: string) => void;
  onNavigateToCalendar?: () => void;
  onNavigateToGrades?: () => void;
  onNavigateToRevision?: () => void;
  onOpenFocusTimer?: (title?: string, subject?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  sessions,
  profile,
  onOpenAddTask,
  onToggleTask,
  onToggleSession,
  onNavigateToTasks,
  onNavigateToPlanner,
  onNavigateToAssistant,
  onNavigateToCalendar,
  onNavigateToGrades,
  onNavigateToRevision,
  onOpenFocusTimer,
}) => {
  const [askInput, setAskInput] = useState('');
  const [isAutomating, setIsAutomating] = useState(false);
  const [auditResult, setAuditResult] = useState<string | null>(null);
  const [hasDownloaded, setHasDownloaded] = useState(false);

  // Recharts mini widget subject distribution
  const subjectHoursMap = new Map<string, number>();
  tasks.forEach((t) => {
    subjectHoursMap.set(t.subject, (subjectHoursMap.get(t.subject) || 0) + t.estimatedHours);
  });
  const CHART_COLORS = ['#4f46e5', '#0284c7', '#0d9488', '#d97706', '#8b5cf6'];
  const miniChartData = Array.from(subjectHoursMap.entries()).map(([name, hours], idx) => ({
    name,
    hours: Math.round(hours * 10) / 10,
    fill: CHART_COLORS[idx % CHART_COLORS.length],
  }));

  const handleDownloadReport = () => {
    exportAcademicReportCsv(tasks, sessions, profile);
    setHasDownloaded(true);
    setTimeout(() => setHasDownloaded(false), 2500);
  };

  const now = new Date();
  const pendingTasks = tasks.filter((t) => t.status !== 'completed');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  // Metrics calculation
  const overdueTasks = pendingTasks.filter(
    (t) => new Date(t.deadline).getTime() < now.getTime()
  );

  const dueSoonTasks = pendingTasks.filter((t) => {
    const diffHours = (new Date(t.deadline).getTime() - now.getTime()) / (1000 * 60 * 60);
    return diffHours >= 0 && diffHours <= 48;
  });

  // Today's date string YYYY-MM-DD
  const todayStr = now.toISOString().split('T')[0];
  const todaySessions = sessions.filter((s) => s.date === todayStr);
  const todayCompletedHours = todaySessions
    .filter((s) => s.isCompleted)
    .reduce((sum, s) => sum + s.durationHours, 0);
  const todayTotalHours = todaySessions.reduce((sum, s) => sum + s.durationHours, 0);

  // Short upcoming list (first 4 soonest pending tasks)
  const upcomingDeadlines = [...pendingTasks]
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askInput.trim()) return;
    onNavigateToAssistant(askInput.trim());
  };

  const handleRunDeadlineAudit = async () => {
    setIsAutomating(true);
    setAuditResult(null);

    try {
      const res = await fetch('/api/automation/n8n-trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentEmail: 'student@pacific.edu',
          tasks,
        }),
      });
      const data = await res.json();
      setAuditResult(
        `Audit complete: ${data.urgentTaskCount} urgent assignment(s) flagged for attention.`
      );
    } catch {
      // Local fallback simulation
      setAuditResult(
        `Audit complete: ${dueSoonTasks.length} assignment(s) due within 48h verified.`
      );
    } finally {
      setIsAutomating(false);
    }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* 1. Friendly Greeting & Core Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {greeting}, {profile.fullName.split(' ')[0]}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {profile.major} · {pendingTasks.length} pending assignment
            {pendingTasks.length === 1 ? '' : 's'} across your courses.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={handleDownloadReport}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            title="Download full academic backup report as CSV"
          >
            {hasDownloaded ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Report Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Download Report</span>
              </>
            )}
          </button>

          <button
            onClick={onOpenAddTask}
            className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            Add assignment
          </button>
        </div>
      </div>

      {/* 2. 4 Concise Top Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Due Soon */}
        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-xs space-y-1">
          <p className="text-xs font-medium text-slate-500">Due Soon (≤ 48h)</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {dueSoonTasks.length}
            </span>
            <span className="text-xs text-amber-600 font-medium">Attention needed</span>
          </div>
        </div>

        {/* Overdue */}
        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-xs space-y-1">
          <p className="text-xs font-medium text-slate-500">Overdue</p>
          <div className="flex items-baseline justify-between">
            <span
              className={`text-2xl font-bold font-mono tabular-nums ${
                overdueTasks.length > 0 ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {overdueTasks.length}
            </span>
            <span className="text-xs text-slate-500">
              {overdueTasks.length === 0 ? 'All caught up' : 'Needs triage'}
            </span>
          </div>
        </div>

        {/* Tasks Completed */}
        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-xs space-y-1">
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {completedTasks.length}
            </span>
            <span className="text-xs text-emerald-600 font-medium">
              {tasks.length > 0
                ? `${Math.round((completedTasks.length / tasks.length) * 100)}% done`
                : 'No tasks'}
            </span>
          </div>
        </div>

        {/* Daily Study Budget */}
        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-xs space-y-1">
          <p className="text-xs font-medium text-slate-500">Today's Target</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {todayCompletedHours}/{profile.targetDailyHours}h
            </span>
            <span className="text-xs text-slate-500">Budgeted</span>
          </div>
        </div>
      </div>

      {/* 3. Main Dashboard Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2/3): Upcoming Deadlines & Today's Plan */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section: Upcoming Deadlines */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Upcoming Deadlines
                </h3>
              </div>
              <button
                onClick={onNavigateToTasks}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <span>View all ({tasks.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                No pending assignments. Click "Add assignment" to add your next deliverable.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {upcomingDeadlines.map((task) => {
                  const deadlineDate = new Date(task.deadline);
                  const formattedDate = deadlineDate.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  });
                  const relativeStr = formatDeadlineRelative(task.deadline);

                  return (
                    <div
                      key={task.id}
                      className="py-3 flex items-start justify-between gap-4 group"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => onToggleTask(task.id)}
                          className="mt-0.5 text-slate-300 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <div>
                          <p className="text-sm font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {task.title}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                            <span className="font-semibold text-slate-700">
                              {task.subject}
                            </span>
                            <span>·</span>
                            <span>{task.estimatedHours}h estimated</span>
                            <span>·</span>
                            <span>Priority: {task.priority}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs font-medium text-slate-900 font-mono tabular-nums">
                          {relativeStr}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{formattedDate}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section: Today's Study Plan */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Today's Study Plan
                </h3>
              </div>
              <button
                onClick={onNavigateToPlanner}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <span>Adjust schedule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {todaySessions.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 space-y-2">
                <p>No study blocks scheduled for today yet.</p>
                <button
                  onClick={onNavigateToPlanner}
                  className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer"
                >
                  Generate 7-day schedule
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {todaySessions.map((session) => (
                  <div
                    key={session.id}
                    className={`p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                      session.isCompleted
                        ? 'bg-slate-50/60 border-slate-200/80 text-slate-400'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={session.isCompleted}
                        onChange={() => onToggleSession(session.id)}
                        className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                      />
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            session.isCompleted
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          }`}
                        >
                          {session.sessionTitle}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {session.subject} · {session.durationHours} hours block
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {onOpenFocusTimer && !session.isCompleted && (
                        <button
                          onClick={() => onOpenFocusTimer(session.sessionTitle, session.subject)}
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                          title="Start Focus Timer for this session"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      )}
                      <span className="text-xs font-mono font-medium text-slate-500 tabular-nums">
                        {session.durationHours}h
                      </span>
                    </div>
                  </div>
                ))}

                {/* Daily Progress Bar */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span>Today's Completion</span>
                    <span className="font-mono tabular-nums">
                      {todayCompletedHours}h of {todayTotalHours}h planned
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                      style={{
                        width: `${
                          todayTotalHours > 0
                            ? Math.min(100, (todayCompletedHours / todayTotalHours) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1/3): Quick Ask UniPilot & Automation audit */}
        <div className="space-y-6">
          {/* Quick Ask UniPilot */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-semibold text-slate-900">
                Ask UniPilot
              </h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Ask questions about your pending assignments, workload balance, or study pace.
            </p>

            <form onSubmit={handleQuickAsk} className="space-y-2">
              <div className="relative">
                <input
                  type="text"
                  value={askInput}
                  onChange={(e) => setAskInput(e.target.value)}
                  placeholder="e.g., What should I focus on next?"
                  className="w-full pl-3 pr-9 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!askInput.trim()}
                  className="absolute right-2 top-2 text-slate-400 hover:text-indigo-600 disabled:opacity-30 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-medium text-slate-400">Quick prompts:</p>
              <button
                onClick={() => onNavigateToAssistant('What should I prioritize today?')}
                className="w-full text-left text-xs text-slate-600 hover:text-indigo-600 py-1 transition-colors cursor-pointer"
              >
                → What should I prioritize today?
              </button>
              <button
                onClick={() => onNavigateToAssistant('Do I have any conflicting deadlines?')}
                className="w-full text-left text-xs text-slate-600 hover:text-indigo-600 py-1 transition-colors cursor-pointer"
              >
                → Do I have any conflicting deadlines?
              </button>
            </div>
          </div>

          {/* Deadline Automation Monitor (n8n integration simulation) */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Deadline Monitor
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500">n8n Workflow</span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              UniPilot includes an automated scheduled workflow that checks deadlines daily at 08:00 AM.
            </p>

            <button
              onClick={handleRunDeadlineAudit}
              disabled={isAutomating}
              className="w-full py-2 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isAutomating ? (
                <span>Auditing upcoming deadlines...</span>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-slate-600" />
                  <span>Run Deadline Check (n8n Audit)</span>
                </>
              )}
            </button>

            {auditResult && (
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 leading-relaxed font-mono">
                {auditResult}
              </div>
            )}
          </div>

          {/* Recharts Workload Distribution Widget */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Workload by Course
                </h3>
              </div>
              {onNavigateToCalendar && (
                <button
                  onClick={onNavigateToCalendar}
                  className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer flex items-center gap-1"
                >
                  <span>Analytics</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>

            {miniChartData.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No coursework loaded</p>
            ) : (
              <>
                <div className="h-36 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={miniChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={35}
                        outerRadius={55}
                        paddingAngle={3}
                        dataKey="hours"
                      >
                        {miniChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        formatter={(val: any, name: any, item: any) => [`${val}h`, item.payload.name]}
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '6px',
                          fontSize: '11px',
                          color: '#0f172a',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-100 text-[11px]">
                  {miniChartData.slice(0, 4).map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-slate-600">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
                        <span className="truncate font-medium text-slate-800">{item.name}</span>
                      </div>
                      <span className="font-mono text-slate-500 tabular-nums">{item.hours}h</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
