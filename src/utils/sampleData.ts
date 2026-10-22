import { Task, StudentProfile, CourseDocument, CourseGrade, FlashcardDeck, FocusSessionLog } from '../types';
import { calculateTaskPriority } from './priority';

export const SAMPLE_PROFILE: StudentProfile = {
  fullName: 'Alex Mercer',
  university: 'Pacific University',
  major: 'Computer Science & Mathematics',
  academicYear: 'Year 2, Term 1',
  targetDailyHours: 3.5,
};

// Generates relative dates for realistic deadlines based on today
export function getInitialTasks(): Task[] {
  const now = new Date();

  // Task 1: Due in 36 hours (High priority crunch)
  const d1 = new Date(now.getTime() + 36 * 60 * 60 * 1000);
  // Task 2: Due in 5 days (Medium priority)
  const d2 = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
  // Task 3: Due in 8 days (Low priority)
  const d3 = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000);
  // Task 4: Completed 2 days ago
  const d4 = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  // Task 5: Completed 5 days ago
  const d5 = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);

  const t1Priority = calculateTaskPriority(d1.toISOString(), 6.0).priority;
  const t2Priority = calculateTaskPriority(d2.toISOString(), 3.5).priority;
  const t3Priority = calculateTaskPriority(d3.toISOString(), 4.0).priority;

  return [
    {
      id: 'task-cs304-sched',
      title: 'Process Scheduler & Concurrency Lab',
      subject: 'CS 304',
      deadline: d1.toISOString(),
      estimatedHours: 6.0,
      priority: t1Priority,
      status: 'pending',
      gradeWeightPercent: 25,
      notes: 'Implement Round Robin and Priority Preemptive schedulers in C. Include performance benchmark graphs against Linux default.',
      createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: 'task-math215-ps4',
      title: 'Problem Set 4: Eigenvalues & Matrix Factorization',
      subject: 'MATH 215',
      deadline: d2.toISOString(),
      estimatedHours: 3.5,
      priority: t2Priority,
      status: 'pending',
      gradeWeightPercent: 15,
      notes: 'Problems 12-24 in Chapter 6. Include MATLAB/Python verification for singular value decomposition.',
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: 'task-swe240-arch',
      title: 'Architectural Analysis: Clean vs Microservices',
      subject: 'SWE 240',
      deadline: d3.toISOString(),
      estimatedHours: 4.0,
      priority: t3Priority,
      status: 'pending',
      gradeWeightPercent: 20,
      notes: 'Draft 1,500-word comparative case study evaluating fault tolerance and domain-driven design trade-offs.',
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: 'task-eng102-lit',
      title: 'Technical Proposal Annotated Bibliography',
      subject: 'ENG 102',
      deadline: d4.toISOString(),
      estimatedHours: 4.0,
      priority: 'Low',
      status: 'completed',
      gradeWeightPercent: 15,
      notes: 'Compiled 8 peer-reviewed ACM/IEEE sources with evaluation of algorithmic fairness.',
      createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: d4.toISOString(),
    },
    {
      id: 'task-cs304-mem',
      title: 'Virtual Memory & Page Table Walk Simulation',
      subject: 'CS 304',
      deadline: d5.toISOString(),
      estimatedHours: 5.0,
      priority: 'Medium',
      status: 'completed',
      gradeWeightPercent: 20,
      notes: 'Simulate TLB hit rates and multi-level page table traversals under varying working set sizes.',
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: d5.toISOString(),
    },
  ];
}

export const SAMPLE_EXAMS: Array<{
  id: string;
  subject: string;
  title: string;
  examDate: string;
  weightPercent: number;
  location: string;
  revisionScheduled?: boolean;
}> = [
  {
    id: 'exam-cs304-mid',
    subject: 'CS 304',
    title: 'Operating Systems Midterm Examination',
    examDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
    weightPercent: 30,
    location: 'Turing Hall 104',
    revisionScheduled: true,
  },
  {
    id: 'exam-math215-mid',
    subject: 'MATH 215',
    title: 'Linear Systems & Calculus Midterm',
    examDate: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000).toISOString(),
    weightPercent: 35,
    location: 'Science Building Auditorium B',
    revisionScheduled: false,
  },
];

export const SAMPLE_RETROSPECTIVE = {
  weekLabel: 'Week 7 Retrospective',
  plannedHours: 24.5,
  completedHours: 21.0,
  completionRate: 86,
  heavyStudyDaysCount: 4,
  burnoutRisk: 'Low' as const,
  recommendation: 'Your study pacing is stable with an 86% plan adherence. Take Saturday afternoon off to prevent cognitive fatigue before midterm week.',
};

