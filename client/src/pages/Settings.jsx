import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ComposeEmail from '../components/ComposeEmail';
import { useAuth } from '../context/AuthContext';
import {
  Settings as SettingsIcon,
  User,
  Mail,
  Sparkles,
  Shield,
  LogOut,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

const Settings = () => {
  const { user, gmailConnection, isGoogleConfigured, isGeminiConfigured, disconnectGmail, logout, loginWithGoogle } = useAuth();
  const [disconnecting, setDisconnecting] = useState(false);
  const [msg, setMsg] = useState(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const navigate = useNavigate();

  const handleDisconnect = async () => {
    setDisconnecting(true);
    const res = await disconnectGmail();
    if (res?.success) {
      setMsg('Gmail disconnected successfully.');
    }
    setDisconnecting(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col h-screen overflow-hidden">
      <Navbar onOpenCompose={() => setIsComposeOpen(true)} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeFolder=""
          onSelectFolder={(folder) => navigate(`/dashboard?folder=${folder.toLowerCase()}`)}
          onOpenCompose={() => setIsComposeOpen(true)}
        />

        <main className="flex-1 flex flex-col bg-slate-900 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-3xl mx-auto w-full space-y-6">
            {/* Page Title */}
            <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-brand-400">
                <SettingsIcon className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Settings & Integrations</h1>
                <p className="text-xs text-slate-400">Manage your connected account, Gmail tokens, and AI configuration</p>
              </div>
            </div>

            {msg && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{msg}</span>
              </div>
            )}

            {/* User Profile Card */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-4">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <User className="w-4 h-4 text-brand-400" />
                <span>User Profile</span>
              </h2>

              <div className="flex items-center gap-4">
                {user?.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user.name}
                    className="w-14 h-14 rounded-2xl border border-brand-500/40 object-cover"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-brand-600/30 border border-brand-500/50 flex items-center justify-center text-xl font-bold text-brand-300">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                )}
                <div>
                  <h3 className="text-base font-bold text-slate-100">{user?.name || 'User'}</h3>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                  {user?.isDemo && (
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Demo Account
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Gmail Connection Card */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-brand-400" />
                  <span>Gmail Account Connection</span>
                </h2>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                    gmailConnection
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {gmailConnection ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Connected</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Demo Mode / Not Linked</span>
                    </>
                  )}
                </span>
              </div>

              {gmailConnection ? (
                <div className="space-y-3 pt-2">
                  <p className="text-xs text-slate-300">
                    Connected Gmail: <span className="font-semibold text-white">{gmailConnection.email}</span>
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Granted scopes include email reading, modifying labels, searching, and sending.
                  </p>
                  <button
                    onClick={handleDisconnect}
                    disabled={disconnecting}
                    className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors"
                  >
                    {disconnecting ? 'Disconnecting...' : 'Disconnect Gmail Account'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-2">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    To link a real Gmail account with live inbox sync, configure <code className="text-brand-300">GOOGLE_CLIENT_ID</code> and <code className="text-brand-300">GOOGLE_CLIENT_SECRET</code> in the backend <code className="text-slate-300">.env</code> file.
                  </p>
                  <button
                    onClick={loginWithGoogle}
                    className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md transition-colors"
                  >
                    Connect Real Gmail Account
                  </button>
                </div>
              )}
            </div>

            {/* Google Gemini AI Configuration Card */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-purple-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                  <span>Google Gemini AI</span>
                </h2>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    isGeminiConfigured
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {isGeminiConfigured ? 'Gemini 1.5/2.0 API Active' : 'Fallback Engine Active'}
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Gemini powers the 1-click email summarizer and smart reply generator.
                Supply your <code className="text-purple-300">GEMINI_API_KEY</code> in <code className="text-slate-300">server/.env</code> to unlock full generative AI capabilities with customized tones and action items.
              </p>
            </div>

            {/* Logout Action */}
            <div className="pt-4 flex justify-end">
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs font-bold transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Assistant</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      <ComposeEmail
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
      />
    </div>
  );
};

export default Settings;
