import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  ShieldCheck,
  Cpu,
  ArrowRight,
  Check,
  Calendar,
  Clock,
  Plus,
} from 'lucide-react';
import { ChatMessage, Task, StudentProfile, StudySession } from '../types';

interface AssistantViewProps {
  tasks: Task[];
  sessions: StudySession[];
  profile: StudentProfile;
  initialQuestion?: string;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onNavigateToPlanner: () => void;
  isAiDemo: boolean;
}

export const AssistantView: React.FC<AssistantViewProps> = ({
  tasks,
  sessions,
  profile,
  initialQuestion,
  onAddTask,
  onNavigateToPlanner,
  isAiDemo,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Hello ${profile.fullName.split(' ')[0]}. I'm your academic assistant for Term 1. I have access to your ${tasks.filter((t) => t.status !== 'completed').length} pending assignments and ${profile.targetDailyHours}h daily study budget. How can I assist with your planning today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isDemo: isAiDemo,
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const [confirmedActions, setConfirmedActions] = useState<Record<string, boolean>>({});
  const [announcement, setAnnouncement] = useState<ChatMessage | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle initial question passed from dashboard
  useEffect(() => {
    if (initialQuestion && initialQuestion.trim()) {
      handleSendMessage(initialQuestion);
    }
  }, [initialQuestion]);

  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'student',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setFailedMessage(null);
    setIsLoading(true);

    try {
      const pending = tasks.filter(t => t.status !== 'completed');
      const next = [...pending].sort((a,b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())[0];
      const hours = pending.reduce((sum, t) => sum + t.estimatedHours, 0);
      const text = next
        ? `Local demo summary (not a live AI answer): ${pending.length} pending tasks, about ${hours.toFixed(1)} hours of work, and a ${profile.targetDailyHours}h daily budget. Earliest deadline: ${next.title} (${next.subject}). Review your planner before starting a focus block.`
        : 'Local demo summary: no pending assignments. Add a fictional task to explore planning.';
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isDemo: true,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setAnnouncement(assistantMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecuteAction = (msgId: string, action: ChatMessage['suggestedAction']) => {
    if (!action) return;

    if (action.type === 'CREATE_TASK' && action.data) {
      const due = new Date();
      due.setDate(due.getDate() + 3);

      onAddTask({
        title: action.data.title || 'Suggested Study Task',
        subject: action.data.subject || 'GEN101',
        deadline: due.toISOString(),
        estimatedHours: action.data.estimatedHours || 2,
        priority: 'Medium',
        status: 'pending',
        notes: action.data.notes || 'Created via UniPilot AI suggestion',
      });

      setConfirmedActions((prev) => ({ ...prev, [msgId]: true }));
    } else if (action.type === 'SCHEDULE_FOCUS') {
      onNavigateToPlanner();
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 flex flex-col h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Academic Assistant</span>
            <span className="text-xs font-normal text-slate-500">
              · Grounded in your courses & deadlines
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
          {isAiDemo ? (
            <>
              <Cpu className="w-3.5 h-3.5 text-indigo-600" />
              <span>Local demo summary (no live AI)</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Gemini 3.8 Flash (Server-Side)</span>
            </>
          )}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((msg) => {
          const isUser = msg.sender === 'student';

          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-lg p-4 space-y-2 text-xs leading-relaxed ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Suggested Action Confirmation Card */}
                {msg.suggestedAction && !isUser && (
                  <div className="mt-3 pt-3 border-t border-slate-100 bg-slate-50 p-3 rounded-lg border border-slate-200/80 space-y-2">
                    <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Action Confirmation</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      UniPilot requires your explicit confirmation before altering tasks or study plans.
                    </p>

                    {confirmedActions[msg.id] ? (
                      <div className="flex items-center gap-1.5 text-emerald-700 font-medium text-xs">
                        <Check className="w-4 h-4" />
                        <span>Action applied successfully!</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleExecuteAction(msg.id, msg.suggestedAction)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{msg.suggestedAction.label}</span>
                      </button>
                    )}
                  </div>
                )}

                <div
                  className={`text-[10px] ${
                    isUser ? 'text-indigo-200 text-right' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                  {!isUser && msg.isDemo && ' · Demo Mode'}
                </div>
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-500 shadow-xs">
              Analyzing academic schedule & deadlines...
            </div>
          </div>
        )}

        {failedMessage && (
            <div role="alert" className="mr-auto max-w-md rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 space-y-2">
              <p>The assistant couldn't be reached, so no answer was generated. Your tasks are unchanged.</p>
              <button
                type="button"
                onClick={() => handleSendMessage(failedMessage)}
                className="min-h-11 px-3 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
          {messages.length === 1 && !isLoading && (
            <div className="space-y-2" aria-label="Suggested questions">
              <p className="text-xs text-slate-500">Try asking about your own tasks and deadlines:</p>
              <div className="flex flex-wrap gap-2">
                {['What should I focus on for the next two hours?', 'Which deadlines are coming up this week?', 'Is my study plan realistic?'].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendMessage(q)}
                    className="min-h-11 px-3 text-xs font-semibold rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
      </div>

      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement && (
          <span key={announcement.id}>Assistant replied: {announcement.text}</span>
        )}
      </div>

      {/* Suggested Quick Prompts & Input Bar */}
      <div className="shrink-0 space-y-3 pt-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 shrink-0">Try asking:</span>
          <button
            onClick={() => handleSendMessage('What should I focus on for the next 2 hours?')}
            className="px-2.5 py-1 bg-white border border-slate-200 hover:border-indigo-300 rounded-md text-slate-600 text-xs whitespace-nowrap cursor-pointer transition-colors"
          >
            What should I focus on next?
          </button>
          <button
            onClick={() => handleSendMessage('How can I balance CS304 with my Math problem set?')}
            className="px-2.5 py-1 bg-white border border-slate-200 hover:border-indigo-300 rounded-md text-slate-600 text-xs whitespace-nowrap cursor-pointer transition-colors"
          >
            Balance CS304 with Math
          </button>
          <button
            onClick={() => handleSendMessage('Check for conflicting deadlines next week')}
            className="px-2.5 py-1 bg-white border border-slate-200 hover:border-indigo-300 rounded-md text-slate-600 text-xs whitespace-nowrap cursor-pointer transition-colors"
          >
            Check conflicting deadlines
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about assignments, deadlines, or study pacing..."
            className="flex-1 px-4 py-2.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
