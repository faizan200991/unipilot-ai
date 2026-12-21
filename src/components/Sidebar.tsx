import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  CalendarDays,
  FileText,
  MessageSquare,
  Sparkles,
  Info,
  Clock,
  LogOut,
  Home,
  GraduationCap,
  Flame,
  Play,
  Moon,
  Sun,
  Download,
} from 'lucide-react';
import { StudentProfile } from '../types';
import { exportFullBackupJson } from '../utils/storage';
import { UniPilotLogo } from './common/UniPilotLogo';

export type NavTab =
  | 'dashboard'
  | 'tasks'
  | 'planner'
  | 'calendar'
  | 'grades'
  | 'revision'
  | 'documents'
  | 'assistant';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  pendingTasksCount: number;
  profile: StudentProfile;
  onOpenStatusModal: () => void;
  onOpenFocusTimer?: () => void;
  onLogout?: () => void;
  onGoToHome?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  isOpen?: boolean; // mobile drawer state
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  pendingTasksCount,
  profile,
  onOpenStatusModal,
  onOpenFocusTimer,
  onLogout,
  onGoToHome,
  isDarkMode = false,
  onToggleDarkMode,
  isOpen = false,
  onClose,
}) => {
  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'tasks' as NavTab,
      label: 'My Tasks',
      icon: CheckSquare,
      badge: pendingTasksCount > 0 ? String(pendingTasksCount) : null,
    },
    {
      id: 'planner' as NavTab,
      label: 'Study Planner',
      icon: Calendar,
      badge: null,
    },
    {
      id: 'calendar' as NavTab,
      label: 'Time & Calendar',
      icon: CalendarDays,
      badge: null,
    },
    {
      id: 'grades' as NavTab,
      label: 'Grades & GPA',
      icon: GraduationCap,
      badge: '4.0',
    },
    {
      id: 'revision' as NavTab,
      label: 'Exam & Revision',
      icon: Flame,
      badge: null,
    },
    {
      id: 'documents' as NavTab,
      label: 'Course Documents',
      icon: FileText,
      badge: null,
    },
    {
      id: 'assistant' as NavTab,
      label: 'AI Assistant',
      icon: MessageSquare,
      badge: null,
    },
  ];

  return (
    <aside id="primary-navigation" aria-label="Primary" className={`w-64 border-r flex flex-col shrink-0 min-h-screen overflow-y-auto fixed inset-y-0 left-0 z-40 lg:static lg:translate-x-0 transition-transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} ${
      isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      {/* Brand Header */}
      <div className={`p-5 border-b flex items-center justify-between ${
        isDarkMode ? 'border-slate-800' : 'border-slate-100'
      }`}>
        <div className="flex items-center">
          <UniPilotLogo
            className="h-8"
            showTagline={true}
            theme={isDarkMode ? 'dark' : 'light'}
          />
        </div>

        {onToggleDarkMode && (
          <button
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Midnight Calm Mode'}
            className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-800/50 rounded transition-colors cursor-pointer"
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
        <p className="px-3 py-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          WORKSPACE
        </p>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { onSelectTab(item.id); onClose?.(); }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left cursor-pointer ${
                isActive
                  ? isDarkMode
                    ? 'bg-indigo-950/70 text-indigo-300 border border-indigo-800/50'
                    : 'bg-indigo-50/90 text-indigo-700'
                  : isDarkMode
                  ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? (isDarkMode ? 'text-indigo-400' : 'text-indigo-600') : 'text-slate-400'
                  }`}
                />
                <span className="whitespace-nowrap">{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Quick Launch Focus Mode Button */}
        {onOpenFocusTimer && (
          <div className="pt-3">
            <button
              onClick={onOpenFocusTimer}
              className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer ${
                isDarkMode
                  ? 'bg-indigo-900/40 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-700/50'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Deep Focus Mode</span>
            </button>
          </div>
        )}
      </nav>

      {/* Daily Target & Student Profile Footer */}
      <div className={`p-4 border-t space-y-3 ${
        isDarkMode ? 'border-slate-800 bg-slate-900/90' : 'border-slate-100 bg-slate-50/50'
      }`}>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Daily Budget</span>
          </div>
          <span className={`font-mono font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
            {profile.targetDailyHours}h / day
          </span>
        </div>

        <div className={`pt-2 border-t flex items-center justify-between ${
          isDarkMode ? 'border-slate-800' : 'border-slate-200/60'
        }`}>
          <div className="truncate flex-1 mr-2">
            <p className={`text-xs font-bold truncate ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>
              {profile.fullName}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {profile.major}
            </p>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => exportFullBackupJson()}
              title="Export Full JSON Backup"
              className="p-1.5 text-slate-400 hover:text-indigo-400 rounded transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onOpenStatusModal}
              title="System & Architecture Information"
              className="p-1.5 text-slate-400 hover:text-indigo-400 rounded transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
            {onLogout && (
              <button
                onClick={onLogout}
                title="Exit demo (resets workspace)"
                className="p-1.5 text-slate-400 hover:text-red-500 rounded transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {onGoToHome && (
          <button
            onClick={onGoToHome}
            className="w-full py-1 text-[11px] font-medium text-slate-400 hover:text-slate-300 flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <Home className="w-3 h-3" />
            <span>Landing Page</span>
          </button>
        )}
      </div>
    </aside>
  );
};
