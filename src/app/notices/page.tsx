'use client';

import React, { useEffect, useState } from 'react';
import { Megaphone, Plus, Trash2, Calendar, User, X, Check, AlertCircle } from 'lucide-react';

interface Notice {
  id: number;
  title: string;
  content: string;
  category: string;
  postedBy: string;
  date: string;
}

export default function Notices() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [userRole, setUserRole] = useState('STUDENT');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formError, setFormError] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('GENERAL');

  const fetchNoticesAndUser = async () => {
    try {
      const [noticeRes, meRes] = await Promise.all([
        fetch('/api/notices'),
        fetch('/api/auth/me')
      ]);

      if (noticeRes.ok) {
        const noticeData = await noticeRes.json();
        setNotices(noticeData.notices);
      }

      if (meRes.ok) {
        const meData = await meRes.json();
        setUserRole(meData.user.role);
      }
    } catch (err) {
      console.error('Failed to load notices', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNoticesAndUser();
  }, []);

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title || !content) {
      setFormError('Please enter a title and content body');
      return;
    }

    try {
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, category }),
      });

      if (res.ok) {
        setShowAddModal(false);
        setTitle('');
        setContent('');
        setCategory('GENERAL');
        fetchNoticesAndUser();
      } else {
        const errData = await res.json();
        setFormError(errData.error || 'Failed to post announcement');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    }
  };

  const handleDeleteNotice = async (id: number) => {
    if (!confirm('Are you sure you want to delete this notice permanently?')) return;

    try {
      const res = await fetch(`/api/notices?id=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setNotices(notices.filter(n => n.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete notice', err);
    }
  };

  const isAdmin = userRole === 'ADMIN';

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center space-x-3">
            <Megaphone className="h-7 w-7 text-indigo-500" />
            <span>Campus Notice Board</span>
          </h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1">
            Stay up to date with official announcements, exam updates, and college events.
          </p>
        </div>
        
        {/* Post Button (Visible only to Admin accounts) */}
        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-pink-650 hover:bg-pink-650 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-pink-600/10 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Post Notice</span>
          </button>
        )}
      </div>

      {/* Admin Mode Ribbon Tip */}
      {isAdmin && (
        <div className="rounded-xl bg-pink-500/10 border border-pink-500/25 p-3 text-pink-400 text-xs font-semibold flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 animate-pulse" />
          <span>Administrator Access: You are authorized to create and remove board notices.</span>
        </div>
      )}

      {/* Notices Feed */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-medium">Fetching announcements...</p>
        </div>
      ) : notices.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-250 dark:border-slate-800 p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-3 bg-slate-900/5">
          <Megaphone className="h-10 w-10 text-slate-600 mb-1" />
          <p className="text-sm font-semibold">The board is currently empty</p>
          <p className="text-xs text-slate-500 max-w-[200px] leading-relaxed">
            Announcements posted by campus advisors and departments will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {notices.map((notice) => {
            const isUrgent = notice.category === 'URGENT';
            return (
              <div
                key={notice.id}
                className={`rounded-3xl border p-6 flex flex-col justify-between hover:scale-[1.002] transition-all relative overflow-hidden group shadow-sm bg-white dark:bg-slate-900/25 ${
                  isUrgent 
                    ? 'border-rose-500/30 bg-rose-500/[0.02] dark:bg-rose-500/5 shadow-rose-500/5' 
                    : 'border-slate-200 dark:border-slate-850/60 bg-white dark:bg-slate-900/10'
                }`}
              >
                {/* Glowing border for urgent */}
                {isUrgent && (
                  <div className="absolute top-0 bottom-0 left-0 w-1 bg-rose-500 animate-pulse"></div>
                )}

                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full tracking-widest ${
                        notice.category === 'URGENT' 
                          ? 'bg-rose-500/15 text-rose-450' 
                          : notice.category === 'ACADEMIC' 
                            ? 'bg-indigo-500/15 text-indigo-400' 
                            : notice.category === 'EVENT' 
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}>
                        {notice.category}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {/* Delete action for admin */}
                      {isAdmin && (
                        <button
                          onClick={() => handleDeleteNotice(notice.id)}
                          className="text-slate-500 hover:text-rose-450 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Delete notice"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="font-extrabold text-base md:text-xl tracking-tight text-slate-900 dark:text-slate-100">
                    {notice.title}
                  </h3>

                  <p className="text-slate-805 dark:text-slate-300 text-xs md:text-sm leading-relaxed whitespace-pre-line">
                    {notice.content}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-850/50 flex flex-wrap gap-y-2 items-center justify-between text-[10px] md:text-xs text-slate-500 font-bold">
                  <div className="flex items-center space-x-1">
                    <User className="h-3.5 w-3.5" />
                    <span>Posted by: {notice.postedBy}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {new Date(notice.date).toLocaleDateString(undefined, {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Notice Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-xl font-bold flex items-center space-x-2">
              <Megaphone className="h-5.5 w-5.5 text-indigo-500" />
              <span>Post Announcement</span>
            </h2>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-450 p-3 rounded-xl text-xs font-semibold text-center">
                {formError}
              </div>
            )}

            <form onSubmit={handlePostNotice} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Announcement Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Schedule Changes or Semester Projects"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Notice Content</label>
                <textarea
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Enter the official details of this bulletin announcement..."
                  rows={5}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                >
                  <option value="GENERAL">GENERAL</option>
                  <option value="URGENT">URGENT</option>
                  <option value="ACADEMIC">ACADEMIC</option>
                  <option value="EVENT">EVENT</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-pink-650 hover:bg-pink-650 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md shadow-pink-600/10 flex items-center justify-center space-x-2"
              >
                <span>Post Announcement</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
