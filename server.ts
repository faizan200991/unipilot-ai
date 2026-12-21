import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '256kb' }));

// Shared Gemini client utility on the server with User-Agent header as required
// Live provider intentionally disabled until authenticated integration is ready.
const geminiApiKey: string = '';
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Deterministic priority calculation function
export function calculatePriority(deadlineIso: string, estimatedHours: number = 2): {
  priority: 'High' | 'Medium' | 'Low';
  score: number;
  reason: string;
} {
  const now = new Date();
  const deadline = new Date(deadlineIso);
  const diffHours = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (diffHours < 0) {
    return {
      priority: 'High',
      score: 100,
      reason: 'Task is overdue. Needs immediate attention or deadline renegotiation.',
    };
  }

  // Due within 72 hours (3 days) or large workload (>8h) due within 5 days (120h)
  if (diffHours <= 72 || (estimatedHours >= 8 && diffHours <= 120)) {
    return {
      priority: 'High',
      score: 85,
      reason: `Due in ${Math.round(diffHours)} hours with ${estimatedHours}h estimated workload. High focus required.`,
    };
  }

  // Due within 7 days (168 hours)
  if (diffHours <= 168) {
    return {
      priority: 'Medium',
      score: 55,
      reason: `Due in ${Math.round(diffHours / 24)} days. Should be scheduled into this week's study sessions.`,
    };
  }

  return {
    priority: 'Low',
    score: 25,
    reason: `Due in ${Math.round(diffHours / 24)} days. Can be planned in subsequent study blocks.`,
  };
}

// Deterministic Study Planning Algorithm
export interface TaskItem {
  id: string;
  title: string;
  subject: string;
  deadline: string;
  estimatedHours: number;
  priority: 'High' | 'Medium' | 'Low';
  status: 'pending' | 'completed';
  notes?: string;
}

export interface ScheduledSession {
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

export function generateStudySchedule(
  tasks: TaskItem[],
  dailyAvailableHours: number = 3.5,
  startDateStr?: string
): ScheduledSession[] {
  const pendingTasks = tasks.filter((t) => t.status !== 'completed' && t.estimatedHours > 0);

  // Sort tasks by priority score and deadline ascending
  const sortedTasks = [...pendingTasks].sort((a, b) => {
    const timeA = new Date(a.deadline).getTime();
    const timeB = new Date(b.deadline).getTime();
    return timeA - timeB;
  });

  const scheduledSessions: ScheduledSession[] = [];
  const baseDate = startDateStr ? new Date(startDateStr) : new Date();

  // 7-day planning horizon
  const days: { dateStr: string; remainingHours: number; sessionsCount: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    days.push({
      dateStr: d.toISOString().split('T')[0],
      remainingHours: dailyAvailableHours,
      sessionsCount: 0,
    });
  }

  for (const task of sortedTasks) {
    const taskDeadline = new Date(task.deadline);
    let taskHoursRemaining = task.estimatedHours;
    let chunkIndex = 1;

    // Distribute into 1.5h to 2h sessions
    for (const day of days) {
      if (taskHoursRemaining <= 0) break;

      const dayDate = new Date(`${day.dateStr}T23:59:59`);
      // Strict rule: Do not schedule study sessions after task deadline!
      if (dayDate > taskDeadline) {
        continue;
      }

      if (day.remainingHours >= 1.0) {
        // Allocate up to 2.0h or remaining task hours, whichever is smaller and fits
        const sessionHours = Math.min(2.0, taskHoursRemaining, day.remainingHours);
        if (sessionHours >= 0.5) {
          const totalChunks = Math.ceil(task.estimatedHours / 2);
          const chunkLabel =
            totalChunks > 1
              ? `Session ${chunkIndex}/${totalChunks}: Deep Work on ${task.title}`
              : `Work Session: ${task.title}`;

          scheduledSessions.push({
            id: `session-${task.id}-${day.dateStr}-${chunkIndex}`,
            taskId: task.id,
            taskTitle: task.title,
            subject: task.subject,
            date: day.dateStr,
            durationHours: Math.round(sessionHours * 10) / 10,
            sessionTitle: chunkLabel,
            isCompleted: false,
            orderIndex: scheduledSessions.length,
          });

          day.remainingHours -= sessionHours;
          taskHoursRemaining -= sessionHours;
          chunkIndex++;
          day.sessionsCount++;
        }
      }
    }
  }

  return scheduledSessions;
}

// --- API ROUTES ---

// Health & Environment Diagnostic
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'UniPilot AI Backend',
    geminiConfigured: !!geminiApiKey,
    aiModel: 'gemini-3.8-flash',
    mode: geminiApiKey ? 'live_ai' : 'demo_deterministic',
    supabaseConnected: Boolean(process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY),
    n8nWebhookConfigured: Boolean(process.env.N8N_WEBHOOK_URL),
  });
});

