'use client';

import React, { useEffect, useState } from 'react';
import { BarChart2, Plus, Trash2, CheckCircle2, XCircle, AlertTriangle, X } from 'lucide-react';

interface AttendanceRecord {
  id: number;
  date: string;
  status: string;
}

interface Subject {
  id: number;
  name: string;
  code: string | null;
  targetPercentage: number;
  totalClasses: number;
  attendedClasses: number;
  absentClasses: number;
  cancelledClasses: number;
  percentage: number;
  records: AttendanceRecord[];
}

export default function Attendance() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formError, setFormError] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [targetPercentage, setTargetPercentage] = useState('75');

  const fetchAttendance = async () => {
    try {
      const res = await fetch('/api/attendance');
      if (res.ok) {
        const data = await res.json();
        setSubjects(data.subjects);
      }
    } catch (err) {
      console.error('Failed to load attendance summary', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleLogAttendance = async (subjectId: number, status: 'PRESENT' | 'ABSENT' | 'CANCELLED') => {
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId,
          status,
          date: new Date().toISOString()
        }),
      });

      if (res.ok) {
        fetchAttendance(); // refresh calculations
      }
    } catch (err) {
      console.error('Failed to log attendance check', err);
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name) {
      setFormError('Please enter a subject name');
      return;
    }

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          code: code || null,
          targetPercentage: parseFloat(targetPercentage),
        }),
      });

      if (res.ok) {
        setShowAddModal(false);
        // Reset form
        setName('');
        setCode('');
        setTargetPercentage('75');
        // Reload data
        fetchAttendance();
      } else {
        const errData = await res.json();
        setFormError(errData.error || 'Failed to add subject');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    }
  };

  const handleDeleteSubject = async (id: number) => {
    if (!confirm('Warning: Deleting this subject will delete all of its recorded attendance history. Do you wish to proceed?')) return;

    try {
      const res = await fetch(`/api/attendance?subjectId=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setSubjects(subjects.filter(s => s.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete subject', err);
    }
  };

  // Helper circle chart calculator
  const getCircleGlow = (percentage: number, target: number) => {
    const r = 24;
    const circ = 2 * Math.PI * r;
    const offset = circ - (percentage / 100) * circ;
    const strokeColor = percentage >= target ? 'stroke-emerald-500' : 'stroke-rose-500';
    return { circ, offset, strokeColor, r };
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center space-x-3">
            <BarChart2 className="h-7 w-7 text-indigo-500" />
            <span>Attendance Tracker</span>
          </h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1">
            Log your classes daily and monitor compliance with your college target thresholds.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-indigo-600/10 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Main Container */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-medium">Computing attendance rates...</p>
        </div>
      ) : subjects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-250 dark:border-slate-800 p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-3 bg-slate-900/5">
          <BarChart2 className="h-10 w-10 text-slate-600 mb-1" />
          <p className="text-sm font-semibold">No subjects registered yet</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 hover:underline"
          >
            Click here to register your first subject
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subjects.map((sub) => {
            const isBelowTarget = sub.percentage < sub.targetPercentage;
            const { circ, offset, strokeColor, r } = getCircleGlow(sub.percentage, sub.targetPercentage);
            return (
              <div 
                key={sub.id} 
                className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/25 p-5 shadow-sm hover:border-slate-350 dark:hover:border-slate-700/80 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Header Row */}
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div className="min-w-0 space-y-0.5">
                      <span className="text-[10px] font-extrabold tracking-widest text-indigo-400 uppercase">
                        {sub.code || 'SUBJ'}
                      </span>
                      <h3 className="font-extrabold text-base md:text-lg truncate max-w-[200px] sm:max-w-[250px]">
                        {sub.name}
                      </h3>
                    </div>

                    {/* Progress Circle Ring */}
                    <div className="relative h-14 w-14 shrink-0 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="28"
                          cy="28"
                          r={r}
                          className="stroke-slate-100 dark:stroke-slate-800/60"
                          strokeWidth="4"
                          fill="transparent"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r={r}
                          className={`transition-all duration-1000 ease-out ${strokeColor}`}
                          strokeWidth="4"
                          strokeDasharray={circ}
                          strokeDashoffset={offset}
                          strokeLinecap="round"
                          fill="transparent"
                        />
                      </svg>
                      <span className="absolute text-[10px] font-black">{sub.percentage}%</span>
                    </div>
                  </div>

                  {/* Summary Counts Row */}
                  <div className="grid grid-cols-3 gap-3 border-y border-slate-100 dark:border-slate-850/80 py-3 mb-4 text-center">
                    <div>
                      <span className="block text-xs font-black text-emerald-400">{sub.attendedClasses}</span>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Attended</span>
                    </div>
                    <div>
                      <span className="block text-xs font-black text-rose-450">{sub.absentClasses}</span>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Absent</span>
                    </div>
                    <div>
                      <span className="block text-xs font-black text-slate-400">{sub.totalClasses}</span>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Total Lectures</span>
                    </div>
                  </div>

                  {/* Warning Alerts */}
                  {isBelowTarget && sub.totalClasses > 0 && (
                    <div className="mb-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl p-3 flex items-start space-x-2 text-[11px] font-medium leading-relaxed">
                      <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                      <span>
                        Attendance is below target of {sub.targetPercentage}%. You need to attend upcoming classes to clear criteria.
                      </span>
                    </div>
                  )}
                </div>

                {/* Footer Quick Action Buttons */}
                <div className="flex items-center justify-between gap-4 mt-auto pt-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleLogAttendance(sub.id, 'PRESENT')}
                      className="px-3 py-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all text-xs font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Present</span>
                    </button>
                    <button
                      onClick={() => handleLogAttendance(sub.id, 'ABSENT')}
                      className="px-3 py-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-all text-xs font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>Absent</span>
                    </button>
                  </div>

                  <button
                    onClick={() => handleDeleteSubject(sub.id)}
                    className="p-2 text-slate-500 hover:text-rose-450 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    title="Remove Subject"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Subject Modal */}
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
              <BarChart2 className="h-5.5 w-5.5 text-indigo-500" />
              <span>Register Subject</span>
            </h2>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-450 p-3 rounded-xl text-xs font-semibold text-center">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddSubject} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Subject Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Theoretical Computer Science"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Subject Code</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. CS-301"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Target Attendance %</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={targetPercentage}
                    onChange={(e) => setTargetPercentage(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center space-x-2"
              >
                <span>Add Subject</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