export const SAMPLE_DOCUMENTS: CourseDocument[] = [
  {
    id: 'doc-cs304-brief',
    courseCode: 'CS 304',
    documentTitle: 'CS 304 Operating Systems: Project 2 Brief',
    fileName: 'CS304_Project_2_Scheduler.pdf',
    rawText: `PACIFIC UNIVERSITY - DEPARTMENT OF COMPUTER SCIENCE
CS 304: OPERATING SYSTEMS & SYSTEM PROGRAMMING
TERM 1 - PROJECT BRIEF #2: MULTITHREADED PROCESS SCHEDULER

Instructor: Dr. Marcus Vance
Course Code: CS304
Assignment Title: Multithreaded Process Scheduler & Concurrency Lab

Due Date: November 04, 2026 at 23:59 UTC
Estimated Workload: 6 hours effort expected.
Midterm Exam Date: November 18, 2026

DESCRIPTION:
In this project, students will construct a simulated CPU scheduler in C implementing three policies:
1. First-Come First-Served (FCFS)
2. Shortest Job Next (SJN)
3. Priority Preemptive with Aging

REQUIREMENTS:
- Clean C source code compiling with gcc -Wall -Wextra -pthread.
- Benchmark report comparing average turnaround time and waiting time.
- Submissions must be zipped and uploaded to the university portal before the specified deadline.`,
    extractedMetadata: {
      courseCode: 'CS304',
      courseName: 'CS 304: Operating Systems',
      assignmentTitle: 'Multithreaded Process Scheduler & Concurrency Lab',
      dueDate: '2026-11-04T23:59:00.000Z',
      estimatedWorkloadHours: 6.0,
      examDates: ['November 18, 2026'],
      confidence: 'high',
      extractionNotes: 'Detected explicit deadline (Nov 04, 2026 23:59), stated workload (6.0h), and midterm examination date.',
    },
    isReviewed: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'doc-math215-ps4',
    courseCode: 'MATH 215',
    documentTitle: 'MATH 215 Linear Algebra: Problem Set 4 Handout',
    fileName: 'MATH215_Problem_Set_4.txt',
    rawText: `FACULTY OF SCIENCE - DEPARTMENT OF MATHEMATICS
MATH 215: LINEAR ALGEBRA & MULTIVARIABLE ANALYSIS

Problem Set 4: Eigenvalues, Diagonalization & SVD
Instructor: Prof. Elena Rostova

Submission Deadline: November 12, 2026
Estimated Workload: 4 hours recommended effort.

Instructions:
Complete problems 1 through 7 on page 142. Handwritten solutions must be scanned as a single PDF.
All computations must demonstrate full algebraic steps. Code snippets for verification are welcome but optional.`,
    extractedMetadata: {
      courseCode: 'MATH215',
      courseName: 'MATH 215: Linear Algebra',
      assignmentTitle: 'Problem Set 4: Eigenvalues & Diagonalization',
      dueDate: '2026-11-12T23:59:00.000Z',
      estimatedWorkloadHours: 4.0,
      examDates: [],
      confidence: 'high',
      extractionNotes: 'Explicit submission date and workload found in problem set handout header.',
    },
    isReviewed: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'doc-bio110-guide',
    courseCode: 'BIO 110',
    documentTitle: 'BIO 110 Molecular Biology: Lab Report Guidelines',
    fileName: 'BIO110_Lab_Report_Guidelines.txt',
    rawText: `BIO 110: PRINCIPLES OF MOLECULAR CELL BIOLOGY
LAB REPORT GUIDELINES & RUBRIC

Term: Fall Session
Coordinator: Dr. Hannah Green

Deliverable: Formal Lab Report on Gel Electrophoresis & Restriction Digestion.
Estimated workload: 5 hours.

Note on submission:
The deadline will be announced on the course portal following the completion of Section B wet labs.
Do not submit until lab data is verified by your TA.`,
    extractedMetadata: {
      courseCode: 'BIO110',
      courseName: 'BIO 110: Molecular Cell Biology',
      assignmentTitle: 'Gel Electrophoresis Formal Lab Report',
      dueDate: null,
      estimatedWorkloadHours: 5.0,
      examDates: [],
      confidence: 'uncertain',
      extractionNotes: 'Due date is not yet announced. Date left null to avoid false scheduling. Student must confirm when announced.',
    },
    isReviewed: false,
    createdAt: new Date().toISOString(),
  },
];

