'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Plus, Trash2, Search, Save, BookOpen, Clock, ArrowLeft } from 'lucide-react';

interface Note {
  id: number;
  title: string;
  content: string;
  category: string;
  updatedAt: string;
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [isMobileViewingEditor, setIsMobileViewingEditor] = useState(false);

  // Editor states
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState('General');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const categories = ['General', 'Lecture', 'Exam', 'Homework'];

  const fetchNotes = async () => {
    try {
      const url = `/api/notes?search=${encodeURIComponent(search)}${
        selectedCategoryFilter !== 'All' ? `&category=${selectedCategoryFilter}` : ''
      }`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes);
        // If there is an active note, update it with fresh contents
        if (activeNote) {
          const updatedActive = data.notes.find((n: Note) => n.id === activeNote.id);
          if (updatedActive) {
            setActiveNote(updatedActive);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load notes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [search, selectedCategoryFilter]);

  useEffect(() => {
    if (activeNote) {
      setEditTitle(activeNote.title);
      setEditContent(activeNote.content);
      setEditCategory(activeNote.category);
      setSaveStatus('idle');
    } else {
      setEditTitle('');
      setEditContent('');
      setEditCategory('General');
    }
  }, [activeNote]);

  const handleCreateNote = async () => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Untitled Note',
          content: '',
          category: 'General',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Reload notes list and set new note active
        const reloadRes = await fetch('/api/notes');
        if (reloadRes.ok) {
          const reloadData = await reloadRes.json();
          setNotes(reloadData.notes);
          const newNote = reloadData.notes.find((n: Note) => n.id === data.note.id);
          if (newNote) {
            setActiveNote(newNote);
            setIsMobileViewingEditor(true);
          }
        }
      }
    } catch (err) {
      console.error('Failed to create note', err);
    }
  };

  const handleSaveNote = async () => {
    if (!activeNote) return;
    setSaveStatus('saving');

    try {
      const res = await fetch('/api/notes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeNote.id,
          title: editTitle,
          content: editContent,
          category: editCategory,
        }),
      });

      if (res.ok) {
        setSaveStatus('saved');
        // Refresh items
        const listRes = await fetch(`/api/notes?search=${encodeURIComponent(search)}${
          selectedCategoryFilter !== 'All' ? `&category=${selectedCategoryFilter}` : ''
        }`);
        if (listRes.ok) {
          const listData = await listRes.json();
          setNotes(listData.notes);
          // Keep active note updated
          const freshNote = listData.notes.find((n: Note) => n.id === activeNote.id);
          if (freshNote) {
            setActiveNote(freshNote);
          }
        }
        setTimeout(() => setSaveStatus('idle'), 2000);
      }
    } catch (err) {
      console.error('Failed to save note', err);
      setSaveStatus('idle');
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      const res = await fetch(`/api/notes?id=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setNotes(notes.filter(n => n.id !== id));
        if (activeNote?.id === id) {
          setActiveNote(null);
          setIsMobileViewingEditor(false);
        }
      }
    } catch (err) {
      console.error('Failed to delete note', err);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-10rem)] flex flex-col md:flex-row gap-6 overflow-hidden animate-fadeIn">
      
      {/* LEFT SIDEBAR: Notes list (visible unless viewing editor in mobile) */}
      <div className={`w-full md:w-80 flex flex-col space-y-4 h-full shrink-0 ${
        isMobileViewingEditor ? 'hidden md:flex' : 'flex'
      }`}>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold flex items-center space-x-3">
            <FileText className="h-7 w-7 text-indigo-500" />
            <span>Study Notes</span>
          </h1>
          <button
            onClick={handleCreateNote}
            className="p-2 rounded-xl bg-indigo-650 hover:bg-indigo-600 text-white cursor-pointer transition-colors shadow-md shadow-indigo-600/10"
            title="Create Note"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border-none text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        {/* Categories filters scroll */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px] font-bold scrollbar-none">
          {['All', ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg border transition-all shrink-0 ${
                selectedCategoryFilter === cat
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 border-transparent text-slate-500 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Notes Items Feed */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3">
              <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-[10px] text-slate-500">Loading notes...</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-250 dark:border-slate-800 p-8 text-center text-slate-550 text-xs">
              No notes found. Create a new note to start!
            </div>
          ) : (
            notes.map((note) => (
              <div
                key={note.id}
                onClick={() => {
                  setActiveNote(note);
                  setIsMobileViewingEditor(true);
                }}
                className={`p-4 rounded-xl border transition-all cursor-pointer text-left relative overflow-hidden group shadow-sm ${
                  activeNote?.id === note.id
                    ? 'border-indigo-500/80 bg-indigo-550/5 dark:bg-indigo-600/10'
                    : 'border-slate-200 dark:border-slate-850/60 bg-white dark:bg-slate-900/15 hover:border-slate-350 dark:hover:border-slate-850'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-1">
                  <h4 className="font-extrabold text-xs md:text-sm truncate pr-4">{note.title}</h4>
                  <span className="text-[9px] font-extrabold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-md tracking-wider">
                    {note.category}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {note.content || 'Empty note contents...'}
                </p>
                
                <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  </div>
                  
                  {/* Delete trigger inside item card */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNote(note.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-450 transition-opacity p-0.5"
                    title="Delete Note"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* RIGHT WORKSPACE: Note editor (visible in mobile if viewing note, default on desktop) */}
      <div className={`flex-1 flex flex-col rounded-3xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900/10 shadow-sm h-full overflow-hidden ${
        !isMobileViewingEditor ? 'hidden md:flex' : 'flex'
      }`}>
        {activeNote ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Editor Top Bar Controls */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-850/60 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/30">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsMobileViewingEditor(false)}
                  className="md:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-4.5 w-4.5 text-indigo-500" />
                  <span className="text-xs font-bold text-slate-400 hidden sm:inline">Workspace Editor</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                {/* Save button */}
                <button
                  onClick={handleSaveNote}
                  disabled={saveStatus === 'saving'}
                  className="bg-indigo-650 hover:bg-indigo-650 text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-indigo-600/5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved!' : 'Save'}</span>
                </button>
                
                {/* Delete button */}
                <button
                  onClick={() => handleDeleteNote(activeNote.id)}
                  className="border border-rose-500/20 bg-rose-500/5 text-rose-450 hover:bg-rose-500 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
                  title="Delete Note"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Note Fields */}
            <div className="flex-1 p-5 space-y-4 flex flex-col overflow-y-auto">
              
              {/* Category picker row */}
              <div className="flex items-center space-x-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Category</span>
                <div className="flex gap-1.5">
                  {categories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setEditCategory(c)}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all border ${
                        editCategory === c
                          ? 'bg-indigo-600/25 border-indigo-500 text-indigo-300'
                          : 'bg-slate-100 dark:bg-slate-900 border-transparent text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title input */}
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Note title..."
                className="w-full text-lg md:text-xl font-black bg-transparent border-none text-slate-900 dark:text-slate-100 focus:outline-none placeholder-slate-650"
              />

              {/* Text Editor area */}
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Start writing notes here... (Supports Markdown)"
                className="w-full flex-1 bg-transparent border-none text-slate-805 dark:text-slate-300 focus:outline-none text-sm leading-relaxed resize-none min-h-[30vh]"
              />

            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
            <FileText className="h-12 w-12 text-slate-600 mb-2 animate-bounce" />
            <h3 className="font-semibold text-sm">Select or Create a Note</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[200px] text-center">
              Write down details from your lectures and exams to review them anytime.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