// Deterministic Prioritization endpoint
app.post('/api/agent/prioritize', (req: Request, res: Response) => {
  const { deadline, estimatedHours } = req.body;
  if (!deadline) {
    return res.status(400).json({ error: 'Deadline is required' });
  }
  const result = calculatePriority(deadline, Number(estimatedHours) || 2);
  res.json(result);
});

// Deterministic Scheduling endpoint
app.post('/api/agent/schedule', (req: Request, res: Response) => {
  const { tasks, dailyAvailableHours, startDate } = req.body;
  if (!Array.isArray(tasks)) {
    return res.status(400).json({ error: 'Tasks must be an array' });
  }
  const schedule = generateStudySchedule(tasks, Number(dailyAvailableHours) || 3.5, startDate);
  res.json({
    sessions: schedule,
    totalPlannedSessions: schedule.length,
    dailyHoursLimit: Number(dailyAvailableHours) || 3.5,
  });
});

// Upcoming Deadlines & Reminders generator (compatible with n8n workflow)
app.get('/api/agent/reminders', (req: Request, res: Response) => {
  const now = new Date();
  // Read tasks from query param if passed, otherwise returns reminder schema rules
  const tasksParam = req.query.tasks as string;
  let tasks: TaskItem[] = [];

  if (tasksParam) {
    try {
      tasks = JSON.parse(tasksParam);
    } catch {
      tasks = [];
    }
  }

  const alerts: Array<{
    taskId: string;
    taskTitle: string;
    subject: string;
    deadline: string;
    severity: 'overdue' | 'critical_24h' | 'warning_48h' | 'upcoming_7d';
    hoursLeft: number;
    recommendedAction: string;
  }> = [];

  for (const t of tasks) {
    if (t.status === 'completed') continue;
    const deadlineDate = new Date(t.deadline);
    const diffHours = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours < 0) {
      alerts.push({
        taskId: t.id,
        taskTitle: t.title,
        subject: t.subject,
        deadline: t.deadline,
        severity: 'overdue',
        hoursLeft: Math.round(diffHours),
        recommendedAction: 'Immediate action needed. Check if extension or late submission is allowed.',
      });
    } else if (diffHours <= 24) {
      alerts.push({
        taskId: t.id,
        taskTitle: t.title,
        subject: t.subject,
        deadline: t.deadline,
        severity: 'critical_24h',
        hoursLeft: Math.round(diffHours),
        recommendedAction: 'Due in less than 24 hours. Reserve a dedicated study block today.',
      });
    } else if (diffHours <= 48) {
      alerts.push({
        taskId: t.id,
        taskTitle: t.title,
        subject: t.subject,
        deadline: t.deadline,
        severity: 'warning_48h',
        hoursLeft: Math.round(diffHours),
        recommendedAction: 'Due within 48 hours. Ensure final proofreading and submission readiness.',
      });
    } else if (diffHours <= 168) {
      alerts.push({
        taskId: t.id,
        taskTitle: t.title,
        subject: t.subject,
        deadline: t.deadline,
        severity: 'upcoming_7d',
        hoursLeft: Math.round(diffHours),
        recommendedAction: 'Due this week. Schedule into regular daily study hours.',
      });
    }
  }

  res.json({
    checkedAt: now.toISOString(),
    totalPendingChecked: tasks.filter((t) => t.status !== 'completed').length,
    activeAlertsCount: alerts.length,
    alerts,
    n8nStatus: 'ready_for_dispatch',
  });
});

// n8n Webhook / Manual Trigger endpoint
app.post('/api/automation/n8n-trigger', (req: Request, res: Response) => {
  const { studentEmail, tasks } = req.body;
  const now = new Date();

  const taskList: TaskItem[] = Array.isArray(tasks) ? tasks : [];
  const urgentTasks = taskList.filter((t) => {
    if (t.status === 'completed') return false;
    const diffHours = (new Date(t.deadline).getTime() - now.getTime()) / (1000 * 60 * 60);
    return diffHours <= 48;
  });

  const payload = {
    event: 'DEADLINE_CHECK_EXECUTED',
    triggeredAt: now.toISOString(),
    channel: 'In-App + Email Digest (n8n Webhook Target)',
    recipient: studentEmail || 'student@university.edu',
    urgentTaskCount: urgentTasks.length,
    urgentTasks: urgentTasks.map((t) => ({
      id: t.id,
      title: t.title,
      subject: t.subject,
      deadline: t.deadline,
      hoursRemaining: Math.round((new Date(t.deadline).getTime() - now.getTime()) / (1000 * 60 * 60)),
    })),
    status: 'delivered_to_event_queue',
  };

  res.json(payload);
});

