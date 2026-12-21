import React from 'react';
import {
  ArrowRight, BookOpen, Calendar, CheckCircle2, ChevronDown, Clock,
  FileText, GraduationCap, LayoutDashboard, ListChecks, Play, Sparkles,
} from 'lucide-react';
import { UniPilotLogo } from '../common/UniPilotLogo';

interface HeroLandingPageProps {
  onGoToLogin: () => void;
  onGoToRegister: () => void;
  onExploreDemo: () => void;
}

const features = [
  { title: 'Tasks & deadlines', description: 'Organize assignments, estimate effort and prioritize upcoming work.', icon: ListChecks },
  { title: 'Study planner', description: 'Build a study schedule around your deadlines and daily time budget.', icon: Calendar, id: 'planner' },
  { title: 'Grades & GPA', description: 'Track grades and explore what-if scenarios for remaining assessments.', icon: GraduationCap, id: 'gpa-tracker' },
  { title: 'Exam revision', description: 'Prepare with flashcards and keep upcoming exams in view.', icon: BookOpen },
  { title: 'Focus timer', description: 'Set aside dedicated study sessions and take intentional breaks.', icon: Clock },
  { title: 'AI & course documents', description: 'Explore academic assistance and document extraction when AI services are configured.', icon: FileText },
];

const steps = [
  ['01', 'Add your coursework', 'Enter assignments, courses and deadlines.'],
  ['02', 'Plan your week', 'Set a daily study budget and organize your sessions.'],
  ['03', 'Make progress', 'Focus on tasks, revise and track your grades.'],
];

const faqs = [
  { q: 'Can I try UniPilot without an account?', a: 'Yes. Explore the interactive demo using sample academic data. No account is needed to open the demo.' },
  { q: 'How does the study planner work?', a: 'It uses your tasks, deadlines and daily study budget to generate a schedule. You can review the plan and adjust it to suit your needs.' },
  { q: 'Do AI features require configuration?', a: 'Some AI and automation features depend on configured backend services. The demo illustrates the student workspace; it does not guarantee that all external integrations are available.' },
  { q: 'Can I use real student information?', a: 'UniPilot is currently a development prototype. Use sample data only until production authentication and privacy protections are ready.' },
];

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-800 cursor-pointer';
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer';
const container = 'mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10';

