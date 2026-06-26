'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Plus, Trash2, Clock, MapPin, User, X, Check } from 'lucide-react';

interface Subject {
  id: number;
  name: string;
  code: string | null;
}

interface TimetableEvent {
  id: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  subjectId: number | null;
  subject: Subject | null;
  customSubject: string | null;
  room: string | null;
  teacher: string | null;
  color: string | null;
}

export default function Timetable() {
  const [events, setEvents] = useState<TimetableEvent[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeTab, setActiveTab] = useState<number>(1); // default to Monday (1)
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formError, setFormError] = useState('');

  // Form states
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [subjectId, setSubjectId] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [room, setRoom] = useState('');
  const [teacher, setTeacher] = useState('');
  const [color, setColor] = useState('blue');

  const days = [
    { value: 1, label: 'Mon' },
    { value: 2, label: 'Tue' },
    { value: 3, label: 'Wed' },
    { value: 4, label: 'Thu' },
    { value: 5, label: 'Fri' },
  ];

  const colors = [
    { value: 'blue', label: 'Blue', class: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
    { value: 'emerald', label: 'Green', class: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    { value: 'indigo', label: 'Indigo', class: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' },
    { value: 'purple', label: 'Purple', class: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
    { value: 'amber', label: 'Amber', class: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  ];

  const getColorClass = (colorVal: string | null) => {
    const found = colors.find(c => c.value === colorVal);
    return found ? found.class : 'bg-slate-500/20 text-slate-400 border-slate-500/30';
  };

  const fetchTimetableAndSubjects = async () => {
    try {
      const [ttRes, subRes] = await Promise.all([
        fetch('/api/timetable'),
        fetch('/api/attendance')
      ]);

      if (ttRes.ok && subRes.ok) {
        const ttData = await ttRes.json();
        const subData = await subRes.json();
        setEvents(ttData.events);
        setSubjects(subData.subjects);
      }
    } catch (err) {
      console.error('Failed to load timetable data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetableAndSubjects();
  }, []);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!subjectId && !customSubject) {
      setFormError('Please select a registered subject or enter a custom title');
      return;
    }

    try {
      const res = await fetch('/api/timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dayOfWeek,
          startTime,
          endTime,
          subjectId: subjectId || null,
          customSubject: customSubject || null,
          room,
          teacher,
          color,
        }),
      });

      if (res.ok) {
        setShowAddModal(false);
        // Reset form
        setSubjectId('');
        setCustomSubject('');
        setRoom('');
        setTeacher('');
        setColor('blue');
        // Reload data
        fetchTimetableAndSubjects();
      } else {
        const errData = await res.json();
        setFormError(errData.error || 'Failed to add class event');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    }
  };

  const handleDeleteEvent = async (id: number) => {
    if (!confirm('Are you sure you want to remove this class from your timetable?')) return;

    try {
      const res = await fetch(`/api/timetable?id=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setEvents(events.filter(e => e.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete event', err);
    }
  };

  // Filtered classes for selected active tab
  const activeEvents = events.filter(e => e.dayOfWeek === activeTab);

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center space-x-3">
            <Calendar className="h-7 w-7 text-indigo-500" />
            <span>Timetable Manager</span>
          </h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1">
            Organize and schedule your weekly lectures and classroom assignments.
          </p>
        </div>
        <button
          onClick={() => {
            setDayOfWeek(activeTab);
            setShowAddModal(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-indigo-600/10 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add Class</span>
        </button>
      </div>

      {/* Week Day Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-2xl border border-slate-200 dark:border-slate-850/60 max-w-md">
        {days.map((day) => (
          <button
            key={day.value}
            onClick={() => setActiveTab(day.value)}
            className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all ${
              activeTab === day.value
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-500 hover:text-slate-350 dark:hover:text-slate-200'
            }`}
          >
            {day.label}
          </button>
        ))}
      </div>

      {/* Timetable Events List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-medium">Loading schedule...</p>
        </div>
      ) : activeEvents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-250 dark:border-slate-800 p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-3 bg-slate-900/5">
          <Calendar className="h-10 w-10 text-slate-600 mb-1" />
          <p className="text-sm font-semibold">No classes scheduled for this day</p>
          <button
            onClick={() => {
              setDayOfWeek(activeTab);
              setShowAddModal(true);
            }}
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 hover:underline"
          >
            Click here to add your first class
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activeEvents.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between hover:scale-[1.01] transition-all relative overflow-hidden group shadow-sm bg-white dark:bg-slate-900/20 ${getColorClass(item.color)}`}
            >
              <div className="space-y-2.5">
                <div className="flex justify-between items-start gap-4">
                  <span className="text-[10px] font-extrabold tracking-widest uppercase">
                    {item.subject?.code || 'CLASS'}
                  </span>
                  
                  {/* Delete Event Button */}
                  <button
                    onClick={() => handleDeleteEvent(item.id)}
                    className="text-slate-400 hover:text-rose-450 p-1 rounded-lg hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer duration-200"
                    title="Remove class"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>

                <h3 className="font-extrabold text-base md:text-lg tracking-tight">
                  {item.subject?.name || item.customSubject}
                </h3>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1.5 text-xs">
                  <div className="flex items-center space-x-1.5 opacity-80">
                    <Clock className="h-4 w-4" />
                    <span>{item.startTime} - {item.endTime}</span>
                  </div>
                  {item.room && (
                    <div className="flex items-center space-x-1.5 opacity-80">
                      <MapPin className="h-4 w-4" />
                      <span>{item.room}</span>
                    </div>
                  )}
                  {item.teacher && (
                    <div className="flex items-center space-x-1.5 opacity-80">
                      <User className="h-4 w-4" />
                      <span>{item.teacher}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Timetable Modal */}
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
              <Calendar className="h-5.5 w-5.5 text-indigo-500" />
              <span>Add Scheduled Class</span>
            </h2>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-450 p-3 rounded-xl text-xs font-semibold text-center">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddEvent} className="space-y-4">
              {/* Day selection */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Day of Week</label>
                <select
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(parseInt(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                >
                  <option value={1}>Monday</option>
                  <option value={2}>Tuesday</option>
                  <option value={3}>Wednesday</option>
                  <option value={4}>Thursday</option>
                  <option value={5}>Friday</option>
                </select>
              </div>

              {/* Class Title or Registered Subject link */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Link to Registered Subject</label>
                <select
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    if (e.target.value) setCustomSubject('');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                >
                  <option value="">-- None (Enter Custom Title Below) --</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name} {sub.code ? `(${sub.code})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {!subjectId && (
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Custom Subject Title</label>
                  <input
                    type="text"
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    placeholder="e.g. Seminar or Guest Lecture"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  />
                </div>
              )}

              {/* Time fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Start Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">End Time</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Location & Instructor */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Room / Lab</label>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder="e.g. Room 402"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Instructor Name</label>
                  <input
                    type="text"
                    value={teacher}
                    onChange={(e) => setTeacher(e.target.value)}
                    placeholder="e.g. Dr. Jenkins"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Color tag picker */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Color Tag</label>
                <div className="flex gap-2">
                  {colors.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setColor(c.value)}
                      className={`h-7 w-7 rounded-full flex items-center justify-center transition-all ${
                        c.value === 'blue' ? 'bg-blue-500' :
                        c.value === 'emerald' ? 'bg-emerald-500' :
                        c.value === 'indigo' ? 'bg-indigo-500' :
                        c.value === 'purple' ? 'bg-purple-500' : 'bg-amber-500'
                      }`}
                    >
                      {color === c.value && <Check className="h-4 w-4 text-white font-bold" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center space-x-2"
              >
                <span>Add to Timetable</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
