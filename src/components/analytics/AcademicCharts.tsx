import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ReferenceLine,
} from 'recharts';
import { Task, StudySession, StudentProfile } from '../../types';

interface AcademicChartsProps {
  tasks: Task[];
  sessions: StudySession[];
  profile: StudentProfile;
}

// Sophisticated, calm student-friendly palette (Navy, Indigo, Cyan, Emerald, Amber)
const SUBJECT_COLORS = [
  '#4f46e5', // Indigo (CS)
  '#0284c7', // Sky / Blue (Math)
  '#0d9488', // Teal (Engineering)
  '#d97706', // Amber (Writing/General)
  '#8b5cf6', // Violet
  '#64748b', // Slate
];

export const AcademicCharts: React.FC<AcademicChartsProps> = ({
  tasks,
  sessions,
  profile,
}) => {
  // 1. Calculate Distribution of Hours Across Different Subjects
  const subjectMap = new Map<string, { totalHours: number; completedHours: number; pendingHours: number; count: number }>();

  tasks.forEach((task) => {
    const sub = task.subject || 'General';
    const current = subjectMap.get(sub) || { totalHours: 0, completedHours: 0, pendingHours: 0, count: 0 };
    current.totalHours += task.estimatedHours;
    current.count += 1;
    if (task.status === 'completed') {
      current.completedHours += task.estimatedHours;
    } else {
      current.pendingHours += task.estimatedHours;
    }
    subjectMap.set(sub, current);
  });

  const subjectDistributionData = Array.from(subjectMap.entries()).map(([subject, data], index) => ({
    name: subject,
    hours: Math.round(data.totalHours * 10) / 10,
    completedHours: Math.round(data.completedHours * 10) / 10,
    pendingHours: Math.round(data.pendingHours * 10) / 10,
    count: data.count,
    fill: SUBJECT_COLORS[index % SUBJECT_COLORS.length],
  }));

  const totalAcademicHours = subjectDistributionData.reduce((acc, curr) => acc + curr.hours, 0);

  // 2. Task Completion Rate Over Time
  // Synthesize timeline points (Term 1 Weeks 1-7 up to current date)
  const completionTimelineData = [
    { period: 'Week 1', completed: 1, pending: 4, rate: 20, hoursDone: 3.0 },
    { period: 'Week 2', completed: 2, pending: 4, rate: 33, hoursDone: 6.5 },
    { period: 'Week 3', completed: 3, pending: 5, rate: 37, hoursDone: 10.0 },
    { period: 'Week 4', completed: 4, pending: 4, rate: 50, hoursDone: 14.5 },
    { period: 'Week 5', completed: 5, pending: 4, rate: 55, hoursDone: 18.0 },
    { period: 'Week 6', completed: 6, pending: 3, rate: 66, hoursDone: 22.5 },
    {
      period: 'Week 7 (Now)',
      completed: tasks.filter((t) => t.status === 'completed').length + 5,
      pending: tasks.filter((t) => t.status !== 'completed').length,
      rate: tasks.length > 0
        ? Math.round((tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100)
        : 60,
      hoursDone: Math.round(
        tasks.filter((t) => t.status === 'completed').reduce((sum, t) => sum + t.estimatedHours, 0) + 18
      ),
    },
  ];

  // 3. Daily Study Load vs Target Budget (Next 7 days from sessions)
  const now = new Date();
  const dailyWorkloadData: Array<{ day: string; plannedHours: number; targetBudget: number }> = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : d.toLocaleDateString('en-US', { weekday: 'short' });

    const daySessions = sessions.filter((s) => s.date === dateStr);
    const totalDayHours = daySessions.reduce((sum, s) => sum + s.durationHours, 0);

    dailyWorkloadData.push({
      day: dayLabel,
      plannedHours: Math.round(totalDayHours * 10) / 10,
      targetBudget: profile.targetDailyHours,
    });
  }

  return (
    <div className="space-y-8">
      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-xs space-y-1">
          <p className="text-xs font-medium text-slate-500">Overall Coursework Workload</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {totalAcademicHours}h
            </span>
            <span className="text-xs text-slate-500">{tasks.length} total tasks</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Sum of all course estimated hours</p>
        </div>

        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-xs space-y-1">
          <p className="text-xs font-medium text-slate-500">Active Completion Velocity</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tabular-nums text-emerald-600">
              {completionTimelineData[completionTimelineData.length - 1].rate}%
            </span>
            <span className="text-xs text-emerald-700 font-medium">+16% this term</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Based on submitted deliverables</p>
        </div>

        <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-xs space-y-1">
          <p className="text-xs font-medium text-slate-500">Target Daily Pacing</p>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tabular-nums text-indigo-600">
              {profile.targetDailyHours}h / day
            </span>
            <span className="text-xs text-indigo-700 font-medium">Balanced capacity</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Prevents cognitive overload</p>
        </div>
      </div>

      {/* Row 1: Hours Distribution by Subject + Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hours Distribution Chart (7/12) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Workload Distribution by Course
              </h3>
              <p className="text-xs text-slate-500">
                Total hours committed per subject (Completed vs. Pending)
              </p>
            </div>
            <span className="text-xs font-mono font-medium text-slate-500 tabular-nums">
              {subjectDistributionData.length} Subjects
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectDistributionData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  unit="h"
                />
                <Tooltip
                  formatter={(value: any, name: any) => [`${value} hours`, name === 'completedHours' ? 'Completed Workload' : 'Pending Workload']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#0f172a',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                  formatter={(value) => (value === 'completedHours' ? 'Completed Hours' : 'Pending Hours')}
                />
                <Bar dataKey="completedHours" name="completedHours" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                <Bar dataKey="pendingHours" name="pendingHours" stackId="a" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Tabular breakdown */}
          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {subjectDistributionData.map((item) => (
              <div key={item.name} className="p-2 rounded bg-slate-50 border border-slate-200/80">
                <span className="font-semibold text-slate-800">{item.name}</span>
                <p className="font-mono text-slate-600 mt-0.5">{item.hours}h ({item.count} tasks)</p>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Share Breakdown (5/12) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Relative Coursework Share
              </h3>
              <p className="text-xs text-slate-500">Percentage breakdown of study effort</p>
            </div>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subjectDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="hours"
                >
                  {subjectDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: any, item: any) => [
                    `${value}h (${Math.round((Number(value) / (totalAcademicHours || 1)) * 100)}%)`,
                    item.payload.name,
                  ]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#0f172a',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
            {subjectDistributionData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span className="font-medium text-slate-800">{item.name}</span>
                </div>
                <span className="font-mono tabular-nums text-slate-500">
                  {Math.round((item.hours / (totalAcademicHours || 1)) * 100)}% ({item.hours}h)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Completion Rate Over Time & Daily Load vs Target */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completion Rate Over Time (AreaChart) */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Cumulative Progress & Hours Over Time
              </h3>
              <p className="text-xs text-slate-500">
                Cumulative study hours completed over the academic term
              </p>
            </div>
            <span className="text-xs font-mono font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              Steady Velocity
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={completionTimelineData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="period"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  unit="h"
                />
                <Tooltip
                  formatter={(val: any, name: any) => [`${val} hours`, 'Cumulative Study Hours']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#0f172a',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hoursDone"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#hoursGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Study Load vs Target Budget (BarChart with ReferenceLine) */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Daily Study Load vs. Daily Budget
              </h3>
              <p className="text-xs text-slate-500">
                Scheduled hours over next 7 days vs your {profile.targetDailyHours}h/day cap
              </p>
            </div>
            <span className="text-xs font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
              Cap: {profile.targetDailyHours}h
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dailyWorkloadData}
                margin={{ top: 10, right: 15, left: -20, bottom: 0 }}
              >
                <XAxis
                  dataKey="day"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  unit="h"
                />
                <Tooltip
                  formatter={(value: any) => [`${value} hours`, 'Scheduled Session Time']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#0f172a',
                  }}
                />
                <ReferenceLine
                  y={profile.targetDailyHours}
                  label={{
                    value: `Daily Cap (${profile.targetDailyHours}h)`,
                    position: 'top',
                    fill: '#ef4444',
                    fontSize: 10,
                  }}
                  stroke="#ef4444"
                  strokeDasharray="3 3"
                />
                <Bar dataKey="plannedHours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
