import React, { useState } from 'react';
import {
  ArrowLeft,
  Star,
  Archive,
  Trash2,
  Mail,
  MailOpen,
  Reply,
  Paperclip,
  Sparkles,
  Download,
  Clock,
  User
} from 'lucide-react';
import AISummary from './AISummary';
import AIReply from './AIReply';

const EmailViewer = ({
  email,
  onBack,
  onToggleStar,
  onArchive,
  onDelete,
  onToggleRead,
  onReplySuccess
}) => {
  const [showAIReplyPane, setShowAIReplyPane] = useState(false);

  if (!email) return null;

  const senderName = email.from?.name || email.from?.email || 'Unknown Sender';
  const senderEmail = email.from?.email || '';
  const recipients = Array.isArray(email.to)
    ? email.to.map((r) => (typeof r === 'object' ? r.name || r.email : r)).join(', ')
    : email.to || '';

  const threadMessages = email.thread && email.thread.length > 0 ? email.thread : [email];

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900 overflow-hidden">
      {/* Top Action Bar */}
      <div className="h-14 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between bg-slate-900/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Back to inbox"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="h-4 w-[1px] bg-slate-800 mx-1" />

          {/* Quick Actions */}
          <button
            onClick={() => onArchive(email)}
            className="p-2 rounded-xl text-slate-400 hover:text-indigo-300 hover:bg-slate-800 transition-colors"
            title="Archive"
          >
            <Archive className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(email)}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
            title="Move to Trash"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleRead(email)}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title={email.isRead ? 'Mark unread' : 'Mark read'}
          >
            {email.isRead ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4 text-brand-400" />}
          </button>
          <button
            onClick={() => onToggleStar(email)}
            className="p-2 rounded-xl text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
            title={email.isStarred ? 'Unstar' : 'Star'}
          >
            <Star className={`w-4 h-4 ${email.isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
          </button>
        </div>

        {/* AI Action Trigger Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAIReplyPane(!showAIReplyPane)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showAIReplyPane
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                : 'bg-slate-800/80 text-indigo-300 border-indigo-500/30 hover:bg-indigo-950/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>AI Reply Assistant</span>
          </button>
        </div>
      </div>

      {/* Main Email Content & Thread Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Email Header */}
        <div className="space-y-4 pb-4 border-b border-slate-800">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              {email.subject || '(No Subject)'}
            </h1>
            {email.labels && email.labels.length > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                {email.labels.map((lbl) => (
                  <span
                    key={lbl}
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-400 uppercase tracking-wider border border-slate-700/80"
                  >
                    {lbl}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-sm text-white shadow-md">
                {senderName[0].toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-100">{senderName}</span>
                  {senderEmail && <span className="text-xs text-slate-400">&lt;{senderEmail}&gt;</span>}
                </div>
                <p className="text-xs text-slate-400">
                  to <span className="text-slate-300">{recipients || 'me'}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {new Date(email.date).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>
        </div>

        {/* AI Summarization Section */}
        <AISummary email={email} />

        {/* Conversation Thread Messages */}
        <div className="space-y-6">
          {threadMessages.map((msg, index) => (
            <div
              key={msg.id || index}
              className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3"
            >
              {threadMessages.length > 1 && (
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/60 text-xs text-slate-400">
                  <span className="font-medium text-slate-300">
                    {msg.from?.name || msg.from?.email || 'Participant'}
                  </span>
                  <span>{new Date(msg.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              )}

              {/* Message Body */}
              <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line font-sans select-text">
                {msg.body || msg.snippet}
              </div>

              {/* Attachments if any */}
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="pt-3 border-t border-slate-800/60">
                  <p className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Attachments ({msg.attachments.length})</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {msg.attachments.map((att, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:border-slate-700 transition-colors"
                      >
                        <Paperclip className="w-3 h-3 text-brand-400" />
                        <span className="font-medium">{att.filename}</span>
                        {att.size && <span className="text-slate-400 text-[10px]">({att.size})</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* AI Smart Reply Generator Section */}
        {showAIReplyPane && (
          <div className="pt-2">
            <AIReply
              email={email}
              onReplySent={(replyData) => {
                if (onReplySuccess) onReplySuccess(replyData);
              }}
            />
          </div>
        )}

        {/* Bottom Reply Trigger Button if pane is closed */}
        {!showAIReplyPane && (
          <div className="pt-4 flex items-center gap-3">
            <button
              onClick={() => setShowAIReplyPane(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-brand-600/20 transition-all active:scale-95"
            >
              <Reply className="w-4 h-4" />
              <span>Reply to Email</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailViewer;
