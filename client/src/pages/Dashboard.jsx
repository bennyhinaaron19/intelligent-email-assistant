import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import EmailList from '../components/EmailList';
import EmailViewer from '../components/EmailViewer';
import ComposeEmail from '../components/ComposeEmail';
import { emailApi } from '../services/api';

const Dashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const folderParam = (searchParams.get('folder') || 'INBOX').toUpperCase();

  const [activeFolder, setActiveFolder] = useState(folderParam);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sync folder changes with searchParams
  useEffect(() => {
    if (folderParam !== activeFolder) {
      setActiveFolder(folderParam);
    }
  }, [folderParam]);

  const fetchEmails = useCallback(async (folder = activeFolder, query = searchQuery) => {
    setLoading(true);
    try {
      let res;
      if (query && query.trim()) {
        res = await emailApi.searchEmails(query);
      } else {
        res = await emailApi.getEmails({ folder });
      }

      if (res.data.success) {
        setEmails(res.data.emails || []);
        // Auto-select first email on desktop if available and nothing selected
        if (window.innerWidth >= 1024 && res.data.emails?.length > 0 && !selectedEmail) {
          setSelectedEmail(res.data.emails[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch emails:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [activeFolder, searchQuery]);

  useEffect(() => {
    fetchEmails(activeFolder, searchQuery);
  }, [activeFolder, searchQuery, fetchEmails]);

  const handleSelectFolder = (folderId) => {
    setActiveFolder(folderId);
    setSearchQuery('');
    setSearchParams({ folder: folderId.toLowerCase() });
    setSelectedEmail(null);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query) {
      setSearchParams({ q: query });
    } else {
      setSearchParams({ folder: activeFolder.toLowerCase() });
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchEmails(activeFolder, searchQuery);
  };

  const handleSelectEmail = async (email) => {
    setSelectedEmail(email);
    // Mark as read in local list immediately for instant UI feedback
    if (!email.isRead) {
      setEmails((prev) =>
        prev.map((e) => (e.id === email.id ? { ...e, isRead: true } : e))
      );
      try {
        await emailApi.markRead(email.id);
      } catch (err) {
        console.error('Mark read error:', err);
      }
    }
  };

  const handleToggleStar = async (email) => {
    const updatedStatus = !email.isStarred;
    setEmails((prev) =>
      prev.map((e) => (e.id === email.id ? { ...e, isStarred: updatedStatus } : e))
    );
    if (selectedEmail?.id === email.id) {
      setSelectedEmail((prev) => (prev ? { ...prev, isStarred: updatedStatus } : null));
    }
    try {
      await emailApi.starEmail(email.id, updatedStatus);
    } catch (err) {
      console.error('Toggle star error:', err);
    }
  };

  const handleToggleRead = async (email) => {
    const updatedStatus = !email.isRead;
    setEmails((prev) =>
      prev.map((e) => (e.id === email.id ? { ...e, isRead: updatedStatus } : e))
    );
    if (selectedEmail?.id === email.id) {
      setSelectedEmail((prev) => (prev ? { ...prev, isRead: updatedStatus } : null));
    }
    try {
      if (updatedStatus) {
        await emailApi.markRead(email.id);
      } else {
        await emailApi.markUnread(email.id);
      }
    } catch (err) {
      console.error('Toggle read error:', err);
    }
  };

  const handleArchive = async (email) => {
    setEmails((prev) => prev.filter((e) => e.id !== email.id));
    if (selectedEmail?.id === email.id) {
      setSelectedEmail(null);
    }
    try {
      await emailApi.archiveEmail(email.id);
    } catch (err) {
      console.error('Archive error:', err);
    }
  };

  const handleDelete = async (email) => {
    setEmails((prev) => prev.filter((e) => e.id !== email.id));
    if (selectedEmail?.id === email.id) {
      setSelectedEmail(null);
    }
    try {
      await emailApi.deleteEmail(email.id);
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleReplySuccess = (newReply) => {
    if (selectedEmail && newReply) {
      const updatedThread = [...(selectedEmail.thread || []), newReply];
      setSelectedEmail({ ...selectedEmail, thread: updatedThread });
    }
    handleRefresh();
  };

  const unreadCount = emails.filter((e) => !e.isRead).length;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col overflow-hidden h-screen">
      {/* Top Navbar */}
      <Navbar
        onSearch={handleSearch}
        onOpenCompose={() => setIsComposeOpen(true)}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activeFolder={activeFolder}
          onSelectFolder={handleSelectFolder}
          onOpenCompose={() => setIsComposeOpen(true)}
          unreadCount={activeFolder === 'INBOX' ? unreadCount : 0}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        {/* Master-Detail Email Split Pane */}
        <div className="flex-1 flex overflow-hidden">
          {/* Email List Column */}
          <div
            className={`w-full lg:w-[420px] xl:w-[480px] flex flex-col border-r border-slate-800 shrink-0 ${
              selectedEmail ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <EmailList
              emails={emails}
              loading={loading}
              folderTitle={activeFolder}
              selectedEmail={selectedEmail}
              onSelectEmail={handleSelectEmail}
              onToggleStar={handleToggleStar}
              onArchive={handleArchive}
              onDelete={handleDelete}
              onToggleRead={handleToggleRead}
              onRefresh={handleRefresh}
              searchQuery={searchQuery}
            />
          </div>

          {/* Email Viewer Column */}
          <div
            className={`flex-1 flex flex-col bg-slate-900 overflow-hidden ${
              selectedEmail ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {selectedEmail ? (
              <EmailViewer
                email={selectedEmail}
                onBack={() => setSelectedEmail(null)}
                onToggleStar={handleToggleStar}
                onArchive={handleArchive}
                onDelete={handleDelete}
                onToggleRead={handleToggleRead}
                onReplySuccess={handleReplySuccess}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                <div className="w-16 h-16 rounded-3xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mb-4">
                  <span className="text-2xl">📬</span>
                </div>
                <h3 className="text-base font-bold text-slate-200">No message selected</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                  Select an email from the list to view the full conversation, generate Gemini AI summaries, and draft replies.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compose Email Modal */}
      <ComposeEmail
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onEmailSent={() => {
          handleRefresh();
        }}
      />
    </div>
  );
};

export default Dashboard;
