import React from 'react';
import { Star, Paperclip, Trash2, Archive, Mail, MailOpen } from 'lucide-react';

const EmailItem = ({ email, isSelected, onSelect, onToggleStar, onArchive, onDelete, onToggleRead }) => {
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();

      if (isToday) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  const senderDisplayName = email.from?.name || email.from?.email || 'Unknown';
  const hasAttachments = email.attachments && email.attachments.length > 0;

  return (
    <div
      onClick={() => onSelect(email)}
      className={`group relative flex items-center gap-3 px-4 py-3.5 border-b border-slate-800/80 cursor-pointer transition-all ${
        isSelected
          ? 'bg-brand-600/15 border-l-4 border-l-brand-500'
          : email.isRead
          ? 'bg-slate-900/40 hover:bg-slate-800/50 text-slate-300'
          : 'bg-slate-900 hover:bg-slate-800/80 text-white font-medium'
      }`}
    >
      {/* Unread indicator dot */}
      <div className="w-2 flex justify-center shrink-0">
        {!email.isRead && (
          <span className="w-2 h-2 rounded-full bg-brand-400 shadow-sm shadow-brand-400/50 animate-pulse" />
        )}
      </div>

      {/* Star button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleStar(email);
        }}
        className="p-1 rounded-md text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors shrink-0"
        title={email.isStarred ? 'Unstar email' : 'Star email'}
      >
        <Star
          className={`w-4 h-4 ${
            email.isStarred ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
          }`}
        />
      </button>

      {/* Sender Avatar */}
      <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700/80 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
        {senderDisplayName[0].toUpperCase()}
      </div>

      {/* Sender Name */}
      <div className="w-36 lg:w-44 shrink-0 truncate">
        <span className={`text-sm ${!email.isRead ? 'font-bold text-white' : 'font-medium text-slate-300'}`}>
          {senderDisplayName}
        </span>
      </div>

      {/* Subject & Snippet Preview */}
      <div className="flex-1 min-w-0 flex items-center gap-2 truncate pr-4">
        <span className={`text-sm truncate ${!email.isRead ? 'font-bold text-slate-100' : 'text-slate-300'}`}>
          {email.subject || '(No Subject)'}
        </span>
        <span className="text-slate-400 text-xs truncate hidden sm:inline">
          — {email.snippet || email.body?.substring(0, 80)}
        </span>
      </div>

      {/* Attachment Icon */}
      {hasAttachments && (
        <div className="text-slate-400 shrink-0" title="Has attachments">
          <Paperclip className="w-3.5 h-3.5" />
        </div>
      )}

      {/* Date / Timestamp */}
      <div className="text-xs text-slate-400 font-normal shrink-0 text-right w-16 group-hover:hidden">
        {formatDate(email.date)}
      </div>

      {/* Quick Actions on Hover */}
      <div
        className="hidden group-hover:flex items-center gap-1 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => onToggleRead(email)}
          title={email.isRead ? 'Mark as unread' : 'Mark as read'}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/80 transition-colors"
        >
          {email.isRead ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
        </button>
        <button
          onClick={() => onArchive(email)}
          title="Archive email"
          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-700/80 transition-colors"
        >
          <Archive className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(email)}
          title="Move to trash"
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-700/80 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default EmailItem;
