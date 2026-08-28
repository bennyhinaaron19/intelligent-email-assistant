import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Sparkles, Shield, Zap, CheckCircle2, ArrowRight, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { loginWithGoogle, loginAsDemo, isGoogleConfigured } = useAuth();
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleDemoClick = async () => {
    setLoadingDemo(true);
    setError(null);
    const res = await loginAsDemo();
    if (res?.success) {
      navigate('/dashboard');
    } else {
      setError('Could not start demo session. Please try again.');
      setLoadingDemo(false);
    }
  };

  const handleGoogleLogin = () => {
    loginWithGoogle();
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <header className="px-6 sm:px-12 py-6 flex items-center justify-between border-b border-slate-800/60 z-10 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-purple-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-white">Intelligent Email Assistant</span>
        </div>

        <button
          onClick={handleDemoClick}
          disabled={loadingDemo}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
        >
          <Play className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>{loadingDemo ? 'Launching...' : 'Quick Demo'}</span>
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-12 flex flex-col lg:flex-row items-center justify-between gap-12 z-10">
        {/* Left Value Proposition */}
        <div className="max-w-xl space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-brand-500/20 via-purple-500/20 to-pink-500/20 border border-purple-500/30 text-purple-300">
            <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
            <span>Powered by Google Gemini AI & Gmail API</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Triage emails faster with <span className="gemini-gradient-text">intelligent AI summaries</span> & smart replies.
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Connect your Gmail in one click. Read full threads, extract key dates & action items with Gemini AI, and draft context-aware replies with complete human editing control.
          </p>

          {/* Key Feature Badges */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Google OAuth 2.0 Security</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
              <span>1-Click Email Summaries</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0" />
              <span>Editable Smart AI Replies</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Full Thread Support</span>
            </div>
          </div>
        </div>

        {/* Right Authentication Card */}
        <div className="w-full max-w-md p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl shadow-purple-950/30 backdrop-blur-xl space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold text-white">Get Started</h2>
            <p className="text-xs text-slate-400">Sign in securely with Google to connect your inbox</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 text-center">
              {error}
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="space-y-3">
            {/* Continue with Google */}
            <button
              onClick={handleGoogleLogin}
              className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm shadow-lg flex items-center justify-center gap-3 transition-all active:scale-[0.99]"
            >
              {/* Google SVG Icon */}
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-4 text-xs font-semibold uppercase tracking-wider text-slate-400">or</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            {/* Instant Demo Access Button */}
            <button
              onClick={handleDemoClick}
              disabled={loadingDemo}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-60"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>{loadingDemo ? 'Setting up Demo Session...' : 'Instant Demo Mode (No Setup Required)'}</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>

          {/* Privacy & Security Footnote */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>OAuth tokens encrypted. Never stores Google passwords.</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 border-t border-slate-800/60 text-center text-xs text-slate-400 z-10">
        Intelligent Email Assistant &copy; {new Date().getFullYear()} — Built with React, Express, Gmail API & Google Gemini
      </footer>
    </div>
  );
};

export default Login;
