import { Task, StudySession, CourseDocument, StudentProfile, CourseGrade, FlashcardDeck, FocusSessionLog } from '../types';
import { SAMPLE_PROFILE, getInitialTasks, SAMPLE_DOCUMENTS, SAMPLE_COURSE_GRADES, SAMPLE_FLASHCARD_DECKS, SAMPLE_FOCUS_LOGS } from './sampleData';
import { generateClientStudySchedule } from './planner';

const STORAGE_KEYS = {
  TASKS: 'unipilot_tasks_v1',
  SESSIONS: 'unipilot_study_sessions_v1',
  DOCUMENTS: 'unipilot_documents_v1',
  PROFILE: 'unipilot_profile_v1',
  GRADES: 'unipilot_course_grades_v1',
  FLASHCARDS: 'unipilot_flashcards_v1',
  FOCUS_LOGS: 'unipilot_focus_logs_v1',
  THEME: 'unipilot_theme_mode_v1',
};

export function loadProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed reading profile from storage', e);
  }
  return SAMPLE_PROFILE;
}

export function saveProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed saving profile', e);
  }
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed reading tasks from storage', e);
  }
  const initial = getInitialTasks();
  saveTasks(initial);
  return initial;
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed saving tasks', e);
  }
}

export function loadStudySessions(tasks: Task[], dailyHours: number = 3.5): StudySession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed reading sessions from storage', e);
  }
  const generated = generateClientStudySchedule(tasks, dailyHours);
  saveStudySessions(generated);
  return generated;
}

export function saveStudySessions(sessions: StudySession[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  } catch (e) {
    console.error('Failed saving sessions', e);
  }
}

export function loadCourseDocuments(): CourseDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed reading documents from storage', e);
  }
  saveCourseDocuments(SAMPLE_DOCUMENTS);
  return SAMPLE_DOCUMENTS;
}

export function saveCourseDocuments(documents: CourseDocument[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents));
  } catch (e) {
    console.error('Failed saving documents', e);
  }
}

// Grades Management
export function loadCourseGrades(): CourseGrade[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GRADES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed reading grades from storage', e);
  }
  saveCourseGrades(SAMPLE_COURSE_GRADES);
  return SAMPLE_COURSE_GRADES;
}

export function saveCourseGrades(grades: CourseGrade[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify(grades));
  } catch (e) {
    console.error('Failed saving grades', e);
  }
}

// Flashcards Management
export function loadFlashcardDecks(): FlashcardDeck[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FLASHCARDS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed reading flashcards from storage', e);
  }
  saveFlashcardDecks(SAMPLE_FLASHCARD_DECKS);
  return SAMPLE_FLASHCARD_DECKS;
}

export function saveFlashcardDecks(decks: FlashcardDeck[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(decks));
  } catch (e) {
    console.error('Failed saving flashcards', e);
  }
}

// Focus Session Logs Management
export function loadFocusLogs(): FocusSessionLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FOCUS_LOGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Failed reading focus logs from storage', e);
  }
  saveFocusLogs(SAMPLE_FOCUS_LOGS);
  return SAMPLE_FOCUS_LOGS;
}

export function saveFocusLogs(logs: FocusSessionLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FOCUS_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed saving focus logs', e);
  }
}

export function addFocusLog(log: Omit<FocusSessionLog, 'id' | 'completedAt'>): FocusSessionLog {
  const current = loadFocusLogs();
  const newLog: FocusSessionLog = {
    ...log,
    id: `flog-${Date.now()}`,
    completedAt: new Date().toISOString(),
  };
  const updated = [newLog, ...current];
  saveFocusLogs(updated);
  return newLog;
}

// Theme Mode Storage
export function loadThemeMode(): 'light' | 'dark' {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.THEME);
    if (raw === 'dark' || raw === 'light') return raw;
  } catch (e) {}
  return 'light';
}

export function saveThemeMode(mode: 'light' | 'dark'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, mode);
  } catch (e) {}
}

// Full Backup JSON
export function exportFullBackupJson(): void {
  const bundle = {
    version: 'unipilot_backup_v2',
    exportedAt: new Date().toISOString(),
    profile: loadProfile(),
    tasks: loadTasks(),
    sessions: loadStudySessions(loadTasks()),
    documents: loadCourseDocuments(),
    grades: loadCourseGrades(),
    flashcards: loadFlashcardDecks(),
    focusLogs: loadFocusLogs(),
  };

  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `UniPilot_Complete_Backup_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importFullBackupJson(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (data.profile) saveProfile(data.profile);
    if (data.tasks) saveTasks(data.tasks);
    if (data.sessions) saveStudySessions(data.sessions);
    if (data.documents) saveCourseDocuments(data.documents);
    if (data.grades) saveCourseGrades(data.grades);
    if (data.flashcards) saveFlashcardDecks(data.flashcards);
    if (data.focusLogs) saveFocusLogs(data.focusLogs);
    return true;
  } catch (err) {
    console.error('Failed importing backup', err);
    return false;
  }
}

export function resetToSampleData(): {
  tasks: Task[];
  sessions: StudySession[];
  documents: CourseDocument[];
  profile: StudentProfile;
  grades: CourseGrade[];
  flashcards: FlashcardDeck[];
  focusLogs: FocusSessionLog[];
} {
  const tasks = getInitialTasks();
  const profile = SAMPLE_PROFILE;
  const sessions = generateClientStudySchedule(tasks, profile.targetDailyHours);
  const documents = SAMPLE_DOCUMENTS;
  const grades = SAMPLE_COURSE_GRADES;
  const flashcards = SAMPLE_FLASHCARD_DECKS;
  const focusLogs = SAMPLE_FOCUS_LOGS;

  saveTasks(tasks);
  saveProfile(profile);
  saveStudySessions(sessions);
  saveCourseDocuments(documents);
  saveCourseGrades(grades);
  saveFlashcardDecks(flashcards);
  saveFocusLogs(focusLogs);

  return { tasks, sessions, documents, profile, grades, flashcards, focusLogs };
}
