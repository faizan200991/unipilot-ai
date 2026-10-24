import React, { useState } from 'react';
import { Sparkles, ArrowLeft, AlertCircle, Lock, Mail, User, School, BookOpen, Clock } from 'lucide-react';
import { registerStudent } from '../../utils/auth';
import { AuthUser } from '../../types';
import { UniPilotLogo } from '../common/UniPilotLogo';

interface RegisterViewProps {
  onRegisterSuccess: (user: AuthUser, seedData: boolean) => void;
  onGoToLogin: () => void;
  onGoToHome: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({
  onRegisterSuccess,
  onGoToLogin,
  onGoToHome,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [university, setUniversity] = useState('Pacific University');
  const [major, setMajor] = useState('Computer Science & Data');
  const [academicYear, setAcademicYear] = useState('Year 2');
  const [targetDailyHours, setTargetDailyHours] = useState(3.5);
  const [seedSampleData, setSeedSampleData] = useState(true);

  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid university email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const result = registerStudent({
        fullName,
        email,
        password,
        university,
        major,
        academicYear,
        targetDailyHours,
      });

      if (result.success && result.user) {
        onRegisterSuccess(result.user, seedSampleData);
      } else {
        setErrorMsg(result.error || 'Failed to create account.');
      }
      setIsLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Header */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between pb-4">
        <button
          onClick={onGoToHome}
          className="text-xs font-medium text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <UniPilotLogo className="h-7" showTagline={false} />
      </div>

      {/* Main Container - Split Card on Desktop */}
      <div className="max-w-5xl w-full mx-auto my-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Side: Real Student Photo & Campus Perks Banner */}
        <div className="hidden lg:flex lg:col-span-5 relative bg-slate-900 text-white flex-col justify-between p-8 overflow-hidden">
          {/* Background Image */}
          <img
            src="/src/assets/images/students_signup_group_1792550390674.jpg"
            alt="University students collaborating cheerfully with laptop and study planner"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-85 hover:scale-105 transition-transform duration-700"
          />

          {/* Dark gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-900/35" />

          {/* Top Pill on Photo */}
          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-semibold text-white border border-white/30 shadow-xs">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Join 10,000+ College Students</span>
            </span>

            <h3 className="text-xl font-extrabold text-white tracking-tight leading-snug">
              Start your most organized semester yet.
            </h3>
          </div>

          {/* Core Perks List */}
          <div className="relative z-10 space-y-4 pt-16">
            <div className="space-y-3 text-xs text-slate-200">
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-400/30">
                  ✓
                </div>
                <span>
                  <strong className="text-white">Smart Deadline Triage:</strong> Never get blindsided by high-stakes exams or papers.
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 border border-indigo-400/30">
                  ✓
                </div>
                <span>
                  <strong className="text-white">Human Study Limits:</strong> Bite-sized study sessions capped at your personal daily budget.
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 border border-amber-400/30">
                  ✓
                </div>
                <span>
                  <strong className="text-white">What-If Grade Calculator:</strong> Know exactly what score you need on finals to protect your GPA.
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-white/20 flex items-center justify-between text-[11px] text-slate-300">
              <span>100% Free · No credit card</span>
              <span className="font-semibold text-white">Instant 60s Setup</span>
            </div>
          </div>
        </div>

        {/* Right Side: Register Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 sm:px-10 flex flex-col justify-center space-y-5">
          {/* Mobile Student Photo Header Banner */}
          <div className="lg:hidden relative h-36 -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 mb-4 overflow-hidden">
            <img
              src="/src/assets/images/students_signup_group_1792550390674.jpg"
              alt="University students studying with laptop"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex items-end p-4">
              <span className="text-white text-xs font-semibold">Join thousands of students thriving this semester</span>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Create Your Student Account
            </h2>
            <p className="text-xs text-slate-500">
              Set up your academic profile to generate custom study plans and deadline triage.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Maya Lin"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  autoFocus
                />
              </div>
            </div>

            {/* Email & Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">University Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@university.edu"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="register-password" className="text-xs font-semibold text-slate-700">Password</label>
                <p id="register-password-hint" className="text-[11px] text-slate-500">At least 6 characters.</p>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    id="register-password"
                    aria-describedby="register-password-hint"
                    autoComplete="new-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* University & Major */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">University / College</label>
                <div className="relative">
                  <School className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="e.g. Pacific University"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Major / Program</label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    placeholder="e.g. Computer Science"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Academic Year & Study Hours */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Academic Standing</label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                >
                  <option value="Year 1">Year 1 (Freshman)</option>
                  <option value="Year 2">Year 2 (Sophomore)</option>
                  <option value="Year 3">Year 3 (Junior)</option>
                  <option value="Year 4">Year 4 (Senior)</option>
                  <option value="Graduate">Graduate / Master's</option>
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Daily Study Target</label>
                  <span className="text-xs font-mono font-bold text-indigo-600">
                    {targetDailyHours}h / day
                  </span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="8.0"
                  step="0.5"
                  value={targetDailyHours}
                  onChange={(e) => setTargetDailyHours(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer pt-2"
                />
              </div>
            </div>

            {/* Seed Sample Coursework Checkbox */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-2.5">
              <input
                type="checkbox"
                id="seedData"
                checked={seedSampleData}
                onChange={(e) => setSeedSampleData(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
              />
              <label htmlFor="seedData" className="text-xs text-slate-600 cursor-pointer">
                <span className="font-semibold text-slate-800">
                  Initialize with sample university coursework
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Populates your workspace with CS and Mathematics assignments, syllabi briefs, and scheduled sessions for instant exploration.
                </p>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Creating Your Account...' : 'Complete Registration & Open Dashboard'}
            </button>
          </form>

          {/* Switch to Login */}
          <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-500">
            <span>Already registered? </span>
            <button
              onClick={onGoToLogin}
              className="font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              Sign in here
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-5xl w-full mx-auto text-center text-xs text-slate-400 pt-4">
        UniPilot AI · The Personal Academic Automation Assistant for University Students
      </div>
    </div>
  );
};