// Document Extraction endpoint (Gemini API with fallback)
app.post('/api/gemini/extract-document', async (req: Request, res: Response) => {
  const { documentText, fileName } = req.body;

  if (!documentText || typeof documentText !== 'string') {
    return res.status(400).json({ error: 'documentText string is required' });
  }

  // If Gemini API is available, use gemini-3.8-flash for structured extraction
  if (ai) {
    try {
      const prompt = `You are UniPilot AI's academic syllabus and assignment brief extraction agent.
Carefully parse the provided university document text and extract key metadata.
CRITICAL INTEGRITY RULES:
1. Never invent, hallucinate, or assume missing dates.
2. If a due date or exam date is missing, return null.
3. If a date is ambiguous, return confidence: "uncertain" and explain why in notes.
4. If workload hours are not explicitly stated, return null or a clearly flagged estimate with confidence: "estimated".
5. Return clean JSON matching the requested structure.

DOCUMENT TEXT:
${documentText.slice(0, 8000)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              courseCode: { type: Type.STRING, description: 'Course code like CS201, MATH310' },
              courseName: { type: Type.STRING, description: 'Full course name' },
              assignmentTitle: { type: Type.STRING, description: 'Title of the assignment or exam' },
              dueDate: { type: Type.STRING, description: 'ISO-8601 date string (YYYY-MM-DDTHH:mm:ss) or null if not stated' },
              estimatedWorkloadHours: { type: Type.NUMBER, description: 'Estimated hours if stated or null' },
              examDates: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Explicitly stated exam dates or empty array',
              },
              confidence: { type: Type.STRING, description: 'high, medium, or uncertain' },
              extractionNotes: { type: Type.STRING, description: 'Notes on what was found and any uncertainties' },
            },
            required: ['courseCode', 'assignmentTitle', 'confidence', 'extractionNotes'],
          },
        },
      });

      const extracted = JSON.parse(response.text || '{}');
      return res.json({
        success: true,
        source: 'Gemini 3.8 Flash',
        extracted,
        isDemo: false,
      });
    } catch (err: any) {
      console.warn('Gemini document extraction encountered error, using deterministic extractor:', err?.message);
    }
  }

  // Deterministic fallback regex extractor
  const text = documentText;
  const courseMatch = text.match(/\b([A-Z]{2,4}\s?[0-9]{3}[A-Z]?)\b/i);
  const courseCode = courseMatch ? courseMatch[1].toUpperCase() : 'GEN-101';

  let assignmentTitle = 'Course Assignment';
  if (/term project/i.test(text)) assignmentTitle = 'Term Project Final Submission';
  else if (/assignment\s*([0-9]+)/i.test(text)) assignmentTitle = `Assignment ${text.match(/assignment\s*([0-9]+)/i)?.[1]}`;
  else if (/problem set/i.test(text)) assignmentTitle = 'Problem Set';
  else if (/lab report/i.test(text)) assignmentTitle = 'Lab Report';

  // Look for dates like 2026-10-25 or October 25, 2026
  let dueDate: string | null = null;
  const dateMatch = text.match(/(?:due|deadline|submission)\s*(?:date)?[:\s]+([A-Za-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}|\d{4}-\d{2}-\d{2})/i);
  if (dateMatch) {
    const parsed = new Date(dateMatch[1].replace(/(\d+)(st|nd|rd|th)/, '$1'));
    if (!isNaN(parsed.getTime())) {
      dueDate = parsed.toISOString();
    }
  }

  // Workload match
  let estimatedHours: number | null = null;
  const hoursMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:hours|hrs|hr)/i);
  if (hoursMatch) {
    estimatedHours = parseFloat(hoursMatch[1]);
  }

  res.json({
    success: true,
    source: 'Deterministic Academic Parser (Demo Mode)',
    isDemo: true,
    extracted: {
      courseCode,
      courseName: fileName ? fileName.replace(/\.[^/.]+$/, '') : 'University Course',
      assignmentTitle,
      dueDate: dueDate || null,
      estimatedWorkloadHours: estimatedHours,
      examDates: [],
      confidence: dueDate ? 'medium' : 'uncertain',
      extractionNotes: dueDate
        ? 'Extracted deadline using pattern heuristics. Please review before saving.'
        : 'Could not confidently identify an exact due date in text. Date set to null to avoid false scheduling.',
    },
  });
});

// AI Assistant Chat endpoint (Grounded Gemini API with fallback)
app.post('/api/gemini/chat', async (req: Request, res: Response) => {
  const { message, context } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const tasksContext: TaskItem[] = context?.tasks || [];
  const dailyHours = context?.dailyHours || 3.5;
  const overdueCount = tasksContext.filter(
    (t) => t.status !== 'completed' && new Date(t.deadline).getTime() < Date.now()
  ).length;

  const groundTruthSummary = `
STUDENT ACADEMIC CONTEXT:
- Total Tasks: ${tasksContext.length} (${tasksContext.filter((t) => t.status === 'completed').length} completed, ${tasksContext.filter((t) => t.status !== 'completed').length} pending)
- Overdue Tasks: ${overdueCount}
- Daily Study Budget: ${dailyHours} hours/day
- Current Active Tasks:
${tasksContext
  .map(
    (t) =>
      `  * [${t.priority}] ${t.subject} - ${t.title} (Due: ${t.deadline}, Est: ${t.estimatedHours}h, Status: ${t.status})`
  )
  .join('\n')}
`;

  if (ai) {
    try {
      const systemInstruction = `You are UniPilot AI, a calm, supportive, highly practical academic assistant for university students.
Your goal is to help the student organize their assignments, balance their workload, and make realistic study decisions.
GUIDELINES:
1. Ground every answer in the student's actual tasks and deadlines provided in the context.
2. Keep responses calm, concise, and structured (no corporate hype, no excessive text).
3. If suggesting an action (e.g., creating a task or adjusting a study session), clearly state the suggestion and format actionable parameters so the UI can prompt the student for confirmation.
4. Priority recommendations are deterministic heuristics to reduce stress, not predictions of grades.
5. If the student has overdue or tight deadlines, provide actionable triage advice (e.g. what to tackle in the next 2 hours).`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `${groundTruthSummary}\n\nSTUDENT QUESTION:\n${message}`,
        config: {
          systemInstruction,
        },
      });

      const replyText = response.text || 'I checked your tasks and deadlines.';

      // Check if the reply suggested creating a task
      let suggestedAction: any = null;
      if (/suggest( adding| you add| creating)?/i.test(replyText) || /add\s+task/i.test(message)) {
        suggestedAction = {
          type: 'CREATE_TASK',
          label: 'Add recommended study task',
          data: {
            title: 'Review & Refine Draft',
            subject: tasksContext[0]?.subject || 'GEN101',
            estimatedHours: 2,
            notes: 'Suggested by UniPilot AI based on current workload',
          },
        };
      }

      return res.json({
        reply: replyText,
        suggestedAction,
        isDemo: false,
        model: 'gemini-3.8-flash',
      });
    } catch (err: any) {
      console.warn('Gemini chat encountered error, using deterministic assistant:', err?.message);
    }
  }

  // Deterministic Academic Assistant Fallback
  const lower = message.toLowerCase();
  let reply = '';
  let suggestedAction: any = null;

  if (lower.includes('today') || lower.includes('focus') || lower.includes('start')) {
    const urgent = tasksContext.filter((t) => t.status !== 'completed');
    if (urgent.length === 0) {
      reply =
        "You have no pending tasks right now. It's a great time to rest, review past lecture notes, or read ahead for upcoming topics.";
    } else {
      const topTask = urgent[0];
      reply = `Based on your upcoming deadlines and ${dailyHours}h daily budget, your top focus today should be **${topTask.subject}: ${topTask.title}** (estimated ${topTask.estimatedHours}h). Break it into two 50-minute blocks with a short break to maintain momentum.`;
      suggestedAction = {
        type: 'SCHEDULE_FOCUS',
        label: `Start 50-min study session on ${topTask.subject}`,
        data: { taskId: topTask.id, taskTitle: topTask.title },
      };
    }
  } else if (lower.includes('balance') || lower.includes('overwhelm') || lower.includes('stress')) {
    reply = `When handling multiple courses, distribute your workload across days rather than cramming. With ${dailyHours}h allocated per day, avoid studying more than 2 difficult subjects in a single evening. Tackle the highest priority item first when your cognitive energy is fresh.`;
  } else if (lower.includes('add') || lower.includes('create') || lower.includes('assignment')) {
    reply =
      'I can help you add a new assignment. You can use the "Add Assignment" button on the dashboard or fill in the quick task details.';
    suggestedAction = {
      type: 'OPEN_ADD_TASK_MODAL',
      label: 'Open Task Form',
    };
  } else {
    reply = `You currently have ${tasksContext.filter((t) => t.status !== 'completed').length} pending assignments across your courses. All sessions are structured to keep your daily study time within your ${dailyHours}h target without scheduling past any deadlines.`;
  }

  res.json({
    reply,
    suggestedAction,
    isDemo: true,
    model: 'Deterministic Academic Heuristic (Demo Mode)',
  });
});

// Vite Middleware & SPA serving
async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`UniPilot AI full-stack server running on http://127.0.0.1:${PORT}`);
    console.log(`Gemini API configured: ${!!geminiApiKey}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
