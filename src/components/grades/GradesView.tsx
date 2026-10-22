import React, { useState } from 'react';
import {
  GraduationCap,
  Calculator,
  Plus,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Percent,
  BookOpen,
  Award,
  Trash2,
  Edit2,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { CourseGrade, GradeItem, Task } from '../../types';

interface GradesViewProps {
  grades: CourseGrade[];
  tasks: Task[];
  onUpdateGrades: (newGrades: CourseGrade[]) => void;
}

// Convert percentage score to 4.0 GPA scale and letter grade
export function getGradeLetterAndGpa(percent: number): { letter: string; gpa: number; colorClass: string } {
  if (percent >= 93) return { letter: 'A', gpa: 4.0, colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  if (percent >= 90) return { letter: 'A-', gpa: 3.7, colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  if (percent >= 87) return { letter: 'B+', gpa: 3.3, colorClass: 'text-indigo-700 bg-indigo-50 border-indigo-200' };
  if (percent >= 83) return { letter: 'B', gpa: 3.0, colorClass: 'text-indigo-700 bg-indigo-50 border-indigo-200' };
  if (percent >= 80) return { letter: 'B-', gpa: 2.7, colorClass: 'text-indigo-700 bg-indigo-50 border-indigo-200' };
  if (percent >= 77) return { letter: 'C+', gpa: 2.3, colorClass: 'text-amber-700 bg-amber-50 border-amber-200' };
  if (percent >= 73) return { letter: 'C', gpa: 2.0, colorClass: 'text-amber-700 bg-amber-50 border-amber-200' };
  if (percent >= 70) return { letter: 'C-', gpa: 1.7, colorClass: 'text-amber-700 bg-amber-50 border-amber-200' };
  if (percent >= 60) return { letter: 'D', gpa: 1.0, colorClass: 'text-rose-700 bg-rose-50 border-rose-200' };
  return { letter: 'F', gpa: 0.0, colorClass: 'text-rose-700 bg-rose-50 border-rose-200' };
}

export const GradesView: React.FC<GradesViewProps> = ({
  grades,
  tasks,
  onUpdateGrades,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(grades[0]?.id || '');
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);

  // New course form state
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseName, setNewCourseName] = useState('');
  const [newCredits, setNewCredits] = useState('3');
  const [newTarget, setNewTarget] = useState('90');

  // New grade item form state
  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState<GradeItem['category']>('Assignment');
  const [itemWeight, setItemWeight] = useState('15');
  const [itemScore, setItemScore] = useState('');
  const [itemPossible, setItemPossible] = useState('100');

  const selectedCourse = grades.find((g) => g.id === selectedCourseId) || grades[0];

  // Calculate course stats
  const calculateCourseStats = (course: CourseGrade) => {
    let completedWeight = 0;
    let earnedPoints = 0;
    let totalWeightConfigured = 0;

    course.items.forEach((item) => {
      totalWeightConfigured += item.weightPercent;
      if (item.isCompleted && item.scoreReceived !== undefined) {
        completedWeight += item.weightPercent;
        const normalizedScore = (item.scoreReceived / (item.scorePossible || 100)) * item.weightPercent;
        earnedPoints += normalizedScore;
      }
    });

    const currentPercentage = completedWeight > 0 ? (earnedPoints / completedWeight) * 100 : 0;
    const remainingWeight = Math.max(0, 100 - completedWeight);

    // What-If Calculator: what score is needed on remaining deliverables to hit target?
    let requiredRemainingScore: number | null = null;
    let isAchievable = true;
    let isAlreadyGuaranteed = false;

    if (remainingWeight > 0) {
      const neededPoints = course.targetGradePercent - earnedPoints;
      requiredRemainingScore = (neededPoints / remainingWeight) * 100;
      if (requiredRemainingScore <= 0) {
        isAlreadyGuaranteed = true;
      } else if (requiredRemainingScore > 100) {
        isAchievable = false;
      }
    } else {
      isAlreadyGuaranteed = currentPercentage >= course.targetGradePercent;
      isAchievable = isAlreadyGuaranteed;
    }

    return {
      completedWeight,
      remainingWeight,
      currentPercentage: Math.round(currentPercentage * 10) / 10,
      totalWeightConfigured,
      earnedPoints: Math.round(earnedPoints * 10) / 10,
      requiredRemainingScore: requiredRemainingScore !== null ? Math.round(requiredRemainingScore * 10) / 10 : null,
      isAchievable,
      isAlreadyGuaranteed,
    };
  };

  // Cumulative GPA calculation across all courses
  let totalCredits = 0;
  let totalGpaPoints = 0;

  grades.forEach((c) => {
    const stats = calculateCourseStats(c);
    const letterAndGpa = getGradeLetterAndGpa(stats.completedWeight > 0 ? stats.currentPercentage : c.targetGradePercent);
    totalCredits += c.credits;
    totalGpaPoints += letterAndGpa.gpa * c.credits;
  });

  const cumulativeGpa = totalCredits > 0 ? Math.round((totalGpaPoints / totalCredits) * 100) / 100 : 3.8;

  const handleScoreChange = (itemId: string, newScore: number | undefined) => {
    if (!selectedCourse) return;
    const updatedItems = selectedCourse.items.map((item) => {
      if (item.id === itemId) {
        return {
          ...item,
          scoreReceived: newScore,
          isCompleted: newScore !== undefined,
        };
      }
      return item;
    });

    const updatedGrades = grades.map((c) =>
      c.id === selectedCourse.id ? { ...c, items: updatedItems } : c
    );
    onUpdateGrades(updatedGrades);
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseCode.trim()) return;

    const newCourse: CourseGrade = {
      id: `grade-${Date.now()}`,
      courseCode: newCourseCode.trim().toUpperCase(),
      courseName: newCourseName.trim() || newCourseCode.trim(),
      credits: parseInt(newCredits, 10) || 3,
      targetGradePercent: parseInt(newTarget, 10) || 90,
      items: [],
    };

    const updated = [...grades, newCourse];
    onUpdateGrades(updated);
    setSelectedCourseId(newCourse.id);
    setIsAddingCourse(false);
    setNewCourseCode('');
    setNewCourseName('');
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !itemTitle.trim()) return;

    const newItem: GradeItem = {
      id: `gi-${Date.now()}`,
      title: itemTitle.trim(),
      category: itemCategory,
      weightPercent: parseFloat(itemWeight) || 10,
      scorePossible: parseFloat(itemPossible) || 100,
      scoreReceived: itemScore.trim() !== '' ? parseFloat(itemScore) : undefined,
      isCompleted: itemScore.trim() !== '',
    };

    const updatedCourse = {
      ...selectedCourse,
      items: [...selectedCourse.items, newItem],
    };

    const updatedGrades = grades.map((c) => (c.id === selectedCourse.id ? updatedCourse : c));
    onUpdateGrades(updatedGrades);
    setIsAddingItem(false);
    setItemTitle('');
    setItemScore('');
  };

  const handleDeleteItem = (itemId: string) => {
    if (!selectedCourse) return;
    const updatedCourse = {
      ...selectedCourse,
      items: selectedCourse.items.filter((i) => i.id !== itemId),
    };
    const updatedGrades = grades.map((c) => (c.id === selectedCourse.id ? updatedCourse : c));
    onUpdateGrades(updatedGrades);
  };

  const selectedStats = selectedCourse ? calculateCourseStats(selectedCourse) : null;
  const gradeInfo = selectedStats ? getGradeLetterAndGpa(selectedStats.currentPercentage) : null;
  const targetInfo = selectedCourse ? getGradeLetterAndGpa(selectedCourse.targetGradePercent) : null;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* 1. Header with GPA & Target Performance Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Academic Performance & GPA Tracker
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor course averages, track weighted grading breakdowns, and calculate required exam scores.
          </p>
        </div>

        <button
          onClick={() => setIsAddingCourse(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Course</span>
        </button>
      </div>

      {/* GPA & Term Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Cumulative GPA Card */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Term Weighted GPA</span>
            <span className="p-1.5 rounded-md bg-indigo-50 text-indigo-600">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-3xl font-extrabold font-mono text-slate-900 tracking-tight">
              {cumulativeGpa.toFixed(2)}
            </span>
            <span className="text-xs font-medium text-slate-400">/ 4.00 Scale</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-medium pt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>Standing: Dean's Honor Roll Range</span>
          </p>
        </div>

        {/* Total Credit Units */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Enrolled Credits</span>
            <span className="p-1.5 rounded-md bg-sky-50 text-sky-600">
              <BookOpen className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-3xl font-extrabold font-mono text-slate-900 tracking-tight">
              {totalCredits}
            </span>
            <span className="text-xs font-medium text-slate-400">Credit Units</span>
          </div>
          <p className="text-[11px] text-slate-500 pt-1">
            {grades.length} Active Courses Tracked
          </p>
        </div>

        {/* Highest Current Grade */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Highest Course Standing</span>
            <span className="p-1.5 rounded-md bg-emerald-50 text-emerald-600">
              <GraduationCap className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-3xl font-extrabold font-mono text-emerald-700 tracking-tight">
              SWE 240
            </span>
          </div>
          <p className="text-[11px] text-emerald-600 font-medium pt-1">
            Current Average: 95.0% (A)
          </p>
        </div>

        {/* Grading Scale Standard */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Grading System</span>
            <span className="p-1.5 rounded-md bg-amber-50 text-amber-600">
              <Percent className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-xl font-bold text-slate-800 tracking-tight">
              Standard 4.0
            </span>
          </div>
          <p className="text-[11px] text-slate-500 pt-1">
            Weighted by Syllabus Components
          </p>
        </div>
      </div>

      {/* Main Two-Column Course View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Course Selector List */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Enrolled Courses ({grades.length})
            </h3>
          </div>

          <div className="divide-y divide-slate-100">
            {grades.map((course) => {
              const stats = calculateCourseStats(course);
              const info = getGradeLetterAndGpa(stats.completedWeight > 0 ? stats.currentPercentage : course.targetGradePercent);
              const isSelected = course.id === selectedCourseId;

              return (
                <button
                  key={course.id}
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`w-full p-4 text-left transition-colors flex items-center justify-between cursor-pointer ${
                    isSelected ? 'bg-indigo-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 font-mono">
                        {course.courseCode}
                      </span>
                      <span className="text-xs text-slate-400">· {course.credits} cr</span>
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">
                      {course.courseName}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${Math.min(100, stats.completedWeight)}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        {stats.completedWeight}% graded
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-md border font-mono ${info.colorClass}`}>
                      {stats.completedWeight > 0 ? `${stats.currentPercentage}%` : 'TBD'}
                    </span>
                    <p className="text-[11px] font-medium text-slate-400 mt-1">
                      Target: {course.targetGradePercent}%
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Course Detail & What-If Calculator */}
        {selectedCourse && selectedStats && (
          <div className="lg:col-span-2 space-y-6">
            {/* Course Header Banner */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-1 text-xs font-bold font-mono bg-slate-100 text-slate-800 rounded">
                      {selectedCourse.courseCode}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      {selectedCourse.courseName}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedCourse.credits} Credit Hours · Target Grade: {selectedCourse.targetGradePercent}% ({targetInfo?.letter})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xs text-slate-400">Current Standing</span>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-black font-mono text-slate-900">
                        {selectedStats.completedWeight > 0 ? `${selectedStats.currentPercentage}%` : '—'}
                      </span>
                      {gradeInfo && selectedStats.completedWeight > 0 && (
                        <span className={`px-2 py-0.5 text-xs font-bold rounded border ${gradeInfo.colorClass}`}>
                          {gradeInfo.letter}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* What-If Academic Predictor Box */}
              <div className="p-4 rounded-lg bg-indigo-50/70 border border-indigo-100 space-y-2">
                <div className="flex items-center gap-2 text-indigo-900">
                  <Calculator className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    "What-If" Exam Score Predictor
                  </h4>
                </div>

                {selectedStats.remainingWeight === 0 ? (
                  <p className="text-xs text-indigo-900 leading-relaxed">
                    All coursework deliverables are complete. Final Course Grade achieved:{' '}
                    <strong>{selectedStats.currentPercentage}% ({gradeInfo?.letter})</strong>.
                  </p>
                ) : selectedStats.isAlreadyGuaranteed ? (
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    🎉 Outstanding work! You have already accumulated enough weighted points to secure your target grade of{' '}
                    <strong>{selectedCourse.targetGradePercent}%</strong>, even before completing remaining items.
                  </p>
                ) : selectedStats.requiredRemainingScore !== null && selectedStats.requiredRemainingScore <= 100 ? (
                  <div className="text-xs text-indigo-950 leading-relaxed space-y-1">
                    <p>
                      To secure your target grade of <strong>{selectedCourse.targetGradePercent}% ({targetInfo?.letter})</strong> across the remaining{' '}
                      <strong>{selectedStats.remainingWeight}%</strong> of the syllabus:
                    </p>
                    <div className="inline-flex items-center gap-2 p-2 bg-white rounded border border-indigo-200 mt-1">
                      <span className="text-xs font-medium text-slate-600">Required Remaining Average:</span>
                      <span className="text-sm font-extrabold font-mono text-indigo-700">
                        {selectedStats.requiredRemainingScore}%
                      </span>
                      <span className="text-[11px] text-slate-400">on upcoming assignments & exams</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-amber-800 leading-relaxed">
                    ⚠️ Hitting {selectedCourse.targetGradePercent}% is mathematically challenging based on completed weights. Consider targeting a high B+ ({selectedCourse.targetGradePercent - 5}%) by scoring strongly on the final exam.
                  </p>
                )}
              </div>
            </div>

            {/* Course Grade Items Breakdown */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Graded Deliverables & Weights
                  </h4>
                  <p className="text-xs text-slate-500">
                    Total weight configured: {selectedStats.totalWeightConfigured}% / 100%
                  </p>
                </div>

                <button
                  onClick={() => setIsAddingItem(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Deliverable</span>
                </button>
              </div>

              {/* Items Table */}
              <div className="divide-y divide-slate-100">
                {selectedCourse.items.map((item) => {
                  const percentScore = item.scoreReceived !== undefined
                    ? Math.round((item.scoreReceived / item.scorePossible) * 100)
                    : null;

                  return (
                    <div
                      key={item.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {item.category}
                          </span>
                          <span className="text-sm font-medium text-slate-900 truncate">
                            {item.title}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Weight: <strong className="text-slate-700 font-mono">{item.weightPercent}%</strong> of course grade
                        </p>
                      </div>

                      <div className="flex items-center gap-4 self-end sm:self-auto">
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-slate-500">Score:</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="TBD"
                            value={item.scoreReceived !== undefined ? item.scoreReceived : ''}
                            onChange={(e) => {
                              const val = e.target.value.trim() === '' ? undefined : parseFloat(e.target.value);
                              handleScoreChange(item.id, val);
                            }}
                            className="w-18 px-2 py-1 text-xs font-mono font-semibold border border-slate-300 rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none text-center"
                          />
                          <span className="text-xs text-slate-400">/ 100</span>
                        </div>

                        {percentScore !== null ? (
                          <span className="w-14 text-right text-xs font-bold font-mono text-slate-800">
                            {percentScore}%
                          </span>
                        ) : (
                          <span className="w-14 text-right text-xs text-slate-400 italic">
                            Upcoming
                          </span>
                        )}

                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Delete deliverable"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {selectedCourse.items.length === 0 && (
                  <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                    <p>No deliverables recorded yet for {selectedCourse.courseCode}.</p>
                    <button
                      onClick={() => setIsAddingItem(true)}
                      className="text-indigo-600 font-semibold hover:underline"
                    >
                      Add your syllabus breakdown
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Course Modal */}
      {isAddingCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Add New Course to Track</h3>
            <form onSubmit={handleAddCourse} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Course Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS 304 or MATH 215"
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Operating Systems"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Credits
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={newCredits}
                    onChange={(e) => setNewCredits(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Grade (%)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingCourse(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs cursor-pointer"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Deliverable Item Modal */}
      {isAddingItem && selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Add Deliverable for {selectedCourse.courseCode}
            </h3>
            <form onSubmit={handleAddItem} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deliverable Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Midterm 2 or Lab 4"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="Assignment">Assignment</option>
                    <option value="Quiz">Quiz</option>
                    <option value="Midterm">Midterm</option>
                    <option value="Project">Project</option>
                    <option value="Final Exam">Final Exam</option>
                    <option value="Participation">Participation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Weight (% of grade)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={itemWeight}
                    onChange={(e) => setItemWeight(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Score Received (Leave blank if upcoming)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Leave empty if not graded yet"
                  value={itemScore}
                  onChange={(e) => setItemScore(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingItem(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs cursor-pointer"
                >
                  Save Deliverable
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
