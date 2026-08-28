import React, { useState } from 'react';
import { X, Send, Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';
import { emailApi, aiApi } from '../services/api';

const ComposeEmail = ({ isOpen, onClose, onEmailSent, initialData = {} }) => {
  const [to, setTo] = useState(initialData.to || '');
  const [cc, setCc] = useState(initialData.cc || '');
  const [bcc, setBcc] = useState(initialData.bcc || '');
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [subject, setSubject] = useState(initialData.subject || '');
  const [message, setMessage] = useState(initialData.message || '');
  
  const [aiPrompt, setAiPrompt] = useState('');
  const [showAiDraftBox, setShowAiDraftBox] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  if (!isOpen) return null;

  const handleGenerateAiDraft = async () => {
    if (!aiPrompt.trim()) return;
    setGeneratingAi(true);
    setError(null);
    try {
      const res = await aiApi.generateReply({
        subject: subject || 'New Message',
        sender: 'Recipient',
        body: aiPrompt,
        tone: 'professional',
        userInstructions: `Draft a new outbound email about: ${aiPrompt}`
      });

      if (res.data.success) {
        setMessage(res.data.reply);
        setShowAiDraftBox(false);
      }
    } catch (err) {
      console.error('AI draft error:', err);
      setError('Could not generate AI draft. Please enter message manually.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!to.trim() || !subject.trim() || !message.trim()) {
      setError('Please fill in Recipient (To), Subject, and Message.');
      return;
    }

    setSending(true);
    setError(null);
    try {
      const payload = {
        to: to.split(',').map((t) => t.trim()).filter(Boolean),
        cc: cc ? cc.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
        bcc: bcc ? bcc.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
        subject,
        message
      };

      const res = await emailApi.sendEmail(payload);
      if (res.data.success) {
        setSuccess('Email sent successfully!');
        if (onEmailSent) onEmailSent(res.data);
        setTimeout(() => {
          onClose();
        }, 1200);
      }
    } catch (err) {
      console.error('Send email error:', err);
      setError(err.response?.data?.message || 'The email could not be sent. Please check the recipient and try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-brand-500" />
            <h3 className="text-sm font-bold text-white">New Message</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAiDraftBox(!showAiDraftBox)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-purple-600/30 to-pink-600/30 border border-purple-500/40 text-purple-300 hover:bg-purple-600/40 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>AI Draft Assist</span>
            </button>

            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* AI Prompt Drawer */}
        {showAiDraftBox && (
          <div className="p-4 bg-purple-950/30 border-b border-purple-500/20 space-y-2">
            <p className="text-xs font-semibold text-purple-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              Describe what you want to say, and Gemini AI will draft it for you:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g. Schedule meeting with the engineering team for Monday at 10 AM regarding project deliverable"
                className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-purple-500/30 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-400"
              />
              <button
                type="button"
                onClick={handleGenerateAiDraft}
                disabled={generatingAi || !aiPrompt.trim()}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 shrink-0"
              >
                {generatingAi ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Draft</span>
              </button>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSend} className="p-5 flex-1 flex flex-col space-y-3 overflow-y-auto">
          {/* To */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <span className="text-xs font-medium text-slate-400 w-12">To:</span>
            <input
              type="email"
              multiple
              required
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="recipient@example.com (comma separated for multiple)"
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowCcBcc(!showCcBcc)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              {showCcBcc ? 'Hide CC/BCC' : 'CC/BCC'}
            </button>
          </div>

          {/* CC / BCC fields */}
          {showCcBcc && (
            <>
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                <span className="text-xs font-medium text-slate-400 w-12">Cc:</span>
                <input
                  type="text"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="cc@example.com"
                  className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                <span className="text-xs font-medium text-slate-400 w-12">Bcc:</span>
                <input
                  type="text"
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                  placeholder="bcc@example.com"
                  className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
              </div>
            </>
          )}

          {/* Subject */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <span className="text-xs font-medium text-slate-400 w-12">Subject:</span>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject title..."
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          {/* Message Area */}
          <div className="flex-1 min-h-[220px] flex flex-col pt-2">
            <textarea
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your email here..."
              className="w-full flex-1 p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 leading-relaxed resize-none"
            />
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
              {error}
            </div>
          )}
          {success && (
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-between border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={sending}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-brand-600/30 transition-all active:scale-95 disabled:opacity-50"
            >
              {sending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Email</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ComposeEmail;