export const SAMPLE_COURSE_GRADES: CourseGrade[] = [
  {
    id: 'grade-cs304',
    courseCode: 'CS 304',
    courseName: 'Operating Systems & System Programming',
    credits: 4,
    targetGradePercent: 90, // A- target
    items: [
      {
        id: 'gi-cs304-1',
        title: 'Project 1: Multithreaded Web Server',
        category: 'Project',
        weightPercent: 20,
        scoreReceived: 95,
        scorePossible: 100,
        isCompleted: true,
      },
      {
        id: 'gi-cs304-2',
        title: 'Virtual Memory & Page Table Walk Lab',
        category: 'Assignment',
        weightPercent: 15,
        scoreReceived: 88,
        scorePossible: 100,
        isCompleted: true,
        linkedTaskId: 'task-cs304-mem',
      },
      {
        id: 'gi-cs304-3',
        title: 'Process Scheduler & Concurrency Lab',
        category: 'Assignment',
        weightPercent: 15,
        scorePossible: 100,
        isCompleted: false,
        linkedTaskId: 'task-cs304-sched',
      },
      {
        id: 'gi-cs304-4',
        title: 'Midterm Examination',
        category: 'Midterm',
        weightPercent: 25,
        scorePossible: 100,
        isCompleted: false,
      },
      {
        id: 'gi-cs304-5',
        title: 'Final Comprehensive Exam',
        category: 'Final Exam',
        weightPercent: 25,
        scorePossible: 100,
        isCompleted: false,
      },
    ],
  },
  {
    id: 'grade-math215',
    courseCode: 'MATH 215',
    courseName: 'Linear Algebra & Multivariable Analysis',
    credits: 4,
    targetGradePercent: 88, // B+ target
    items: [
      {
        id: 'gi-math215-1',
        title: 'Problem Sets 1 - 3 (Combined)',
        category: 'Assignment',
        weightPercent: 20,
        scoreReceived: 92,
        scorePossible: 100,
        isCompleted: true,
      },
      {
        id: 'gi-math215-2',
        title: 'Problem Set 4: Eigenvalues & SVD',
        category: 'Assignment',
        weightPercent: 10,
        scorePossible: 100,
        isCompleted: false,
        linkedTaskId: 'task-math215-ps4',
      },
      {
        id: 'gi-math215-3',
        title: 'Midterm Exam 1: Vector Spaces & Bases',
        category: 'Midterm',
        weightPercent: 30,
        scoreReceived: 85,
        scorePossible: 100,
        isCompleted: true,
      },
      {
        id: 'gi-math215-4',
        title: 'Final Examination',
        category: 'Final Exam',
        weightPercent: 40,
        scorePossible: 100,
        isCompleted: false,
      },
    ],
  },
  {
    id: 'grade-swe240',
    courseCode: 'SWE 240',
    courseName: 'Software Architecture & Design Patterns',
    credits: 3,
    targetGradePercent: 92, // A target
    items: [
      {
        id: 'gi-swe240-1',
        title: 'Design Patterns Milestone 1',
        category: 'Project',
        weightPercent: 25,
        scoreReceived: 96,
        scorePossible: 100,
        isCompleted: true,
      },
      {
        id: 'gi-swe240-2',
        title: 'Architectural Analysis: Clean vs Microservices',
        category: 'Assignment',
        weightPercent: 20,
        scorePossible: 100,
        isCompleted: false,
        linkedTaskId: 'task-swe240-arch',
      },
      {
        id: 'gi-swe240-3',
        title: 'Team Architecture Capstone',
        category: 'Project',
        weightPercent: 35,
        scorePossible: 100,
        isCompleted: false,
      },
      {
        id: 'gi-swe240-4',
        title: 'Participation & Code Reviews',
        category: 'Participation',
        weightPercent: 20,
        scoreReceived: 94,
        scorePossible: 100,
        isCompleted: true,
      },
    ],
  },
  {
    id: 'grade-eng102',
    courseCode: 'ENG 102',
    courseName: 'Technical Writing & Communications',
    credits: 3,
    targetGradePercent: 90,
    items: [
      {
        id: 'gi-eng102-1',
        title: 'Annotated Bibliography',
        category: 'Assignment',
        weightPercent: 25,
        scoreReceived: 92,
        scorePossible: 100,
        isCompleted: true,
        linkedTaskId: 'task-eng102-lit',
      },
      {
        id: 'gi-eng102-2',
        title: 'Engineering Technical Proposal',
        category: 'Project',
        weightPercent: 45,
        scorePossible: 100,
        isCompleted: false,
      },
      {
        id: 'gi-eng102-3',
        title: 'Oral Presentation & Slide Deck',
        category: 'Participation',
        weightPercent: 30,
        scorePossible: 100,
        isCompleted: false,
      },
    ],
  },
];

