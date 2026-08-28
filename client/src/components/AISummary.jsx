import React, { useState } from 'react';
import { Sparkles, Copy, Check, RefreshCw, ChevronDown, ChevronUp, Bot } from 'lucide-react';
import { aiApi } from '../services/api';

const AISummary = ({ email, onSummaryGenerated }) => {
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [error, setError] = useState(null);

  const handleGenerateSummary = async () => {
    if (!email) return;
    setLoading(true);
    setError(null);
    try {
      const res = await aiApi.summarize({
        emailId: email.id,
        subject: email.subject,
        sender: email.from,
        body: email.body || email.snippet
      });

      if (res.data.success) {
        setSummaryData(res.data);
        if (onSummaryGenerated) onSummaryGenerated(res.data);
      } else {
        setError(res.data.message || 'Failed to generate summary.');
      }
    } catch (err) {
      console.error('Summary error:', err);
      setError("We couldn't generate the AI summary. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!summaryData?.summary) return;
    navigator.clipboard.writeText(summaryData.summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-950/30 via-slate-900/90 to-indigo-950/30 overflow-hidden shadow-lg shadow-purple-950/20 backdrop-blur-md">
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-purple-500/20 flex items-center justify-between bg-purple-950/20">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-purple-200 tracking-wide uppercase flex items-center gap-1.5">
              Gemini AI Summary
            </h3>
            <p className="text-[10px] text-slate-400">Automated key takeaways & action items</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!summaryData ? (
            <button
              onClick={handleGenerateSummary}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-semibold shadow-md shadow-purple-600/30 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Summarizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Summarize with AI</span>
                </>
              )}
            </button>
          ) : (
            <>
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors text-xs flex items-center gap-1"
                title="Copy Summary"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={handleGenerateSummary}
                disabled={loading}
                className="p-1.5 rounded-lg text-slate-400 hover:text-purple-300 hover:bg-slate-800 transition-colors"
                title="Regenerate Summary"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-400' : ''}`} />
              </button>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              >
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Summary Content Body */}
      {summaryData && isExpanded && (
        <div className="p-4 space-y-3 text-sm text-slate-200 leading-relaxed bg-slate-900/40">
          <div className="whitespace-pre-line font-sans text-xs sm:text-sm bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 font-normal">
            {summaryData.summary}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span className="flex items-center gap-1">
              <Bot className="w-3 h-3 text-purple-400" />
              Engine: {summaryData.modelUsed || 'Google Gemini'}
            </span>
            <span className="text-emerald-400/90 font-medium">Verified by AI Assistant</span>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-3 bg-rose-500/10 border-t border-rose-500/20 text-xs text-rose-300 flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={handleGenerateSummary}
            className="underline font-semibold hover:text-rose-200"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
};

export default AISummary;