// Static, illustrative preview. No student records or API calls are used here.
function WorkspacePreview() {
  return (
    <div className="min-w-0 rounded-3xl border border-indigo-100 bg-white p-2 shadow-xl shadow-indigo-950/10 sm:p-3">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          </div>
          <span className="text-xs font-semibold text-slate-600">Sample workspace · illustrative preview</span>
        </div>
        <div className="grid min-w-0 sm:grid-cols-[126px_minmax(0,1fr)]">
          <div className="hidden border-r border-slate-200 bg-white p-3 sm:block" aria-hidden="true">
            <p className="mb-4 text-xs font-bold text-indigo-800">WORKSPACE</p>
            {[{ name: 'Dashboard', icon: LayoutDashboard }, { name: 'My tasks', icon: ListChecks }, { name: 'Study planner', icon: Calendar }, { name: 'Grades', icon: GraduationCap }, { name: 'Revision', icon: BookOpen }].map(({ name, icon: NavIcon }, i) => {
              return <div key={name} className={`mb-1.5 flex items-center gap-2 rounded-lg px-2 py-2 text-[11px] font-medium ${i === 0 ? 'bg-indigo-100 text-indigo-800' : 'text-slate-600'}`}><NavIcon size={14} className="shrink-0" />{name}</div>;
            })}
          </div>
          <div className="min-w-0 p-4 sm:p-5">
            <p className="text-xs font-semibold text-indigo-700">YOUR WEEK AT A GLANCE</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight">Good morning, Alex.</h2>
            <p className="mt-1 text-xs text-slate-600">Here is an example study plan for today.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-200 bg-white p-3"><p className="text-xs text-slate-600">Upcoming tasks</p><p className="mt-1 text-2xl font-bold">3</p></div>
              <div className="rounded-xl border border-slate-200 bg-white p-3"><p className="text-xs text-slate-600">Study budget</p><p className="mt-1 text-2xl font-bold">3.5h</p></div>
            </div>
            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center gap-2 text-sm font-bold"><Calendar size={16} className="text-indigo-700" /> Upcoming deadlines</div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-2.5"><div><p className="text-xs font-semibold">Programming assignment</p><p className="mt-0.5 text-[11px] text-slate-600">Computer Science</p></div><span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">Tomorrow</span></div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5"><div><p className="text-xs font-semibold">Linear algebra revision</p><p className="mt-0.5 text-[11px] text-slate-600">Mathematics</p></div><span className="rounded-full bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-800">In 3 days</span></div>
            </div>
            <div className="mt-3 rounded-xl bg-indigo-700 p-3 text-white">
              <div className="flex items-center gap-2 text-xs font-semibold"><Clock size={15} /> Today's focus</div>
              <div className="mt-2 flex items-center justify-between gap-2"><span className="text-sm font-semibold">Study block 01</span><span className="text-xs">45 min</span></div>
              <div className="mt-2 h-1.5 rounded-full bg-indigo-400" aria-hidden="true"><div className="h-full w-1/3 rounded-full bg-white" /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const HeroLandingPage: React.FC<HeroLandingPageProps> = ({ onGoToLogin, onGoToRegister, onExploreDemo }) => (
  <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-indigo-100">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a>
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className={`${container} flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3`}>
        <a href="#main-content" aria-label="UniPilot AI home" className="shrink-0"><UniPilotLogo className="h-8" /></a>
        <nav aria-label="Main navigation" className="order-last flex w-full flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-slate-600 md:order-none md:w-auto md:gap-6">
          <a href="#features" className="hover:text-indigo-700">Features</a>
          <a href="#how-it-works" className="hover:text-indigo-700">How it works</a>
          <a href="#faq" className="hover:text-indigo-700">FAQ</a>
        </nav>
        <button type="button" onClick={onGoToLogin} className="min-h-10 rounded-lg px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 cursor-pointer">Sign in</button>
      </div>
    </header>

    <main id="main-content" className="scroll-mt-28">
      <section className="border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-sky-50">
        <div className={`${container} grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12 lg:py-20`}>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-800"><Sparkles size={15} /> Academic productivity workspace</div>
            <h1 className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">Study smarter.<br/><span className="text-indigo-700">Stay in control.</span></h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">Bring assignments, study plans, grades and revision into one organized workspace built for university life.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button type="button" onClick={onExploreDemo} className={primary}><Play size={16} /> Explore demo <ArrowRight size={16} /></button>
              <button type="button" onClick={onGoToRegister} className={secondary}>Get started</button>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700"><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={16} className="text-emerald-700" /> Sample workspace</span><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={16} className="text-emerald-700" /> No account for demo</span></div>
            <p className="mt-4 max-w-lg text-xs leading-relaxed text-slate-600">Development prototype: use sample data only. AI and automation availability depends on configuration.</p>
          </div>
          <WorkspacePreview />
        </div>
      </section>

      <section id="features" className={`${container} scroll-mt-28 py-12 sm:py-16`}>
        <div className="mb-7 max-w-2xl"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Your academic toolkit</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Everything you need to plan your semester</h2><p className="mt-2 text-sm leading-relaxed text-slate-600">Keep the essentials together, from the next assignment to exam preparation.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, description, icon: Icon, id }) => <article key={title} id={id} className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Icon size={20} aria-hidden="true" /></div><h3 className="text-base font-bold">{title}</h3><p className="mt-1.5 text-sm leading-relaxed text-slate-600">{description}</p></article>)}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-28 border-y border-slate-200 bg-slate-50">
        <div className={`${container} py-10 sm:py-12`}>
          <h2 className="text-2xl font-extrabold tracking-tight">A simple study routine</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">{steps.map(([number, title, description]) => <article key={number} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-700 text-sm font-bold text-white">{number}</span><div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p></div></article>)}</div>
        </div>
      </section>

      <section id="faq" className={`${container} scroll-mt-28 py-12 sm:py-16`}>
        <div className="grid gap-6 lg:grid-cols-[0.65fr_1.35fr]"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Good to know</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Frequently asked questions</h2><p className="mt-2 text-sm text-slate-600">A few details before you try the workspace.</p></div><div className="space-y-3">{faqs.map(({ q, a }) => <details key={q} className="group rounded-xl border border-slate-200 bg-white"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden"><span>{q}</span><ChevronDown size={17} className="shrink-0 text-indigo-700 group-open:rotate-180" aria-hidden="true" /></summary><p className="border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-600">{a}</p></details>)}</div></div>
      </section>

      <section className={`${container} pb-12 sm:pb-16`}>
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-indigo-950 p-6 text-white sm:p-8 lg:flex-row lg:items-center"><div><h2 className="text-2xl font-bold tracking-tight">Ready to organize your next study session?</h2><p className="mt-2 text-sm text-indigo-200">Explore the sample workspace and see how UniPilot fits your routine.</p></div><button type="button" onClick={onExploreDemo} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 hover:bg-indigo-50 cursor-pointer">Open demo <ArrowRight size={16} /></button></div>
      </section>
    </main>
    <footer className="border-t border-slate-200 bg-slate-50"><div className={`${container} flex flex-wrap items-center justify-between gap-4 py-6`}><div><UniPilotLogo className="h-8" showTagline /><p className="mt-2 text-xs text-slate-600">An academic productivity project.</p></div><nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600"><a href="#features" className="hover:text-indigo-700">Features</a><a href="#faq" className="hover:text-indigo-700">FAQ</a><button type="button" onClick={onGoToLogin} className="hover:text-indigo-700 cursor-pointer">Sign in</button></nav></div></footer>
  </div>
);
