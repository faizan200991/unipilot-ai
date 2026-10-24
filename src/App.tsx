import React, { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { useToast } from './components/common/Toast';
import { Sidebar, NavTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TasksView } from './components/TasksView';
import { PlannerView } from './components/PlannerView';
import { DocumentsView } from './components/DocumentsView';
import { AssistantView } from './components/AssistantView';
import { TaskModal } from './components/TaskModal';
import { SystemStatusModal } from './components/SystemStatusModal';
import { TimeManagementView } from './components/TimeManagementView';
import { GradesView } from './components/grades/GradesView';
import { ExamRevisionView } from './components/revision/ExamRevisionView';
import { FocusTimerModal } from './components/focus/FocusTimerModal';
import { HeroLandingPage } from './components/auth/HeroLandingPage';
import { LoginView } from './components/auth/LoginView';
import { RegisterView } from './components/auth/RegisterView';
import {
  Task,
  StudySession,
  CourseDocument,
  StudentProfile,
  AuthUser,
  CourseGrade,
  FlashcardDeck,
  FocusSessionLog,
} from './types';
import {
  loadTasks,
  saveTasks,
  loadStudySessions,
  saveStudySessions,
  loadCourseDocuments,
  saveCourseDocuments,
  loadProfile,
  saveProfile,
  loadCourseGrades,
  saveCourseGrades,
  loadFlashcardDecks,
  saveFlashcardDecks,
  loadFocusLogs,
  addFocusLog,
  loadThemeMode,
  saveThemeMode,
  resetToSampleData,
} from './utils/storage';
import { generateClientStudySchedule } from './utils/planner';
import { getActiveUser, setActiveUser, DEMO_USER, logoutStudent } from './utils/auth';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(getActiveUser());
  const [appMode, setAppMode] = useState<'landing' | 'login' | 'register' | 'workspace'>(
    getActiveUser() ? 'workspace' : 'landing'
  );

  const toast = useToast();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [documents, setDocuments] = useState<CourseDocument[]>([]);
  const [grades, setGrades] = useState<CourseGrade[]>([]);
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [focusLogs, setFocusLogs] = useState<FocusSessionLog[]>([]);
  const [profile, setProfile] = useState<StudentProfile>(loadProfile());
  const [isDarkMode, setIsDarkMode] = useState<boolean>(loadThemeMode() === 'dark');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [assistantInitialQuestion, setAssistantInitialQuestion] = useState<string | undefined>(
    undefined
  );

  // Focus Timer Modal State
  const [focusModal, setFocusModal] = useState<{
    isOpen: boolean;
    sessionTitle: string;
    subject: string;
    durationMinutes: number;
    taskId?: string;
  }>({
    isOpen: false,
    sessionTitle: 'Deep Work Block',
    subject: 'Academic Session',
    durationMinutes: 25,
  });

  // Health and AI mode
  const [isAiDemo, setIsAiDemo] = useState(true);

  // Initialize state from storage and check health
  useEffect(() => {
    const loadedTasks = loadTasks();
    const loadedProfile = loadProfile();
    const loadedSessions = loadStudySessions(loadedTasks, loadedProfile.targetDailyHours);
    const loadedDocs = loadCourseDocuments();
    const loadedGrades = loadCourseGrades();
    const loadedDecks = loadFlashcardDecks();
    const loadedLogs = loadFocusLogs();

    setTasks(loadedTasks);
    setProfile(loadedProfile);
    setSessions(loadedSessions);
    setDocuments(loadedDocs);
    setGrades(loadedGrades);
    setDecks(loadedDecks);
    setFocusLogs(loadedLogs);

    // Query backend health
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setIsAiDemo(!data.geminiConfigured);
      })
      .catch(() => {
        setIsAiDemo(true);
      });
  }, []);

  // Update profile if current user exists
  useEffect(() => {
    if (currentUser) {
      const p: StudentProfile = {
        fullName: currentUser.fullName,
        university: currentUser.university,
        major: currentUser.major,
        academicYear: currentUser.academicYear,
        targetDailyHours: currentUser.targetDailyHours,
      };
      setProfile(p);
      saveProfile(p);
    }
  }, [currentUser]);

  // Auth Handlers
  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setActiveUser(user);
    setAppMode('workspace');
  };

  const handleRegisterSuccess = (user: AuthUser, seedData: boolean) => {
    setCurrentUser(user);
    setActiveUser(user);

    if (seedData) {
      const sample = resetToSampleData();
      setTasks(sample.tasks);
      setSessions(sample.sessions);
      setDocuments(sample.documents);
      setGrades(sample.grades);
      setDecks(sample.flashcards);
      setFocusLogs(sample.focusLogs);
    } else {
      setTasks([]);
      saveTasks([]);
      setSessions([]);
      saveStudySessions([]);
    }

    setAppMode('workspace');
  };

  const handleLogout = () => {
    logoutStudent();
    setCurrentUser(null);
    setAppMode('landing');
  };

  const handleExploreDemo = () => {
    setCurrentUser(DEMO_USER);
    setActiveUser(DEMO_USER);
    setAppMode('workspace');
  };

  // Sync tasks changes
  const updateTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    saveTasks(newTasks);
  };

  // Sync study sessions
  const updateSessions = (newSessions: StudySession[]) => {
    setSessions(newSessions);
    saveStudySessions(newSessions);
  };

  // Sync grades
  const updateGrades = (newGrades: CourseGrade[]) => {
    setGrades(newGrades);
    saveCourseGrades(newGrades);
  };

  // Sync decks
  const updateDecks = (newDecks: FlashcardDeck[]) => {
    setDecks(newDecks);
    saveFlashcardDecks(newDecks);
  };

  // Dark mode toggle
  const handleToggleDarkMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    saveThemeMode(next ? 'dark' : 'light');
  };

  // Task operations
  const handleSaveTask = (taskData: {
    id?: string;
    title: string;
    subject: string;
    deadline: string;
    estimatedHours: number;
    priority: any;
    notes?: string;
    gradeWeightPercent?: number;
  }) => {
    const nowIso = new Date().toISOString();

    if (taskData.id) {
      // Editing existing task
      const updated = tasks.map((t) =>
        t.id === taskData.id
          ? {
              ...t,
              title: taskData.title,
              subject: taskData.subject,
              deadline: taskData.deadline,
              estimatedHours: taskData.estimatedHours,
              priority: taskData.priority,
              notes: taskData.notes,
              gradeWeightPercent: taskData.gradeWeightPercent,
              updatedAt: nowIso,
            }
          : t
      );
      updateTasks(updated);

      // Re-schedule
      const newSessions = generateClientStudySchedule(updated, profile.targetDailyHours);
      updateSessions(newSessions);
      toast.success(`Updated "${taskData.title}" and refreshed your study plan.`);
    } else {
      // Creating new task
      const newTask: Task = {
        id: `task-${Date.now()}`,
        title: taskData.title,
        subject: taskData.subject,
        deadline: taskData.deadline,
        estimatedHours: taskData.estimatedHours,
        priority: taskData.priority,
        status: 'pending',
        notes: taskData.notes,
        gradeWeightPercent: taskData.gradeWeightPercent,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const updated = [newTask, ...tasks];
      updateTasks(updated);

      // Update study schedule
      const newSessions = generateClientStudySchedule(updated, profile.targetDailyHours);
      updateSessions(newSessions);
      toast.success(`Added "${taskData.title}" to My Tasks.`);
    }
  };

  const handleToggleTask = (taskId: string) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        const nextStatus = t.status === 'completed' ? 'pending' : 'completed';
        return {
          ...t,
          status: nextStatus as any,
          updatedAt: new Date().toISOString(),
        };
      }
      return t;
    });

    updateTasks(updated);
    const newSessions = generateClientStudySchedule(updated, profile.targetDailyHours);
    updateSessions(newSessions);
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = tasks.filter((t) => t.id !== taskId);
    updateTasks(updated);

    const updatedSessions = sessions.filter((s) => s.taskId !== taskId);
    updateSessions(updatedSessions);
    toast.success('Task deleted along with its study sessions.');
  };

  const handleToggleSession = (sessionId: string) => {
    const updated = sessions.map((s) =>
      s.id === sessionId ? { ...s, isCompleted: !s.isCompleted } : s
    );
    updateSessions(updated);
  };

  const handleUpdateDailyHours = (hours: number) => {
    const updatedProfile = { ...profile, targetDailyHours: hours };
    setProfile(updatedProfile);
    saveProfile(updatedProfile);
  };

  const handleRegeneratePlan = (hours: number) => {
    const newSessions = generateClientStudySchedule(tasks, hours);
    updateSessions(newSessions);
  };

  const handleResetSampleData = () => {
    const reset = resetToSampleData();
    setTasks(reset.tasks);
    setProfile(reset.profile);
    setSessions(reset.sessions);
    setDocuments(reset.documents);
    setGrades(reset.grades);
    setDecks(reset.flashcards);
    setFocusLogs(reset.focusLogs);
  };

  const handleNavigateToAssistantWithPrompt = (prompt?: string) => {
    setAssistantInitialQuestion(prompt);
    setCurrentTab('assistant');
  };

  // Launch Focus Timer
  const handleOpenFocusTimer = (
    title: string = 'Deep Focus Block',
    subject: string = 'Academic Study',
    duration: number = 25,
    taskId?: string
  ) => {
    setFocusModal({
      isOpen: true,
      sessionTitle: title,
      subject,
      durationMinutes: duration,
      taskId,
    });
  };

  const handleCompleteFocusSession = () => {
    const newLog = addFocusLog({
      taskId: focusModal.taskId,
      taskTitle: focusModal.sessionTitle,
      subject: focusModal.subject,
      durationMinutes: focusModal.durationMinutes,
      ambientSoundUsed: 'rain',
    });
    setFocusLogs((prev) => [newLog, ...prev]);
  };

  // --- ROUTING MODES ---
  if (appMode === 'landing') {
    return (
      <HeroLandingPage
        onGoToLogin={() => setAppMode('login')}
        onGoToRegister={() => setAppMode('register')}
        onExploreDemo={handleExploreDemo}
      />
    );
  }

  if (appMode === 'login') {
    return (
      <LoginView
        onLoginSuccess={handleLoginSuccess}
        onGoToRegister={() => setAppMode('register')}
        onGoToHome={() => setAppMode('landing')}
      />
    );
  }

  if (appMode === 'register') {
    return (
      <RegisterView
        onRegisterSuccess={handleRegisterSuccess}
        onGoToLogin={() => setAppMode('login')}
        onGoToHome={() => setAppMode('landing')}
      />
    );
  }

  // Workspace Mode (Authenticated Student Dashboard)
  return (
    <div className={`flex min-h-screen font-sans transition-colors ${
      isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* 1. Sidebar Navigation (Left) */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        pendingTasksCount={tasks.filter((t) => t.status !== 'completed').length}
        profile={profile}
        onOpenStatusModal={() => setIsStatusModalOpen(true)}
        onOpenFocusTimer={() => handleOpenFocusTimer('Active Study Session', 'General Study', 25)}
        onLogout={handleLogout}
        onGoToHome={() => setAppMode('landing')}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      {mobileNavOpen && (
        <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={() => setMobileNavOpen(false)} aria-hidden="true" />
      )}

      {/* 2. Main Content Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className={`lg:hidden sticky top-0 z-20 flex items-center gap-3 px-3 py-2 border-b ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            aria-controls="primary-navigation"
            aria-expanded={mobileNavOpen}
            className="min-h-11 min-w-11 flex items-center justify-center rounded-lg hover:bg-slate-100/20 cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="text-sm font-bold">UniPilot AI</span>
        </header>
        <main className="flex-1 overflow-y-auto">
          {currentTab === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              sessions={sessions}
              profile={profile}
              onOpenAddTask={() => {
                setTaskToEdit(null);
                setIsTaskModalOpen(true);
              }}
              onToggleTask={handleToggleTask}
              onToggleSession={handleToggleSession}
              onNavigateToTasks={() => setCurrentTab('tasks')}
              onNavigateToPlanner={() => setCurrentTab('planner')}
              onNavigateToAssistant={handleNavigateToAssistantWithPrompt}
              onNavigateToCalendar={() => setCurrentTab('calendar')}
              onNavigateToGrades={() => setCurrentTab('grades')}
              onNavigateToRevision={() => setCurrentTab('revision')}
              onOpenFocusTimer={(title, subject) => handleOpenFocusTimer(title, subject, 25)}
            />
          )}

          {currentTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              onOpenAddTask={() => {
                setTaskToEdit(null);
                setIsTaskModalOpen(true);
              }}
              onEditTask={(task) => {
                setTaskToEdit(task);
                setIsTaskModalOpen(true);
              }}
              onDeleteTask={handleDeleteTask}
              onToggleTask={handleToggleTask}
              onOpenFocusTimerForTask={(task) =>
                handleOpenFocusTimer(task.title, task.subject, Math.min(60, Math.round(task.estimatedHours * 30)), task.id)
              }
              onQuickAddTask={handleSaveTask}
            />
          )}

          {currentTab === 'planner' && (
            <PlannerView
              tasks={tasks}
              sessions={sessions}
              profile={profile}
              onUpdateDailyHours={handleUpdateDailyHours}
              onRegeneratePlan={handleRegeneratePlan}
              onToggleSession={handleToggleSession}
              onOpenFocusTimerForSession={(session) =>
                handleOpenFocusTimer(session.sessionTitle, session.subject, Math.round(session.durationHours * 60), session.taskId)
              }
            />
          )}

          {currentTab === 'calendar' && (
            <TimeManagementView
              tasks={tasks}
              sessions={sessions}
              profile={profile}
              onOpenAddTask={() => {
                setTaskToEdit(null);
                setIsTaskModalOpen(true);
              }}
              onToggleTask={handleToggleTask}
              onToggleSession={handleToggleSession}
              onOpenAddTaskForDate={(dateStr) => {
                setTaskToEdit({
                  id: '',
                  title: '',
                  subject: 'CS 304',
                  deadline: `${dateStr}T23:59:00Z`,
                  estimatedHours: 3,
                  priority: 'Medium',
                  status: 'pending',
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                });
                setIsTaskModalOpen(true);
              }}
            />
          )}

          {currentTab === 'grades' && (
            <GradesView
              grades={grades}
              tasks={tasks}
              onUpdateGrades={updateGrades}
            />
          )}

          {currentTab === 'revision' && (
            <ExamRevisionView
              decks={decks}
              tasks={tasks}
              onUpdateDecks={updateDecks}
              onAddRevisionTask={(taskDraft) => handleSaveTask(taskDraft)}
            />
          )}

          {currentTab === 'documents' && (
            <DocumentsView
              documents={documents}
              onSaveDocument={(doc) => {
                const updated = [doc, ...documents.filter((d) => d.id !== doc.id)];
                setDocuments(updated);
                saveCourseDocuments(updated);
              }}
              onAddTaskFromDocument={(taskDraft) => {
                handleSaveTask(taskDraft);
              }}
            />
          )}

          {currentTab === 'assistant' && (
            <AssistantView
              tasks={tasks}
              sessions={sessions}
              profile={profile}
              initialQuestion={assistantInitialQuestion}
              onAddTask={handleSaveTask}
              onNavigateToPlanner={() => setCurrentTab('planner')}
              isAiDemo={isAiDemo}
            />
          )}
        </main>
      </div>

      {/* Task Creation / Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
      />

      {/* System Status / Architecture Modal */}
      <SystemStatusModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        isAiDemo={isAiDemo}
        onResetSampleData={handleResetSampleData}
        tasks={tasks}
        sessions={sessions}
        profile={profile}
      />

      {/* Deep Focus & Pomodoro Timer Modal */}
      <FocusTimerModal
        isOpen={focusModal.isOpen}
        onClose={() => setFocusModal((prev) => ({ ...prev, isOpen: false }))}
        sessionTitle={focusModal.sessionTitle}
        subject={focusModal.subject}
        defaultDurationMinutes={focusModal.durationMinutes}
        onCompleteSession={handleCompleteFocusSession}
      />
    </div>
  );
}
