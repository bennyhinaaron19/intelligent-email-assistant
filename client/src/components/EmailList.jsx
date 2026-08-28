import React, { useState } from 'react';
import { Mail, Inbox, RefreshCw } from 'lucide-react';
import EmailItem from './EmailItem';

const EmailList = ({
  emails,
  loading,
  folderTitle,
  selectedEmail,
  onSelectEmail,
  onToggleStar,
  onArchive,
  onDelete,
  onToggleRead,
  onRefresh,
  searchQuery
}) => {
  const [filterTab, setFilterTab] = useState('ALL'); // 'ALL' | 'UNREAD' | 'STARRED'

  let displayedEmails = [...emails];
  if (filterTab === 'UNREAD') {
    displayedEmails = displayedEmails.filter((e) => !e.isRead);
  } else if (filterTab === 'STARRED') {
    displayedEmails = displayedEmails.filter((e) => e.isStarred);
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-900 overflow-hidden">
      {/* Top Header Bar with Filter Tabs & Count */}
      <div className="h-14 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between bg-slate-900/60 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-bold text-slate-100 capitalize">
            {searchQuery ? `Search: "${searchQuery}"` : folderTitle.toLowerCase()}
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            {displayedEmails.length} {displayedEmails.length === 1 ? 'message' : 'messages'}
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-800/80 border border-slate-700/80">
          <button
            onClick={() => setFilterTab('ALL')}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
              filterTab === 'ALL'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterTab('UNREAD')}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
              filterTab === 'UNREAD'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Unread
          </button>
          <button
            onClick={() => setFilterTab('STARRED')}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
              filterTab === 'STARRED'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Starred
          </button>
        </div>
      </div>

      {/* Email List Scroll Container */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50">
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-3 text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin text-brand-400" />
            <p className="text-sm">Fetching messages from Gmail...</p>
          </div>
        ) : displayedEmails.length === 0 ? (
          <div className="h-80 flex flex-col items-center justify-center gap-3 text-slate-400 p-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400">
              <Inbox className="w-6 h-6" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-200">No emails found</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                {searchQuery
                  ? `No messages matched your query "${searchQuery}". Try a different keyword.`
                  : filterTab === 'UNREAD'
                  ? 'Great job! You have no unread emails in this folder.'
                  : filterTab === 'STARRED'
                  ? 'You have not starred any emails in this folder yet.'
                  : 'Your inbox is all clear. No messages to display.'}
              </p>
            </div>
          </div>
        ) : (
          displayedEmails.map((email) => (
            <EmailItem
              key={email.id}
              email={email}
              isSelected={selectedEmail?.id === email.id}
              onSelect={onSelectEmail}
              onToggleStar={onToggleStar}
              onArchive={onArchive}
              onDelete={onDelete}
              onToggleRead={onToggleRead}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default EmailList;
