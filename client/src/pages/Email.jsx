import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import EmailViewer from '../components/EmailViewer';
import ComposeEmail from '../components/ComposeEmail';
import { emailApi } from '../services/api';
import { RefreshCw } from 'lucide-react';

const Email = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  useEffect(() => {
    const fetchEmail = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await emailApi.getEmailById(id);
        if (res.data.success) {
          setEmail(res.data.email);
        } else {
          setError(res.data.message || 'Email not found.');
        }
      } catch (err) {
        console.error('Fetch email error:', err);
        setError('Could not load email.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEmail();
    }
  }, [id]);

  const handleToggleStar = async () => {
    if (!email) return;
    const updated = !email.isStarred;
    setEmail({ ...email, isStarred: updated });
    try {
      await emailApi.starEmail(email.id, updated);
    } catch (err) {
      console.error('Star error:', err);
    }
  };

  const handleArchive = async () => {
    if (!email) return;
    try {
      await emailApi.archiveEmail(email.id);
      navigate('/dashboard');
    } catch (err) {
      console.error('Archive error:', err);
    }
  };

  const handleDelete = async () => {
    if (!email) return;
    try {
      await emailApi.deleteEmail(email.id);
      navigate('/dashboard');
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleToggleRead = async () => {
    if (!email) return;
    const updated = !email.isRead;
    setEmail({ ...email, isRead: updated });
    try {
      if (updated) {
        await emailApi.markRead(email.id);
      } else {
        await emailApi.markUnread(email.id);
      }
    } catch (err) {
      console.error('Toggle read error:', err);
    }
  };

  const handleReplySuccess = (newReply) => {
    if (email && newReply) {
      const updatedThread = [...(email.thread || []), newReply];
      setEmail({ ...email, thread: updatedThread });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col h-screen overflow-hidden">
      <Navbar onOpenCompose={() => setIsComposeOpen(true)} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeFolder="INBOX"
          onSelectFolder={(folder) => navigate(`/dashboard?folder=${folder.toLowerCase()}`)}
          onOpenCompose={() => setIsComposeOpen(true)}
        />

        <main className="flex-1 flex flex-col bg-slate-900 overflow-hidden">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-400">
              <RefreshCw className="w-7 h-7 animate-spin text-brand-400" />
              <p className="text-sm">Loading message details & thread...</p>
            </div>
          ) : error || !email ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <p className="text-base font-semibold text-rose-400">{error || 'Email not found.'}</p>
              <button
                onClick={() => navigate('/dashboard')}
                className="mt-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
              >
                Back to Dashboard
              </button>
            </div>
          ) : (
            <EmailViewer
              email={email}
              onBack={() => navigate('/dashboard')}
              onToggleStar={handleToggleStar}
              onArchive={handleArchive}
              onDelete={handleDelete}
              onToggleRead={handleToggleRead}
              onReplySuccess={handleReplySuccess}
            />
          )}
        </main>
      </div>

      <ComposeEmail
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
      />
    </div>
  );
};

export default Email;
