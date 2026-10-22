import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Flame,
  Layers,
  Award,
  ArrowRight,
} from 'lucide-react';
import { FlashcardDeck, Flashcard, Task, StudySession } from '../../types';
import { SAMPLE_EXAMS } from '../../utils/sampleData';

interface ExamRevisionViewProps {
  decks: FlashcardDeck[];
  tasks: Task[];
  onUpdateDecks: (decks: FlashcardDeck[]) => void;
  onAddRevisionTask: (task: {
    title: string;
    subject: string;
    deadline: string;
    estimatedHours: number;
    priority: any;
    notes: string;
  }) => void;
}

export const ExamRevisionView: React.FC<ExamRevisionViewProps> = ({
  decks,
  tasks,
  onUpdateDecks,
  onAddRevisionTask,
}) => {
  const [activeTab, setActiveTab] = useState<'exams' | 'flashcards'>('exams');
  const [selectedDeckId, setSelectedDeckId] = useState<string>(decks[0]?.id || '');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showRoadmapModalForExam, setShowRoadmapModalForExam] = useState<any | null>(null);
  const [scheduledSuccessMsg, setScheduledSuccessMsg] = useState<string | null>(null);

  // New flashcard modal state
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  const selectedDeck = decks.find((d) => d.id === selectedDeckId) || decks[0];
  const currentCard: Flashcard | undefined = selectedDeck?.cards[cardIndex];

  // Calculate days remaining helper
  const getExamCountdown = (examDateStr: string) => {
    const diffMs = new Date(examDateStr).getTime() - Date.now();
    if (diffMs <= 0) return { days: 0, hours: 0, isPast: true };
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return { days, hours, isPast: false };
  };

  // Flip card
  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNextCard = () => {
    if (!selectedDeck) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % selectedDeck.cards.length);
  };

  const handlePrevCard = () => {
    if (!selectedDeck) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + selectedDeck.cards.length) % selectedDeck.cards.length);
  };

  const handleRateMastery = (level: 'learning' | 'reviewing' | 'mastered') => {
    if (!selectedDeck || !currentCard) return;

    const updatedCards = selectedDeck.cards.map((c, idx) =>
      idx === cardIndex ? { ...c, masteryLevel: level, lastReviewed: new Date().toISOString() } : c
    );

    const updatedDecks = decks.map((d) =>
      d.id === selectedDeck.id ? { ...d, cards: updatedCards } : d
    );

    onUpdateDecks(updatedDecks);
    handleNextCard();
  };

  const handleAddCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeck || !newFront.trim() || !newBack.trim()) return;

    const newCard: Flashcard = {
      id: `fc-${Date.now()}`,
      deckId: selectedDeck.id,
      front: newFront.trim(),
      back: newBack.trim(),
      masteryLevel: 'learning',
    };

    const updatedDeck = {
      ...selectedDeck,
      cards: [...selectedDeck.cards, newCard],
    };

    const updatedDecks = decks.map((d) => (d.id === selectedDeck.id ? updatedDeck : d));
    onUpdateDecks(updatedDecks);
    setIsAddingCard(false);
    setNewFront('');
    setNewBack('');
    setCardIndex(updatedDeck.cards.length - 1);
  };

  // Schedule Spaced Repetition Roadmap
  const handleScheduleRevisionMilestones = (exam: any) => {
    const examDate = new Date(exam.examDate);

    // 4 Milestones
    const milestones = [
      {
        title: `${exam.subject} Exam Prep: Phase 1 (Core Concepts & Lectures)`,
        offsetDays: 7,
        hours: 3.5,
        notes: 'Review all lecture slides, textbook concept chapters, and highlight weak areas.',
      },
      {
        title: `${exam.subject} Exam Prep: Phase 2 (Problem Sets & Past Exams)`,
        offsetDays: 4,
        hours: 4.0,
        notes: 'Complete 2 previous midterm exams under open-note conditions, analyzing mistakes.',
      },
      {
        title: `${exam.subject} Exam Prep: Phase 3 (Timed Mock Exam Simulation)`,
        offsetDays: 2,
        hours: 3.0,
        notes: 'Simulate full exam duration under timed test conditions without notes.',
      },
      {
        title: `${exam.subject} Exam Prep: Phase 4 (High-Yield Formula Review)`,
        offsetDays: 1,
        hours: 2.0,
        notes: 'Final active recall pass of cheatsheet, key definitions, and formulas. Sleep early!',
      },
    ];

    milestones.forEach((m) => {
      const deadlineDate = new Date(examDate.getTime() - m.offsetDays * 24 * 60 * 60 * 1000);
      onAddRevisionTask({
        title: m.title,
        subject: exam.subject,
        deadline: deadlineDate.toISOString(),
        estimatedHours: m.hours,
        priority: 'High',
        notes: m.notes,
      });
    });

    setShowRoadmapModalForExam(null);
    setScheduledSuccessMsg(`Added 4 spaced-repetition study milestones for ${exam.subject} to your tasks!`);
    setTimeout(() => setScheduledSuccessMsg(null), 4000);
  };

  // Deck stats
  const masteredCount = selectedDeck?.cards.filter((c) => c.masteryLevel === 'mastered').length || 0;
  const reviewingCount = selectedDeck?.cards.filter((c) => c.masteryLevel === 'reviewing').length || 0;
  const learningCount = selectedDeck?.cards.filter((c) => c.masteryLevel === 'learning').length || 0;
  const masteryPercentage = selectedDeck?.cards.length
    ? Math.round((masteredCount / selectedDeck.cards.length) * 100)
    : 0;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header & Segmented Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Exam Countdown & Spaced-Repetition Hub
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Countdown to midterms, generate 4-phase revision roadmaps, and practice active recall with flashcards.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('exams')}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
              activeTab === 'exams'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Exam Schedule</span>
          </button>
          <button
            onClick={() => setActiveTab('flashcards')}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer ${
              activeTab === 'flashcards'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Flashcards ({decks.reduce((sum, d) => sum + d.cards.length, 0)})</span>
          </button>
        </div>
      </div>

      {scheduledSuccessMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{scheduledSuccessMsg}</span>
        </div>
      )}

      {/* VIEW A: EXAM COUNTDOWN & ROADMAP */}
      {activeTab === 'exams' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SAMPLE_EXAMS.map((exam) => {
              const countdown = getExamCountdown(exam.examDate);
              const formattedDate = new Date(exam.examDate).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              return (
                <div
                  key={exam.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-5 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 text-xs font-bold font-mono bg-indigo-50 text-indigo-700 rounded border border-indigo-100">
                        {exam.subject}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 font-mono">
                        Weight: {exam.weightPercent}% of Final Grade
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {exam.title}
                    </h3>

                    <div className="space-y-1.5 text-xs text-slate-500 pt-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-medium text-slate-700">{formattedDate}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Venue: {exam.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Countdown Ticker Box */}
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Countdown to Exam
                      </p>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="text-2xl font-black font-mono text-indigo-900">
                          {countdown.days}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">days</span>
                        <span className="text-xl font-black font-mono text-indigo-900 ml-1">
                          {countdown.hours}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">hrs</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setShowRoadmapModalForExam(exam)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generate Spaced Roadmap</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Spaced Repetition Methodology Card */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-3">
            <div className="flex items-center gap-2 text-indigo-900">
              <Award className="w-4 h-4 text-indigo-600" />
              <h4 className="text-sm font-bold">
                The Science of Spaced-Repetition Exam Preparation
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              UniPilot AI structures exam revision into four research-backed phases to counter the Ebbinghaus forgetting curve. Instead of cramming 14 hours the night before, your workload is distributed evenly into conceptual synthesis, active recall problem-solving, timed mock simulation, and high-yield review.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-900 block">Phase 1: Day -7</span>
                <span className="text-slate-500 text-[11px]">Lectures & Concept Mapping</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-900 block">Phase 2: Day -4</span>
                <span className="text-slate-500 text-[11px]">Problem Sets & Past Midterms</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-900 block">Phase 3: Day -2</span>
                <span className="text-slate-500 text-[11px]">Timed Simulation Under Exam Rules</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-900 block">Phase 4: Day -1</span>
                <span className="text-slate-500 text-[11px]">Formula Sheet & Active Recall</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW B: INTERACTIVE FLASHCARDS */}
      {activeTab === 'flashcards' && (
        <div className="space-y-6">
          {/* Deck Selector & Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                Select Course Deck:
              </label>
              <select
                value={selectedDeckId}
                onChange={(e) => {
                  setSelectedDeckId(e.target.value);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-white"
              >
                {decks.map((deck) => (
                  <option key={deck.id} value={deck.id}>
                    {deck.subject} — {deck.title} ({deck.cards.length} cards)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Mastery:</span>
                <span className="font-mono font-bold text-emerald-700">{masteryPercentage}%</span>
                <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600" style={{ width: `${masteryPercentage}%` }} />
                </div>
              </div>

              <button
                onClick={() => setIsAddingCard(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Card</span>
              </button>
            </div>
          </div>

          {/* Flashcard Presentation Canvas */}
          {selectedDeck && currentCard && (
            <div className="flex flex-col items-center max-w-xl mx-auto space-y-4">
              {/* Card counter */}
              <div className="w-full flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Card {cardIndex + 1} of {selectedDeck.cards.length}</span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                  currentCard.masteryLevel === 'mastered'
                    ? 'bg-emerald-50 text-emerald-700'
                    : currentCard.masteryLevel === 'reviewing'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-amber-50 text-amber-700'
                }`}>
                  {currentCard.masteryLevel}
                </span>
              </div>

              {/* 3D Flip Card Container */}
              <div
                onClick={handleFlip}
                className="w-full h-72 bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-8 flex flex-col justify-between cursor-pointer hover:border-indigo-400 transition-all select-none relative"
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono font-semibold uppercase tracking-wider text-[11px] text-indigo-600">
                    {isFlipped ? 'ANSWER / EXPLANATION' : 'CONCEPT / PROMPT'}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <RotateCcw className="w-3 h-3" />
                    <span>Click to flip</span>
                  </span>
                </div>

                {/* Card text */}
                <div className="my-auto text-center px-4">
                  <p className={`leading-relaxed whitespace-pre-line ${
                    isFlipped
                      ? 'text-sm font-normal text-slate-700 font-sans'
                      : 'text-base font-bold text-slate-900 tracking-tight'
                  }`}>
                    {isFlipped ? currentCard.back : currentCard.front}
                  </p>
                </div>

                <div className="text-center text-[11px] text-slate-400">
                  {selectedDeck.subject}
                </div>
              </div>

              {/* Mastery Scoring Buttons (when flipped) */}
              <div className="w-full grid grid-cols-3 gap-2.5 pt-2">
                <button
                  onClick={() => handleRateMastery('learning')}
                  className="py-2.5 px-3 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors cursor-pointer"
                >
                  Need Review
                </button>
                <button
                  onClick={() => handleRateMastery('reviewing')}
                  className="py-2.5 px-3 text-xs font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
                >
                  Review Soon
                </button>
                <button
                  onClick={() => handleRateMastery('mastered')}
                  className="py-2.5 px-3 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer"
                >
                  Mastered (Got It)
                </button>
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center gap-4 pt-2">
                <button
                  onClick={handlePrevCard}
                  className="p-2 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-lg shadow-xs cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleFlip}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Flip Card</span>
                </button>
                <button
                  onClick={handleNextCard}
                  className="p-2 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-lg shadow-xs cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Spaced Repetition Confirmation Modal */}
      {showRoadmapModalForExam && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-900">
                Generate 4-Phase Revision Plan for {showRoadmapModalForExam.subject}
              </h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              This will automatically schedule 4 milestone review sessions leading up to{' '}
              <strong>{showRoadmapModalForExam.title}</strong> directly into your Tasks and Daily Planner:
            </p>

            <div className="space-y-2 text-xs text-slate-700">
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200 flex justify-between">
                <span>Phase 1 (7d out): Core Lectures & Note Synthesis</span>
                <span className="font-mono font-semibold text-slate-900">3.5h</span>
              </div>
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200 flex justify-between">
                <span>Phase 2 (4d out): Problem Sets & Past Midterm Drill</span>
                <span className="font-mono font-semibold text-slate-900">4.0h</span>
              </div>
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200 flex justify-between">
                <span>Phase 3 (2d out): Timed Mock Exam Simulation</span>
                <span className="font-mono font-semibold text-slate-900">3.0h</span>
              </div>
              <div className="p-2.5 rounded bg-slate-50 border border-slate-200 flex justify-between">
                <span>Phase 4 (1d out): High-Yield Cheat Sheet Review</span>
                <span className="font-mono font-semibold text-slate-900">2.0h</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowRoadmapModalForExam(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleScheduleRevisionMilestones(showRoadmapModalForExam)}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Confirm & Add to Schedule</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Flashcard Modal */}
      {isAddingCard && selectedDeck && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Add Card to {selectedDeck.subject}
            </h3>
            <form onSubmit={handleAddCardSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Front (Concept / Question)
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. What is the difference between TCP and UDP?"
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Back (Explanation / Answer)
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="e.g. TCP is connection-oriented, reliable, with congestion control..."
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingCard(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs cursor-pointer"
                >
                  Save Flashcard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
