export type PriorityLevel = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'pending' | 'completed';

export interface Task {
  id: string;
  title: string;
  subject: string;
  deadline: string; // ISO date string
  estimatedHours: number;
  priority: PriorityLevel;
  status: TaskStatus;
  notes?: string;
  gradeWeightPercent?: number; // e.g. 25% of course grade
  createdAt: string;
  updatedAt: string;
}

export interface ExamMilestone {
  id: string;
  subject: string;
  title: string;
  examDate: string; // ISO timestamp
  weightPercent?: number; // e.g. 30% of grade
  location?: string;
  revisionScheduled?: boolean;
}

export interface GradeItem {
  id: string;
  title: string;
  category: 'Assignment' | 'Quiz' | 'Midterm' | 'Project' | 'Final Exam' | 'Participation';
  weightPercent: number; // e.g. 25
  scoreReceived?: number; // e.g. 92 (out of 100) or undefined if upcoming
  scorePossible: number; // e.g. 100
  isCompleted: boolean;
  linkedTaskId?: string;
}

export interface CourseGrade {
  id: string;
  courseCode: string; // e.g. "CS 304"
  courseName: string; // e.g. "Operating Systems"
  credits: number; // e.g. 4
  targetGradePercent: number; // e.g. 90 (A-)
  items: GradeItem[];
}

export interface Flashcard {
  id: string;
  deckId: string;
  front: string; // Concept / Question
  back: string; // Answer / Code / Definition
  masteryLevel: 'learning' | 'reviewing' | 'mastered';
  lastReviewed?: string;
}

export interface FlashcardDeck {
  id: string;
  subject: string;
  title: string;
  description: string;
  cards: Flashcard[];
}

export interface FocusSessionLog {
  id: string;
  taskId?: string;
  taskTitle: string;
  subject: string;
  durationMinutes: number;
  completedAt: string;
  ambientSoundUsed?: string;
}

export interface WeeklyRetrospective {
  weekLabel: string;
  plannedHours: number;
  completedHours: number;
  completionRate: number;
  heavyStudyDaysCount: number;
  burnoutRisk: 'Low' | 'Moderate' | 'Elevated';
  recommendation: string;
}

export interface StudySession {
  id: string;
  taskId: string;
  taskTitle: string;
  subject: string;
  date: string; // YYYY-MM-DD
  durationHours: number;
  sessionTitle: string;
  isCompleted: boolean;
  orderIndex: number;
}

export interface CourseDocument {
  id: string;
  courseCode: string;
  documentTitle: string;
  fileName: string;
  rawText: string;
  extractedMetadata?: {
    courseCode?: string;
    courseName?: string;
    assignmentTitle?: string;
    dueDate?: string | null;
    estimatedWorkloadHours?: number | null;
    examDates?: string[];
    confidence?: 'high' | 'medium' | 'uncertain';
    extractionNotes?: string;
  };
  isReviewed: boolean;
  createdAt: string;
}

export interface StudentProfile {
  fullName: string;
  university: string;
  major: string;
  academicYear: string;
  targetDailyHours: number;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  university: string;
  major: string;
  academicYear: string;
  targetDailyHours: number;
  isDemo?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'student' | 'assistant';
  text: string;
  timestamp: string;
  isDemo?: boolean;
  suggestedAction?: {
    type: 'CREATE_TASK' | 'SCHEDULE_FOCUS' | 'OPEN_ADD_TASK_MODAL';
    label: string;
    data?: any;
  };
}

export interface DeadlineAlert {
  taskId: string;
  taskTitle: string;
  subject: string;
  deadline: string;
  severity: 'overdue' | 'critical_24h' | 'warning_48h' | 'upcoming_7d';
  hoursLeft: number;
  recommendedAction: string;
}
