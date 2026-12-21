import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Cpu,
  Database,
  Workflow,
  RotateCcw,
  ExternalLink,
  Code2,
  Download,
  Check,
} from 'lucide-react';
import { Task, StudySession, StudentProfile } from '../types';
import { exportAcademicReportCsv } from '../utils/exportCsv';

interface SystemStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAiDemo: boolean;
  onResetSampleData: () => void;
  tasks?: Task[];
  sessions?: StudySession[];
  profile?: StudentProfile;
}

export const SystemStatusModal: React.FC<SystemStatusModalProps> = ({
  isOpen,
  onClose,
  isAiDemo,
  onResetSampleData,
  tasks = [],
  sessions = [],
  profile,
}) => {
  const [hasExported, setHasExported] = useState(false);

  const handleExport = () => {
    exportAcademicReportCsv(tasks, sessions, profile);
    setHasExported(true);
    setTimeout(() => setHasExported(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-xl w-full overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              System Architecture & Diagnostic Console
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs text-slate-600">
          <p className="leading-relaxed">
            UniPilot AI is engineered as a Computer Science portfolio project demonstrating practical AI integration, workflow automation, bounded scheduling math, and Supabase Row Level Security.
          </p>

          <div className="space-y-3">
            {/* AI Integration */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg flex items-start gap-3">
              <Cpu className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">
                    Gemini AI Integration:
                  </span>
                  <span className="text-[11px] font-mono text-indigo-700">
                    {isAiDemo ? 'Deterministic Demo Mode' : 'gemini-3.8-flash (Server-Side)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {isAiDemo
                    ? 'Local deterministic summaries only. Live AI is disabled.'
                    : 'Connected via server-side Express proxy. API keys are never exposed to browser client bundles.'}
                </p>
              </div>
            </div>

            {/* Supabase Security */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg flex items-start gap-3">
              <Database className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">
                    Database & Multi-Tenant Security:
                  </span>
                  <span className="text-[11px] font-mono text-emerald-700">
                    PostgreSQL RLS
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Full schema provided in <code className="bg-slate-200 px-1 rounded">supabase/schema.sql</code>. Prototype Row Level Security policies use <code className="bg-slate-200 px-1 rounded">auth.uid() = user_id</code> ; live tenant isolation has not been verified. No database is connected to this demo.
                </p>
              </div>
            </div>

            {/* Python Agent Microservice */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">
                    Python Agent Microservice:
                  </span>
                  <span className="text-[11px] font-mono text-blue-700">
                    FastAPI + Pydantic
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Autonomous service in <code className="bg-slate-200 px-1 rounded">/python_agent</code>. Features unit tests verifying no study sessions occur after deadlines.
                </p>
              </div>
            </div>

            {/* n8n Automation */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg flex items-start gap-3">
              <Workflow className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">
                    Deadline Automation:
                  </span>
                  <span className="text-[11px] font-mono text-amber-700">
                    n8n Workflow
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Importable workflow in <code className="bg-slate-200 px-1 rounded">n8n/deadline_reminders_workflow.json</code>. Workflow is a development reference only. The public demo runs local checks and sends no reminders.
                </p>
              </div>
            </div>

            {/* Academic Backup & CSV Export */}
            <div className="p-3.5 bg-indigo-50/60 border border-indigo-200/80 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <Download className="w-4 h-4 text-indigo-600" />
                  <span>Academic Backup & CSV Export</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Export your active tasks ({tasks.length}) and scheduled study sessions ({sessions.length}) as a portable CSV backup file.
                </p>
              </div>
              <button
                onClick={handleExport}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-auto"
              >
                {hasExported ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Downloaded!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Report</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Reset Action */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => {
                onResetSampleData();
                onClose();
              }}
              className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Sample University Data</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
