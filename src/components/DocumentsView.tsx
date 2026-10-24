import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  Check,
  AlertTriangle,
  Info,
  Calendar,
  Clock,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { CourseDocument, Task } from '../types';
import { SAMPLE_DOCUMENTS } from '../utils/sampleData';
import { calculateTaskPriority } from '../utils/priority';

interface DocumentsViewProps {
  documents: CourseDocument[];
  onSaveDocument: (doc: CourseDocument) => void;
  onAddTaskFromDocument: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  documents,
  onSaveDocument,
  onAddTaskFromDocument,
}) => {
  const [selectedDoc, setSelectedDoc] = useState<CourseDocument>(documents[0] || SAMPLE_DOCUMENTS[0]);
  const [customText, setCustomText] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [manualDueDate, setManualDueDate] = useState('');

  // Review & extraction state
  const [extractedData, setExtractedData] = useState<CourseDocument['extractedMetadata']>(
    selectedDoc?.extractedMetadata
  );

  const handleSelectPrebuilt = (doc: CourseDocument) => {
    setSelectedDoc(doc);
    setExtractedData(doc.extractedMetadata);
    setCustomText(doc.rawText);
    setSaveSuccessMsg(null);
  };

  const handleRunExtraction = async () => {
    setIsExtracting(true);
    setSaveSuccessMsg(null);
    setExtractError(null);

    const textToAnalyze = customText || selectedDoc.rawText;
    const fileName = customTitle || selectedDoc.fileName;

    try {
      const res = await fetch('/api/gemini/extract-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText: textToAnalyze,
          fileName,
        }),
      });

      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      const data = await res.json();
      if (!data.extracted) throw new Error('No extraction result returned');
      setExtractedData(data.extracted);
      setManualDueDate('');
    } catch {
      // Never show invented results: tell the student the analysis failed.
      setExtractError('The document could not be analyzed (the server did not respond). Nothing was extracted or saved. Please try again.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleConfirmAndAddToTasks = () => {
    if (!extractedData) return;

    // Never invent a deadline: use the extracted date, or the one the student typed in.
    const finalDeadline = extractedData.dueDate
      ? extractedData.dueDate
      : manualDueDate
      ? new Date(`${manualDueDate}T23:59:00`).toISOString()
      : null;
    if (!finalDeadline) return;
    const workload = extractedData.estimatedWorkloadHours || 3.0;
    const priorityCalc = calculateTaskPriority(finalDeadline, workload);

    onAddTaskFromDocument({
      title: extractedData.assignmentTitle || 'Course Assignment',
      subject: extractedData.courseCode || 'GEN 101',
      deadline: finalDeadline,
      estimatedHours: workload,
      priority: priorityCalc.priority,
      status: 'pending',
      notes: `Extracted from: ${selectedDoc.fileName}. Notes: ${extractedData.extractionNotes || ''}`,
    });

    setSaveSuccessMsg(
      `Added "${extractedData.assignmentTitle}" to My Tasks with Priority: ${priorityCalc.priority}!`
    );
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Course Document Extraction & Syllabus Parser
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Extract deadlines and workloads from assignment briefs without hallucinated dates.
        </p>
      </div>

      {/* Anti-Hallucination Integrity Banner */}
      <div className="p-4 bg-slate-100/70 border border-slate-200 rounded-lg flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-800">
            Anti-Hallucination Policy:{' '}
          </span>
          UniPilot AI will never invent missing dates or silently commit uncertain deadlines.
          If an assignment brief does not explicitly state a submission timestamp, the field is
          preserved as <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-800">null</code>,
          flagged with a review warning, and presented for student verification before database commit.
        </div>
      </div>

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (5/12): Document Selection & Raw Text */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
              1. Choose Sample Document or Paste
            </h3>

            {/* Prebuilt Sample Selector Tabs */}
            <div className="space-y-1.5">
              {SAMPLE_DOCUMENTS.map((doc) => {
                const isSelected = selectedDoc.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    onClick={() => handleSelectPrebuilt(doc)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-200'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{doc.courseCode}</span>
                      <span className="text-[11px] font-mono text-slate-400">{doc.fileName}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">{doc.documentTitle}</p>
                  </button>
                );
              })}
            </div>

            {/* Document Text Editor / Preview */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <label className="text-xs font-semibold text-slate-700">
                Document Text Content:
              </label>
              <textarea
                rows={10}
                value={customText || selectedDoc.rawText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste course syllabus or assignment brief text here..."
                className="w-full p-3 text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Extraction Trigger */}
            <button
              onClick={handleRunExtraction}
              disabled={isExtracting}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isExtracting ? 'animate-spin' : ''}`} />
              <span>{isExtracting ? 'Analyzing Document Text...' : 'Analyze & Extract Metadata'}</span>
            </button>
          </div>
        </div>

        {/* Right Column (7/12): Structured Review & Task Confirmation */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">
                2. Extracted Data Verification
              </h3>
              {extractedData?.confidence && (
                <span
                  className={`text-xs font-medium ${
                    extractedData.confidence === 'high'
                      ? 'text-emerald-700'
                      : extractedData.confidence === 'medium'
                      ? 'text-amber-700'
                      : 'text-red-600 font-semibold'
                  }`}
                >
                  Extraction Confidence: {extractedData.confidence.toUpperCase()}
                </span>
              )}
            </div>

            {extractedData ? (
              <div className="space-y-4">
                {/* Field Grid */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 font-medium">Course Code</span>
                    <p className="text-sm font-bold text-slate-900">
                      {extractedData.courseCode || 'Not detected'}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 font-medium">Assignment Title</span>
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {extractedData.assignmentTitle || 'Not detected'}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                    <span className="text-slate-500 font-medium">Proposed due date (please verify)</span>
                    <p
                      className={`text-sm font-mono font-bold ${
                        extractedData.dueDate ? 'text-slate-900' : 'text-amber-600 italic'
                      }`}
                    >
                      {extractedData.dueDate
                        ? new Date(extractedData.dueDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })
                        : 'Missing / Not specified in text'}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 font-medium">Stated Workload</span>
                    <p className="text-sm font-mono font-bold text-slate-900">
                      {extractedData.estimatedWorkloadHours
                        ? `${extractedData.estimatedWorkloadHours} hours`
                        : 'Not stated (default: 3h)'}
                    </p>
                  </div>
                </div>

                {!extractedData.dueDate && (
                  <div className="p-3 rounded-lg border border-amber-300 bg-amber-50 text-xs text-amber-900 space-y-2">
                    <p>
                      <strong>No due date was found.</strong> UniPilot won't guess one. Enter the date from your
                      course materials to continue.
                    </p>
                    <label className="flex flex-col gap-1 font-semibold" htmlFor="manual-due-date">
                      Due date (required)
                      <input
                        id="manual-due-date"
                        type="date"
                        value={manualDueDate}
                        onChange={(e) => setManualDueDate(e.target.value)}
                        className="min-h-11 px-3 rounded-lg border border-amber-300 bg-white text-slate-900 font-normal"
                      />
                    </label>
                  </div>
                )}

                {/* Exam Dates if found */}
                {extractedData.examDates && extractedData.examDates.length > 0 && (
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                    <span className="font-semibold text-slate-700">Exam Dates:</span>
                    <span className="ml-2 text-slate-600">
                      {extractedData.examDates.join(', ')}
                    </span>
                  </div>
                )}

                {/* Extraction Notes */}
                {extractedData.extractionNotes && (
                  <div className="p-3.5 bg-slate-100/60 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1">
                    <span className="font-semibold text-slate-800">Extraction Auditor Notes:</span>
                    <p className="leading-relaxed">{extractedData.extractionNotes}</p>
                  </div>
                )}

                {extractError && (
                  <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs">
                    {extractError}
                  </div>
                )}

                {/* Success Feedback banner */}
                {saveSuccessMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>{saveSuccessMsg}</span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    onClick={handleConfirmAndAddToTasks}
                    disabled={!extractedData.dueDate && !manualDueDate}
                    className="disabled:opacity-50 disabled:cursor-not-allowed min-h-11 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Confirm details & add to My Tasks</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs">
                Select a sample document on the left and click "Analyze & Extract Metadata".
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
