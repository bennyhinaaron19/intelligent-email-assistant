import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Sparkles, LogOut, Settings, History, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SearchBar from './SearchBar';

const Navbar = ({ onSearch, onOpenCompose }) => {
  const { user, gmailConnection, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Brand & Logo */}
      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base sm:text-lg tracking-tight text-white flex items-center gap-1.5">
                Intelligent Email
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 border border-purple-500/30 text-purple-300">
                <Sparkles className="w-3 h-3 text-pink-400 animate-pulse" />
                Gemini AI
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">AI-Powered Gmail Assistant</p>
          </div>
        </Link>
      </div>

      {/* Global Search Bar in Navbar for Desktop */}
      <div className="hidden md:flex flex-1 max-w-xl mx-8">
        <SearchBar onSearch={onSearch} />
      </div>

      {/* User Info & Quick Actions */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Gmail Connection Status Pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-800/80 border border-slate-700">
          {gmailConnection ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-300">Gmail Connected</span>
            </>
          ) : user?.isDemo ? (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-amber-300 font-medium">Demo Mode</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400">Not Connected</span>
            </>
          )}
        </div>

        {/* Activity & Settings Shortcuts */}
        <Link
          to="/activity"
          title="Activity History"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <History className="w-5 h-5" />
        </Link>
        <Link
          to="/settings"
          title="Settings"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </Link>

        {/* User Profile Avatar & Logout */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
          <div className="flex items-center gap-2.5">
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                className="w-8 h-8 rounded-full border border-brand-500/40 object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-brand-600/30 border border-brand-500/50 flex items-center justify-center text-sm font-semibold text-brand-300">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
            )}
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-slate-200 truncate max-w-[120px]">{user?.name || 'User'}</p>
              <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{user?.email}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
