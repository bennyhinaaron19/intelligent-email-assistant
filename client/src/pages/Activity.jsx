import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ComposeEmail from '../components/ComposeEmail';
import { activityApi } from '../services/api';
import {
  History,
  Sparkles,
  Send,
  Mail,
  Archive,
  Trash2,
  Star,
  RefreshCw,
  Clock
} from 'lucide-react';

const Activity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('ALL');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const navigate = useNavigate();

  const fetchActivity = async (action = filterAction) => {
    setLoading(true);
    try {
      const res = await activityApi.getActivity({ action });
      if (res.data.success) {
        setActivities(res.data.activities || []);
      }
    } catch (err) {
      console.error('Failed to load activity logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity(filterAction);
  }, [filterAction]);

  const getActionIcon = (action) => {
    switch (action) {
      case 'AI_SUMMARY':
        return <Sparkles className="w-4 h-4 text-purple-400" />;
      case 'AI_REPLY':
        return <Sparkles className="w-4 h-4 text-pink-400" />;
      case 'EMAIL_SENT':
      case 'EMAIL_REPLIED':
        return <Send className="w-4 h-4 text-emerald-400" />;
      case 'EMAIL_STARRED':
        return <Star className="w-4 h-4 text-amber-400" />;
      case 'EMAIL_ARCHIVED':
        return <Archive className="w-4 h-4 text-indigo-400" />;
      case 'EMAIL_DELETED':
        return <Trash2 className="w-4 h-4 text-rose-400" />;
      default:
        return <Mail className="w-4 h-4 text-blue-400" />;
    }
  };

  const getActionBadgeColor = (action) => {
    if (action.startsWith('AI_')) {
      return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    }
    if (action.includes('SENT') || action.includes('REPLIED')) {
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    }
    if (action.includes('DELETED')) {
      return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    }
    return 'bg-slate-800 text-slate-300 border-slate-700';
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
          <div className="max-w-4xl mx-auto w-full space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-brand-400">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Activity History</h1>
                  <p className="text-xs text-slate-400">Timeline of user actions and AI-assisted operations</p>
                </div>
              </div>

              {/* Action Filter Pills */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-800/80 border border-slate-700/80 overflow-x-auto">
                {['ALL', 'AI_SUMMARY', 'AI_REPLY', 'EMAIL_SENT', 'EMAIL_READ'].map((act) => (
                  <button
                    key={act}
                    onClick={() => setFilterAction(act)}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
                      filterAction === act
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {act === 'ALL'
                      ? 'All'
                      : act === 'AI_SUMMARY'
                      ? 'AI Summaries'
                      : act === 'AI_REPLY'
                      ? 'AI Replies'
                      : act === 'EMAIL_SENT'
                      ? 'Sent'
                      : 'Read'}
                  </button>
                ))}
              </div>
            </div>

            {/* Timeline List */}
            {loading ? (
              <div className="h-64 flex flex-col items-center justify-center gap-3 text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin text-brand-400" />
                <p className="text-sm">Loading activity records...</p>
              </div>
            ) : activities.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center p-8 text-center text-slate-400 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                <Clock className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-sm font-semibold text-slate-300">No activity recorded yet</p>
                <p className="text-xs text-slate-400 mt-1">Actions like email reading, sending, and AI summarization will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3 relative before:absolute before:inset-0 before:left-6 before:w-0.5 before:bg-slate-800">
                {activities.map((item) => (
                  <div
                    key={item._id}
                    className="relative flex items-start gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-colors ml-2"
                  >
                    {/* Event Icon Pin */}
                    <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0 z-10">
                      {getActionIcon(item.action)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getActionBadgeColor(
                            item.action
                          )}`}
                        >
                          {item.action.replace('_', ' ')}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(item.createdAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-slate-200 mt-1.5">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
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

export default Activity;
