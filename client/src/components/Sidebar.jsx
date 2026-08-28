import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Inbox,
  Star,
  Send,
  FileText,
  Archive,
  Trash2,
  Plus,
  History,
  Settings,
  Sparkles,
  RefreshCw
} from 'lucide-react';

const Sidebar = ({ activeFolder, onSelectFolder, onOpenCompose, unreadCount = 0, onRefresh, isRefreshing }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: 'INBOX', name: 'Inbox', icon: Inbox, badge: unreadCount },
    { id: 'STARRED', name: 'Starred', icon: Star },
    { id: 'SENT', name: 'Sent', icon: Send },
    { id: 'DRAFTS', name: 'Drafts', icon: FileText },
    { id: 'ARCHIVED', name: 'Archived', icon: Archive },
    { id: 'TRASH', name: 'Trash', icon: Trash2 },
  ];

  const isDashboard = location.pathname === '/dashboard' || location.pathname === '/';

  const handleFolderClick = (folderId) => {
    if (!isDashboard) {
      navigate(`/dashboard?folder=${folderId.toLowerCase()}`);
    } else {
      onSelectFolder(folderId);
    }
  };

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4 select-none shrink-0">
      <div className="space-y-6">
        {/* Compose Button */}
        <button
          onClick={onOpenCompose}
          className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-brand-600/30 hover:shadow-brand-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>Compose Email</span>
        </button>

        {/* Folder List */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span>Mailboxes</span>
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                title="Refresh Emails"
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-400' : ''}`} />
              </button>
            )}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isDashboard && activeFolder === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleFolderClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge > 0 && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-brand-500 text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* AI Capabilities Showcase Pill */}
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-indigo-950/60 via-purple-950/40 to-slate-900 border border-indigo-500/20">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span className="text-xs font-semibold text-indigo-200">Gemini AI Assistant</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Instant summarization, actionable takeaways & tone-adjusted smart replies.
          </p>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="pt-4 border-t border-slate-800 space-y-1">
        <NavLink
          to="/activity"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
              isActive
                ? 'bg-slate-800 text-brand-400'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`
          }
        >
          <History className="w-4 h-4" />
          <span>Activity Log</span>
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
              isActive
                ? 'bg-slate-800 text-brand-400'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`
          }
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
