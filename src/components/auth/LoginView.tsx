import React, { useState } from 'react';
import { Sparkles, ArrowLeft, AlertCircle, Lock, Mail, UserCheck } from 'lucide-react';
import { loginStudent, DEMO_USER } from '../../utils/auth';
import { AuthUser } from '../../types';
import { UniPilotLogo } from '../common/UniPilotLogo';

interface LoginViewProps {
  onLoginSuccess: (user: AuthUser) => void;
  onGoToRegister: () => void;
  onGoToHome: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  onGoToRegister,
  onGoToHome,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your university email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const result = loginStudent(email, password);
      if (result.success && result.user) {
        onLoginSuccess(result.user);
      } else {
        setErrorMsg(result.error || 'Failed to authenticate.');
      }
      setIsLoading(false);
    }, 300);
  };

  const handleDemoLogin = () => {
    const result = loginStudent('alex.mercer@pacific.edu', 'demo123');
    if (result.success && result.user) {
      onLoginSuccess(result.user);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Header */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between pb-4">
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
      <div className="max-w-4xl w-full mx-auto my-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Side: Real Student Photo & Inspiration Banner */}
        <div className="hidden md:flex md:col-span-5 relative bg-slate-900 text-white flex-col justify-between p-7 overflow-hidden">
          {/* Background Image */}
          <img
            src="/src/assets/images/student_login_study_1792550390105.jpg"
            alt="University student studying cheerfully with laptop and notebook"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-85 hover:scale-105 transition-transform duration-700"
          />

          {/* Dark gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-slate-900/30" />

          {/* Top Pill on Photo */}
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-semibold text-white border border-white/30 shadow-xs">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Campus Life Without The Panic</span>
            </span>
          </div>

          {/* Bottom Quote & Stat */}
          <div className="relative z-10 space-y-3 pt-32">
            <p className="text-sm font-medium text-white/95 leading-relaxed italic">
              "UniPilot took the panic out of midterm season. I set a 3.5h study limit, follow the daily plan, and actually sleep 8 hours."
            </p>
            <div className="pt-2 border-t border-white/20 flex items-center justify-between text-[11px]">
              <div>
                <p className="font-bold text-white">Maya Lin</p>
                <p className="text-slate-300">Biology & Data Science · Pacific Uni</p>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/80 backdrop-blur-xs font-mono font-bold text-white text-[10px]">
                GPA 3.91
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Sign In Form */}
        <div className="md:col-span-7 p-6 sm:p-8 sm:px-10 flex flex-col justify-center space-y-5">
          {/* Mobile Student Photo Header Banner */}
          <div className="md:hidden relative h-36 -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 mb-4 overflow-hidden">
            <img
              src="/src/assets/images/student_login_study_1792550390105.jpg"
              alt="University student studying with laptop"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex items-end p-4">
              <span className="text-white text-xs font-semibold">Welcome back to your academic workspace</span>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Sign In to UniPilot
            </h2>
            <p className="text-xs text-slate-500">
              Access your university coursework, study schedule, and assistant.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Demo Fast Login Shortcut */}
          <div className="p-3.5 bg-indigo-50/70 border border-indigo-200/80 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span>Instant Reviewer Demo</span>
              </span>
              <span className="text-[11px] font-mono text-indigo-600">Alex Mercer (CS)</span>
            </div>
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full py-2 px-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              Log in as Alex Mercer (Preloaded Coursework)
            </button>
          </div>

          <div className="relative flex py-0.5 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-[11px] text-slate-400 font-medium uppercase tracking-wider">
              Or with student email
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                University Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          {/* Switch to Register */}
          <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-500">
            <span>New to UniPilot? </span>
            <button
              onClick={onGoToRegister}
              className="font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              Create free student account
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-4xl w-full mx-auto text-center text-xs text-slate-400 pt-4">
        UniPilot AI · The Personal Academic Automation Assistant for University Students
      </div>
    </div>
  );
};
