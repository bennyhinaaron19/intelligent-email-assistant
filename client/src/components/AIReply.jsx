import React, { useState } from 'react';
import { Sparkles, Send, RefreshCw, Trash2, Sliders, CheckCircle2, MessageSquare } from 'lucide-react';
import { aiApi, emailApi } from '../services/api';

const AIReply = ({ email, onReplySent }) => {
  const [tone, setTone] = useState('professional');
  const [userInstructions, setUserInstructions] = useState('');
  const [replyText, setReplyText] = useState('');
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [error, setError] = useState(null);

  const tones = [
    { id: 'professional', label: 'Professional', desc: 'Formal & polite' },
    { id: 'friendly', label: 'Friendly', desc: 'Warm & conversational' },
    { id: 'concise', label: 'Concise', desc: 'Direct & brief' },
    { id: 'urgent', label: 'Urgent', desc: 'Priority acknowledgment' },
  ];

  const handleGenerateReply = async (selectedTone = tone) => {
    if (!email) return;
    setGenerating(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await aiApi.generateReply({
        emailId: email.id,
        subject: email.subject,
        sender: email.from,
        body: email.body || email.snippet,
        tone: selectedTone,
        userInstructions
      });

      if (res.data.success) {
        setReplyText(res.data.reply);
      } else {
        setError(res.data.message || 'Failed to draft AI reply.');
      }
    } catch (err) {
      console.error('Generate reply error:', err);
      setError("We couldn't generate the AI response. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      setError('Please enter or generate a reply before sending.');
      return;
    }

    setSending(true);
    setError(null);
    try {
      const res = await emailApi.replyToEmail(email.id, {
        message: replyText,
        threadId: email.threadId
      });

      if (res.data.success) {
        setSuccessMsg('Reply sent successfully!');
        setReplyText('');
        if (onReplySent) onReplySent(res.data.reply);
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      console.error('Send reply error:', err);
      setError(err.response?.data?.message || 'Failed to send reply. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/30 via-slate-900/90 to-brand-950/30 overflow-hidden shadow-lg shadow-indigo-950/20 backdrop-blur-md">
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-indigo-500/20 flex items-center justify-between bg-indigo-950/20">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-indigo-200 tracking-wide uppercase flex items-center gap-1.5">
              AI Smart Reply Generator
            </h3>
            <p className="text-[10px] text-slate-400">Context-aware draft with full user editing control</p>
          </div>
        </div>

        {replyText && (
          <button
            onClick={() => setReplyText('')}
            className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Discard Draft</span>
          </button>
        )}
      </div>

      <div className="p-4 space-y-4">
        {/* Tone Selector & Custom Instructions */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span>Select Tone:</span>
            </label>
            <span className="text-[10px] text-slate-400">Human-in-the-loop reviewed</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {tones.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTone(t.id);
                  if (replyText) handleGenerateReply(t.id);
                }}
                className={`px-3 py-2 rounded-xl text-left border transition-all ${
                  tone === t.id
                    ? 'bg-brand-600/20 border-brand-500 text-brand-200 shadow-sm'
                    : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <p className="text-xs font-semibold">{t.label}</p>
                <p className="text-[10px] opacity-75">{t.desc}</p>
              </button>
            ))}
          </div>

          {/* Optional Prompt instructions */}
          <div className="pt-1">
            <input
              type="text"
              value={userInstructions}
              onChange={(e) => setUserInstructions(e.target.value)}
              placeholder="Optional: Add custom detail (e.g., 'Confirm meeting on Thursday at 2 PM')"
              className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500/50"
            />
          </div>
        </div>

        {/* Generate / Action Trigger */}
        {!replyText && (
          <button
            onClick={() => handleGenerateReply()}
            disabled={generating}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white text-xs font-bold shadow-md shadow-brand-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50"
          >
            {generating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Drafting AI Reply with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-pink-300" />
                <span>Generate Reply Suggestion</span>
              </>
            )}
          </button>
        )}

        {/* Editable Reply Area */}
        {replyText && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-brand-400" />
                Edit AI-Generated Reply Before Sending:
              </span>
              <span className="text-[10px] text-amber-400/90 font-medium">⚠️ Review before sending</span>
            </div>

            <textarea
              rows={6}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-slate-950 border border-brand-500/40 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/60 font-sans leading-relaxed resize-y"
              placeholder="Your reply will appear here..."
            />

            {/* Bottom Actions: Regenerate & Send */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleGenerateReply()}
                disabled={generating || sending}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin text-brand-400' : ''}`} />
                <span>Regenerate</span>
              </button>

              <button
                type="button"
                onClick={handleSendReply}
                disabled={sending || !replyText.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all active:scale-95 disabled:opacity-50"
              >
                {sending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Sending Reply...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Reply</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Success message */}
        {successMsg && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error notification */}
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIReply;
