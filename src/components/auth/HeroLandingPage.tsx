import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  Zap,
  BookOpen,
  Check,
  GraduationCap,
  Flame,
  Play,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Star,
  Layers,
  Award,
} from 'lucide-react';
import { UniPilotLogo, UniPilotEmblem } from '../common/UniPilotLogo';

interface HeroLandingPageProps {
  onGoToLogin: () => void;
  onGoToRegister: () => void;
  onExploreDemo: () => void;
}

export const HeroLandingPage: React.FC<HeroLandingPageProps> = ({
  onGoToLogin,
  onGoToRegister,
  onExploreDemo,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      q: 'Is UniPilot completely free for college students?',
      a: 'Yes, 100% free! UniPilot is designed as an open academic productivity tool for university students. There are no paywalls, hidden fees, or credit cards required.',
    },
    {
      q: 'Can I test it out before creating an account?',
      a: 'Yes! Click "Explore Live Demo" in the top bar or hero section. You will instantly get full access to a sample student workspace pre-loaded with realistic courses, assignments, and study schedules.',
    },
    {
      q: 'How does the study planner prevent cramming?',
      a: 'You set your comfortable daily study budget (for example, 3.5 hours per day). UniPilot takes your upcoming assignments, divides long tasks into bite-sized 1.5-hour sessions, and spaces them out across the week before the deadline. It will never schedule study sessions after a due date.',
    },
    {
      q: 'What is the "What-If" Grade Calculator?',
      a: 'You enter your syllabus grade weights (like Homework 25%, Midterm 25%, Final Exam 50%). UniPilot tracks what you have received so far and calculates the exact score you need on your remaining deliverables to secure an A, A-, or B+.',
    },
    {
      q: 'Does it work for my specific major and courses?',
      a: 'Absolutely. Whether you are studying Computer Science, Pre-Med, Business, Engineering, Psychology, or Literature, UniPilot adapts to your specific courses, grading scales, and study pace.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* 1. Marketing Navigation Bar */}
      <header className="h-16 px-6 lg:px-12 bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 flex items-center justify-between gap-6">
        {/* Brand Zone */}
        <div className="flex items-center shrink-0 cursor-pointer" onClick={onExploreDemo}>
          <UniPilotLogo className="h-8 sm:h-9" showTagline={false} />
        </div>

        {/* Student-Friendly Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600">
          <a href="#how-it-works" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
            How It Works
          </a>
          <a href="#features" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
            Features
          </a>
          <a href="#planner" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
            Study Planner
          </a>
          <a href="#gpa-tracker" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
            Grades & GPA
          </a>
          <a href="#faq" className="hover:text-indigo-600 transition-colors whitespace-nowrap">
            FAQ
          </a>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onExploreDemo}
            className="hidden sm:inline-flex text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Live Demo
          </button>
          <button
            onClick={onGoToLogin}
            className="text-xs font-semibold text-slate-700 hover:text-slate-900 px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            Sign In
          </button>
          <button
            onClick={onGoToRegister}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            Get Started Free
          </button>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="pt-16 pb-20 px-6 lg:px-12 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-5">
          {/* Friendly pill badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-xs text-indigo-700 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>The Personal Academic Assistant for University Life</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12] text-balance">
            Ace your classes without the 3 AM all-nighters.
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
            UniPilot turns chaotic course syllabi, approaching deadlines, and heavy assignments into a calm, realistic study plan that actually fits your schedule.
          </p>

          {/* Action CTAs */}
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              onClick={onGoToRegister}
              className="w-full sm:w-auto px-7 py-3.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onExploreDemo}
              className="w-full sm:w-auto px-7 py-3.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-3.5 h-3.5 text-indigo-600 fill-current" />
              <span>Explore Interactive Demo</span>
            </button>
          </div>

          {/* Trust bullet line */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              100% Free to use
            </span>
            <span>·</span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              No credit card required
            </span>
            <span>·</span>
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              Works on laptops & mobile
            </span>
          </div>
        </div>

        {/* 2.5. Attention-Grabbing Hero Student Photo Showcase */}
        <div className="mt-12 max-w-5xl mx-auto">
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 shadow-xl bg-slate-900 group">
            {/* Real Student Study Photo */}
            <img
              src="/src/assets/images/students_studying_hero_1792550389506.jpg"
              alt="University students studying productively with laptops in bright library"
              referrerPolicy="no-referrer"
              className="w-full h-64 sm:h-96 md:h-[430px] object-cover opacity-90 group-hover:scale-[1.02] transition-transform duration-700"
            />

            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent pointer-events-none" />

            {/* Floating Top Pill */}
            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2">
              <div className="px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-white/80 shadow-md flex items-center gap-2 text-xs font-semibold text-slate-900">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Over 10,000 university students studying smarter this term</span>
              </div>
            </div>

            {/* Floating Glass Badges */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 text-white">
              <div className="max-w-md space-y-1.5">
                <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-300 font-semibold">
                  Zero 3 AM Cramming
                </span>
                <h3 className="text-base sm:text-xl font-bold text-white drop-shadow-sm">
                  Turn your toughest semester into your most confident one.
                </h3>
                <p className="text-xs text-slate-200/90 hidden sm:block">
                  Realistic daily study limits, automated syllabus extraction, and instant what-if grade predictions.
                </p>
              </div>

              {/* Floating Stat Chip */}
              <div className="p-3 rounded-xl bg-slate-900/80 backdrop-blur-md border border-white/20 shadow-lg shrink-0 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-mono text-slate-300">Target GPA</p>
                  <p className="text-sm font-bold text-white">3.85 · Dean's List Pace</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Interactive Student Dashboard Focal Preview Card */}
        <div className="mt-14 max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
          {/* Subheading above preview */}
          <div className="px-6 pt-5 pb-2 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Live Workspace Preview</p>
              <h4 className="text-sm sm:text-base font-bold text-slate-900">Inside Alex's University Dashboard</h4>
            </div>
            <button
              onClick={onExploreDemo}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Click to interact with live demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mock Browser Header */}
          <div className="px-5 py-3.5 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="ml-2 font-mono text-[11px] text-slate-500">
                unipilot.app / dashboard / alex-mercer
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-500 font-medium">
              <span className="text-slate-800 font-semibold">Pacific University</span>
              <span>·</span>
              <span>Term 1, Week 7</span>
            </div>
          </div>

          {/* Mock Dashboard Body Preview */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Good morning, Alex 👋</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Computer Science & Math · 3 upcoming assignments this week
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-md">
                  1 Urgent (Due in 36h)
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-md">
                  GPA: 3.82 (Dean's List)
                </span>
              </div>
            </div>

            {/* Two Column Sample Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              {/* Upcoming Deadlines Sample Box */}
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/40 space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    <span>Deadlines Requiring Attention</span>
                  </span>
                  <span className="text-[11px] text-indigo-600 font-semibold">Priority Triage</span>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900 text-xs">CS 304 Process Scheduler Lab</p>
                      <p className="text-[11px] text-slate-500">6.0 hours effort · High Priority</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                      Due in 36h
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900 text-xs">MATH 215 Problem Set 4: Eigenvalues</p>
                      <p className="text-[11px] text-slate-500">3.5 hours effort · Medium Priority</p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-600">Due in 5 days</span>
                  </div>
                </div>
              </div>

              {/* Today's Study Sessions Sample Box */}
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/40 space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    <span>Today's Study Plan (3.0h / 3.5h Budget)</span>
                  </span>
                  <span className="text-[11px] text-emerald-700 font-semibold">Balanced Pace</span>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-200/60 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <div>
                        <p className="font-semibold text-slate-900 line-through text-slate-400 text-xs">
                          Block 1: Scheduler Architecture
                        </p>
                        <p className="text-[11px] text-slate-400">CS 304 · 1.5h block completed</p>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-emerald-700">Done</span>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-4 h-4 rounded-full border-2 border-indigo-400" />
                      <div>
                        <p className="font-bold text-slate-900 text-xs">
                          Block 2: Mutex & Concurrency Drill
                        </p>
                        <p className="text-[11px] text-slate-500">CS 304 · 1.5h session scheduled</p>
                      </div>
                    </div>
                    <button
                      onClick={onExploreDemo}
                      className="px-2 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>Start Focus</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Demo CTA Footer Bar */}
            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-indigo-900 font-medium">
                Want to test out the full dashboard with your own courses?
              </span>
              <button
                onClick={onExploreDemo}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                Try the Interactive Demo Now →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works in 3 Simple Steps */}
      <section id="how-it-works" className="py-20 px-6 lg:px-12 bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Simple 3-Step Routine
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How UniPilot keeps you ahead of every class
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              No complicated setups or dozens of empty spreadsheets. Just add your assignments and let UniPilot handle the schedule.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="space-y-4 p-6 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Drop in your syllabus or assignment
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload your course PDF or use the Smart Quick-Add bar. UniPilot automatically picks up the due date, course code, and workload so you never have to manually input tedious details.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-4 p-6 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Get a realistic daily study plan
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Set how many hours you want to study each day. UniPilot splits massive 8-hour lab reports into bite-sized 1.5h study blocks across the week—never overbooking your day.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-4 p-6 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Study with focus & protect your GPA
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Lock in with the built-in Pomodoro focus timer and background rain sounds. Watch your cumulative GPA grow and know exactly what you need on the final to get an A.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Student-Centered Feature Highlights */}
      <section id="features" className="py-20 px-6 lg:px-12 max-w-6xl mx-auto space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
            Built For Real Students
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Everything you need to survive & thrive this semester
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            Designed for clarity, zero clutter, and genuine academic peace of mind.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Deadlines */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3 hover:border-indigo-300 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Never Miss a Due Date</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transparent urgency labels instantly flag what is due within 36 hours. Sort by earliest deadline, workload, or course in one click.
            </p>
          </div>

          {/* Card 2: Study Planner */}
          <div id="planner" className="p-6 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3 hover:border-indigo-300 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Balanced Daily Study Planner</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Long assignments are divided into manageable sessions. You will never be assigned 10 hours in a single day or study sessions after a due date.
            </p>
          </div>

          {/* Card 3: GPA & What-If */}
          <div id="gpa-tracker" className="p-6 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3 hover:border-indigo-300 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">"What-If" Grade Predictor</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Wondering if you can still get an A? Our built-in calculator tells you the exact score you need on remaining exams to secure your target grade.
            </p>
          </div>

          {/* Card 4: Exam Spaced Repetition */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3 hover:border-indigo-300 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Exam Countdown & Revision</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Countdown to midterms and generate 4-phase revision plans (Concept Review, Problem Sets, Mock Test, Formula Sheet) with one click.
            </p>
          </div>

          {/* Card 5: Flashcards */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3 hover:border-indigo-300 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Active Recall Flashcards</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Practice key course concepts with interactive flip cards. Mark cards as *Need Review* or *Mastered* to lock in retention before exam day.
            </p>
          </div>

          {/* Card 6: Focus Timer & Audio */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3 hover:border-indigo-300 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Play className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Focus Mode with Study Sounds</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Block out campus distractions with built-in soothing rain and white noise. Run 25-minute Pomodoro sessions and log your study hours.
            </p>
          </div>
        </div>

        {/* 5.5 Spotlight Card: Deep Work & Anti-Burnout */}
        <div className="mt-16 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Photo Column */}
          <div className="lg:col-span-5 relative bg-slate-950 overflow-hidden min-h-[300px] lg:min-h-[420px]">
            <img
              src="/src/assets/images/student_laptop_focus_1792550390050.jpg"
              alt="Focused college student studying with headphones on laptop in campus cafe"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

            {/* In-Image Floating Badges */}
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-[11px] font-semibold text-emerald-300 border border-emerald-400/30 flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Ambient Rain Study Sound Active</span>
              </span>
            </div>

            <div className="absolute bottom-4 left-4 right-4">
              <div className="p-3 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/10 text-white text-xs space-y-1">
                <p className="font-bold text-white flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>25-Minute Focused Study Block</span>
                </p>
                <p className="text-[11px] text-slate-300">
                  CS 304 Operating Systems Lab · Task 2 of 4
                </p>
              </div>
            </div>
          </div>

          {/* Description Column */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Built For Real Student Energy
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Work deeply when you need to. Rest with zero guilt.
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Most task managers treat you like a machine. UniPilot understands that cramming 8 hours before a deadline ruins your sleep and grades.
              </p>
            </div>

            <div className="space-y-3.5 text-xs text-slate-700">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block text-xs">Human-Paced Daily Budgets</strong>
                  <span className="text-slate-500 text-[11px]">
                    Set 3.5h/day (or whatever fits your schedule). Tasks are distributed into bite-sized 1.5h sessions so you are never overwhelmed.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block text-xs">Built-In Campus Study Noise</strong>
                  <span className="text-slate-500 text-[11px]">
                    No external apps needed. Launch rainfall, gentle waves, or white noise directly inside the focus timer.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <strong className="text-slate-900 block text-xs">Syllabus Grade Protection</strong>
                  <span className="text-slate-500 text-[11px]">
                    High-impact final projects automatically receive higher scheduling priority than 1% weekly quizzes.
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onExploreDemo}
                className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer w-fit"
              >
                <span>Try Focus Timer in Demo Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Student Testimonials / Social Proof */}
      <section className="py-20 px-6 lg:px-12 bg-slate-100/60 border-y border-slate-200">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Loved by university students
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Here is how UniPilot changes the semester for students taking heavy course loads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "I used to juggle deadlines across 5 different syllabi on Canvas and still missed an assignment. UniPilot organized my entire semester and keeps my days completely manageable."
              </p>
              <div>
                <p className="text-xs font-bold text-slate-900">Maya K.</p>
                <p className="text-[11px] text-slate-500">2nd Year Biology & Chemistry</p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "The 'What-If' grade calculator is a lifesaver before finals week. It told me I needed an 89% on the final to keep my A-, which took away all my exam anxiety."
              </p>
              <div>
                <p className="text-xs font-bold text-slate-900">Daniel S.</p>
                <p className="text-[11px] text-slate-500">Computer Science Sophomore</p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "The daily study hours budget is the best feature. I study 3 hours every afternoon, check off my sessions, and I actually have free evenings with zero guilt."
              </p>
              <div>
                <p className="text-xs font-bold text-slate-900">Priya R.</p>
                <p className="text-[11px] text-slate-500">Economics & Finance Major</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions (FAQ) */}
      <section id="faq" className="py-20 px-6 lg:px-12 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
            Got Questions?
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Everything you need to know about how UniPilot helps your college workflow.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-slate-900 cursor-pointer hover:text-indigo-600"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Call to Action Banner */}
      <section className="py-18 px-6 lg:px-12 bg-indigo-900 text-white text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-800 text-xs text-indigo-200 font-semibold">
            <Award className="w-3.5 h-3.5" />
            <span>Start Your Most Organized Semester Yet</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Take the stress out of your coursework today.
          </h2>

          <p className="text-xs sm:text-sm text-indigo-200 leading-relaxed">
            Join students using UniPilot to organize their courses, track deadlines, boost their GPA, and protect their free time.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onGoToRegister}
              className="w-full sm:w-auto px-7 py-3.5 text-xs sm:text-sm font-bold text-indigo-950 bg-white hover:bg-indigo-50 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Create Free Student Account
            </button>
            <button
              onClick={onExploreDemo}
              className="w-full sm:w-auto px-7 py-3.5 text-xs sm:text-sm font-semibold text-white bg-indigo-800 hover:bg-indigo-700 rounded-xl border border-indigo-700 transition-colors cursor-pointer"
            >
              Explore Interactive Demo
            </button>
          </div>

          <p className="text-[11px] text-indigo-300">
            No credit card required · Instant setup in 60 seconds
          </p>
        </div>
      </section>

      {/* 9. Clean Marketing Footer */}
      <footer className="py-10 px-6 lg:px-12 border-t border-slate-200 bg-white text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <UniPilotLogo className="h-7" showTagline={true} />
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="hidden sm:inline text-slate-500">The Personal Academic Automation Assistant</span>
          </div>
          <div className="flex items-center gap-5 text-slate-500">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#faq" className="hover:text-slate-900 transition-colors">
              FAQ
            </a>
            <button onClick={onGoToLogin} className="hover:text-slate-900 transition-colors cursor-pointer">
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
