'use client';

import React, { useEffect, useState } from 'react';
import { CheckSquare, Plus, Trash2, Calendar, AlertCircle, X, Check } from 'lucide-react';

interface Subject {
  id: number;
  name: string;
  code: string | null;
}

interface Task {
  id: number;
  title: string;
  description: string | null;
  dueDate: string;
  completed: boolean;
  priority: string;
  subjectId: number | null;
  subject: Subject | null;
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formError, setFormError] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [subjectId, setSubjectId] = useState('');

  const fetchTasksAndSubjects = async () => {
    try {
      const [taskRes, subRes] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/attendance')
      ]);

      if (taskRes.ok && subRes.ok) {
        const taskData = await taskRes.json();
        const subData = await subRes.json();
        setTasks(taskData.tasks);
        setSubjects(subData.subjects);
      }
    } catch (err) {
      console.error('Failed to load tasks', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasksAndSubjects();
  }, []);

  const handleToggleComplete = async (task: Task) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: task.id,
          completed: !task.completed,
        }),
      });

      if (res.ok) {
        setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t));
      }
    } catch (err) {
      console.error('Failed to toggle task state', err);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title || !dueDate) {
      setFormError('Please enter a title and select a due date');
      return;
    }

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description: description || null,
          dueDate,
          priority,
          subjectId: subjectId || null,
        }),
      });

      if (res.ok) {
        setShowAddModal(false);
        // Reset form
        setTitle('');
        setDescription('');
        setDueDate('');
        setPriority('MEDIUM');
        setSubjectId('');
        // Reload data
        fetchTasksAndSubjects();
      } else {
        const errData = await res.json();
        setFormError(errData.error || 'Failed to add task');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    }
  };

  const handleDeleteTask = async (id: number) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      const res = await fetch(`/api/tasks?id=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setTasks(tasks.filter(t => t.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  // Filter tasks based on activeTab
  const filteredTasks = tasks.filter(t => activeTab === 'pending' ? !t.completed : t.completed);

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold flex items-center space-x-3">
            <CheckSquare className="h-7 w-7 text-indigo-500" />
            <span>Task Tracker</span>
          </h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1">
            Track assignment submission dates, test dates, and personal study targets.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-indigo-600/10 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>New Task</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-2xl border border-slate-200 dark:border-slate-850/60 max-w-xs">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all ${
            activeTab === 'pending'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-500 hover:text-slate-350 dark:hover:text-slate-200'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all ${
            activeTab === 'completed'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-500 hover:text-slate-350 dark:hover:text-slate-200'
          }`}
        >
          Completed
        </button>
      </div>

      {/* Tasks List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-medium">Loading tasks...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-250 dark:border-slate-800 p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-3 bg-slate-900/5">
          <CheckSquare className="h-10 w-10 text-slate-600 mb-1" />
          <p className="text-sm font-semibold">No {activeTab} tasks found</p>
          {activeTab === 'pending' && (
            <button
              onClick={() => setShowAddModal(true)}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 hover:underline"
            >
              Click here to create a task
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const isOverdue = new Date(task.dueDate) < new Date() && !task.completed;
            return (
              <div
                key={task.id}
                className={`rounded-2xl border bg-white dark:bg-slate-900/30 p-5 flex items-start gap-4 hover:border-slate-350 dark:hover:border-slate-700/80 transition-all shadow-sm group ${
                  task.completed ? 'opacity-70' : ''
                }`}
              >
                {/* Custom Checkbox */}
                <button
                  onClick={() => handleToggleComplete(task)}
                  className={`mt-1 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    task.completed
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'border-slate-350 dark:border-slate-750 hover:border-indigo-500'
                  }`}
                >
                  {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </button>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className={`font-extrabold text-sm md:text-base tracking-tight truncate ${
                      task.completed ? 'line-through text-slate-400' : ''
                    }`}>
                      {task.title}
                    </h3>
                    
                    <div className="flex items-center space-x-2 shrink-0">
                      {/* Priority Tag */}
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full tracking-wider ${
                        task.priority === 'HIGH' 
                          ? 'bg-rose-500/10 text-rose-450' 
                          : task.priority === 'MEDIUM' 
                            ? 'bg-amber-500/10 text-amber-400' 
                            : 'bg-blue-500/10 text-blue-400'
                      }`}>
                        {task.priority}
                      </span>
                      
                      {/* Subject Code */}
                      {task.subject && (
                        <span className="text-[9px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full tracking-wider">
                          {task.subject.code || 'CS'}
                        </span>
                      )}
                    </div>
                  </div>

                  {task.description && (
                    <p className={`text-xs text-slate-450 dark:text-slate-400 leading-relaxed font-medium ${
                      task.completed ? 'line-through text-slate-500' : ''
                    }`}>
                      {task.description}
                    </p>
                  )}

                  <div className="flex items-center space-x-4 pt-1 text-[11px] font-semibold text-slate-500">
                    <div className={`flex items-center space-x-1.5 ${
                      isOverdue ? 'text-rose-400' : ''
                    }`}>
                      <Calendar className="h-3.5 w-3.5" />
                      <span>
                        Due:{' '}
                        {new Date(task.dueDate).toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      {isOverdue && (
                        <div className="flex items-center space-x-0.5 text-rose-450 font-bold ml-1 animate-pulse">
                          <AlertCircle className="h-3 w-3" />
                          <span>Overdue</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delete Task Button */}
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="text-slate-400 hover:text-rose-450 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer duration-200 shrink-0 self-start"
                  title="Delete task"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Task Modal */}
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
              <CheckSquare className="h-5.5 w-5.5 text-indigo-500" />
              <span>Create New Task</span>
            </h2>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-450 p-3 rounded-xl text-xs font-semibold text-center">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Task Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Lab Report Submission"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter details of assignment or project requirements..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Subject</label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                  >
                    <option value="">-- General Task --</option>
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center space-x-2"
              >
                <span>Create Task</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