export const SAMPLE_FLASHCARD_DECKS: FlashcardDeck[] = [
  {
    id: 'deck-cs304',
    subject: 'CS 304',
    title: 'Operating Systems & Concurrency High-Yield',
    description: 'Critical concepts for midterms: mutex vs semaphores, deadlock conditions, TLB and paging.',
    cards: [
      {
        id: 'fc-cs304-1',
        deckId: 'deck-cs304',
        front: 'What are Coffman\'s 4 necessary conditions for Deadlock?',
        back: '1. Mutual Exclusion\\n2. Hold and Wait\\n3. No Preemption\\n4. Circular Wait (Resource dependency cycle)',
        masteryLevel: 'mastered',
      },
      {
        id: 'fc-cs304-2',
        deckId: 'deck-cs304',
        front: 'What is the fundamental difference between a Mutex and a Counting Semaphore?',
        back: 'A Mutex is a binary lock with ownership semantics (only the thread that locked it can unlock it). A Counting Semaphore is a signaling mechanism with an integer counter (any thread can post/signal).',
        masteryLevel: 'reviewing',
      },
      {
        id: 'fc-cs304-3',
        deckId: 'deck-cs304',
        front: 'Explain Belady\'s Anomaly in page replacement.',
        back: 'The phenomenon where increasing the number of page frames results in an INCREASE in page faults. It affects FIFO, but does NOT affect stack-based algorithms like LRU or Optimal.',
        masteryLevel: 'learning',
      },
      {
        id: 'fc-cs304-4',
        deckId: 'deck-cs304',
        front: 'How does Multi-Level Feedback Queue (MLFQ) handle process aging?',
        back: 'To prevent starvation of CPU-bound jobs, MLFQ periodically boosts all processes to the highest-priority queue after a global time threshold, resetting their time quanta.',
        masteryLevel: 'reviewing',
      },
    ],
  },
  {
    id: 'deck-math215',
    subject: 'MATH 215',
    title: 'Linear Algebra & Singular Value Decomposition',
    description: 'Orthogonality, Graham-Schmidt, Eigenvalues, and SVD factorizations.',
    cards: [
      {
        id: 'fc-math215-1',
        deckId: 'deck-math215',
        front: 'What is the geometric meaning of Eigenvectors and Eigenvalues (A v = λ v)?',
        back: 'Under linear transformation A, an eigenvector v does not change direction; it is only scaled by the factor λ (its eigenvalue).',
        masteryLevel: 'mastered',
      },
      {
        id: 'fc-math215-2',
        deckId: 'deck-math215',
        front: 'What is the full SVD decomposition formula and what are each of the matrices?',
        back: 'A = U Σ V^T\\n- U: Orthogonal eigenvectors of A A^T (left singular vectors)\\n- Σ: Diagonal rectangular matrix of singular values σ_i = sqrt(λ_i)\\n- V: Orthogonal eigenvectors of A^T A (right singular vectors)',
        masteryLevel: 'learning',
      },
      {
        id: 'fc-math215-3',
        deckId: 'deck-math215',
        front: 'When is a square matrix guaranteed to be diagonalizable?',
        back: 'When it has n linearly independent eigenvectors, or if all its eigenvalues are distinct, or if the matrix is symmetric (Spectral Theorem).',
        masteryLevel: 'mastered',
      },
    ],
  },
];

export const SAMPLE_FOCUS_LOGS: FocusSessionLog[] = [
  {
    id: 'flog-1',
    taskId: 'task-cs304-sched',
    taskTitle: 'Process Scheduler & Concurrency Lab',
    subject: 'CS 304',
    durationMinutes: 45,
    completedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    ambientSoundUsed: 'rain',
  },
  {
    id: 'flog-2',
    taskId: 'task-math215-ps4',
    taskTitle: 'Problem Set 4: Eigenvalues & Matrix Factorization',
    subject: 'MATH 215',
    durationMinutes: 25,
    completedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    ambientSoundUsed: 'white',
  },
];
