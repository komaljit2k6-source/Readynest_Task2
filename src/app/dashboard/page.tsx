'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Calendar, 
  CheckSquare, 
  Megaphone, 
  AlertTriangle, 
  Clock, 
  MapPin, 
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import AttendanceChart from '@/components/AttendanceChart';

export default function Dashboard() {
  const [data, setData] = useState<any>({
    timetable: [],
    tasks: [],
    attendance: [],
    notices: []
  });
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch current user session
        const meRes = await fetch('/api/auth/me');
        if (meRes.ok) {
          const meData = await meRes.json();
          setUserName(meData.user.name);
        }

        // Fetch timetable, tasks, attendance, notices in parallel
        const [ttRes, taskRes, attRes, noticeRes] = await Promise.all([
          fetch('/api/timetable'),
          fetch('/api/tasks?completed=false'),
          fetch('/api/attendance'),
          fetch('/api/notices')
        ]);

        const ttData = await ttRes.json();
        const taskData = await taskRes.json();
        const attData = await attRes.json();
        const noticeData = await noticeRes.json();

        setData({
          timetable: ttData.events || [],
          tasks: taskData.tasks || [],
          attendance: attData.subjects || [],
          notices: noticeData.notices || []
        });
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Filter timetable for current day
  const getTodayTimetable = () => {
    // JS getDay() returns 0 for Sunday, 1 for Monday, etc.
    const today = new Date().getDay();
    // In our DB: 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri
    // Default to Monday (1) if weekend for demo preview value
    const lookupDay = today === 0 || today === 6 ? 1 : today;
    
    return data.timetable.filter((e: any) => e.dayOfWeek === lookupDay);
  };

  const getDayName = (dayNum: number) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayNum];
  };

  const todayNum = new Date().getDay();
  const todayName = todayNum === 0 || todayNum === 6 ? 'Monday (Demo Preview)' : getDayName(todayNum);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-medium text-sm">Loading your dashboard...</p>
      </div>
    );
  }

  const todayClasses = getTodayTimetable();
  const lowAttendanceSubjects = data.attendance.filter((s: any) => s.percentage < s.targetPercentage);
  const urgentTasks = data.tasks.slice(0, 3); // top 3 closest tasks

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-750 p-6 md:p-8 text-white shadow-xl shadow-indigo-950/20">
        <div className="absolute top-0 right-0 w-32 h-32 md:w-48 md:h-48 bg-white/5 rounded-full translate-x-10 -translate-y-10 blur-xl"></div>
        <div className="relative z-10 space-y-2">
          <span className="text-xs md:text-sm font-bold uppercase tracking-wider text-indigo-200">Welcome Back</span>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">Hey, {userName || 'Student'}!</h1>
          <p className="text-xs md:text-sm text-indigo-100/80 max-w-md font-medium">
            Here is a snapshot of your campus activities for today.
          </p>
        </div>
      </div>

      {/* Attendance Alert Notification (Conditional) */}
      {lowAttendanceSubjects.length > 0 && (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/5 dark:bg-rose-500/10 p-4 flex items-start space-x-3 text-rose-500">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 animate-pulse" />
          <div className="text-xs md:text-sm">
            <span className="font-bold">Attendance Warning:</span> You are falling below your target attendance in{' '}
            <span className="font-extrabold">{lowAttendanceSubjects.map((s: any) => s.name).join(', ')}</span>. 
            Attend your next lectures to bring up your percentage!
          </div>
        </div>
      )}

      {/* Main Grid: Today's Classes & Urgent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Today's Classes Summary (Left/7cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg md:text-xl font-bold flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-indigo-500" />
              <span>Classes for {todayName}</span>
            </h2>
            <Link 
              href="/timetable"
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 transition-colors"
            >
              <span>Full Schedule</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-4">
            {todayClasses.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/20 p-8 text-center text-slate-400 text-sm">
                No classes scheduled for today. Rest up!
              </div>
            ) : (
              todayClasses.map((item: any) => (
                <div 
                  key={item.id} 
                  className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/30 p-5 flex items-center justify-between hover:border-slate-350 dark:hover:border-slate-700/80 transition-all shadow-sm group"
                >
                  <div className="space-y-1.5 min-w-0">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                      {item.subject?.code || 'CLASS'}
                    </span>
                    <h4 className="font-bold text-sm md:text-base truncate max-w-[200px] md:max-w-md">
                      {item.subject?.name || item.customSubject}
                    </h4>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-450 dark:text-slate-400">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{item.startTime} - {item.endTime}</span>
                      </div>
                      {item.room && (
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{item.room}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  {item.teacher && (
                    <div className="hidden sm:block text-right shrink-0">
                      <span className="block text-xs font-bold">{item.teacher}</span>
                      <span className="text-[10px] text-slate-500">Instructor</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Urgent Tasks Checklist Summary (Right/5cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg md:text-xl font-bold flex items-center space-x-2">
              <CheckSquare className="h-5 w-5 text-indigo-500" />
              <span>Pending Deadlines</span>
            </h2>
            <Link 
              href="/tasks"
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 transition-colors"
            >
              <span>Manage Tasks</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/30 p-5 shadow-sm space-y-4">
            {urgentTasks.length === 0 ? (
              <div className="py-8 text-center text-slate-455 text-sm flex flex-col items-center justify-center space-y-2">
                <ClipboardList className="h-8 w-8 text-slate-600 mb-1" />
                <span>All caught up! No pending tasks.</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-850">
                {urgentTasks.map((task: any, index: number) => {
                  const isOverdue = new Date(task.dueDate) < new Date() && !task.completed;
                  return (
                    <div key={task.id} className={`py-3.5 ${index === 0 ? 'pt-0' : ''} ${index === urgentTasks.length - 1 ? 'pb-0' : ''} flex items-start justify-between gap-3`}>
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs md:text-sm truncate max-w-[180px] md:max-w-xs">{task.title}</h4>
                        <p className="text-[10px] text-slate-500 mt-0.5 truncate">{task.subject?.name || 'General'}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full tracking-wide ${
                          task.priority === 'HIGH' 
                            ? 'bg-rose-500/10 text-rose-450' 
                            : task.priority === 'MEDIUM' 
                              ? 'bg-amber-500/10 text-amber-400' 
                              : 'bg-blue-500/10 text-blue-400'
                        }`}>
                          {task.priority}
                        </span>
                        <span className={`block text-[10px] mt-1 font-semibold ${isOverdue ? 'text-rose-400' : 'text-slate-450'}`}>
                          Due: {new Date(task.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Attendance Analytics (Full Width card Component) */}
      <div className="space-y-4">
        <h2 className="text-lg md:text-xl font-bold">Attendance Analytics</h2>
        <AttendanceChart subjects={data.attendance} />
      </div>

      {/* Notice Board Feed Banner */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-bold flex items-center space-x-2">
            <Megaphone className="h-5 w-5 text-indigo-500" />
            <span>Latest Announcements</span>
          </h2>
          <Link 
            href="/notices"
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 transition-colors"
          >
            <span>Notice Board</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.notices.slice(0, 2).map((notice: any) => (
            <div 
              key={notice.id} 
              className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/30 p-5 shadow-sm hover:border-slate-350 dark:hover:border-slate-700/80 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full tracking-wider ${
                    notice.category === 'URGENT' 
                      ? 'bg-rose-500/10 text-rose-400' 
                      : notice.category === 'ACADEMIC' 
                        ? 'bg-indigo-500/10 text-indigo-400' 
                        : 'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    {notice.category}
                  </span>
                  <span className="text-[10px] text-slate-500 font-semibold">
                    {new Date(notice.date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                  </span>
                </div>
                <h4 className="font-bold text-sm md:text-base line-clamp-1">{notice.title}</h4>
                <p className="text-xs text-slate-450 dark:text-slate-400 line-clamp-2 leading-relaxed">{notice.content}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-850/50 flex items-center justify-between text-[10px] text-slate-500 font-bold">
                <span>Posted by: {notice.postedBy}</span>
              </div>
            </div>
          ))}
          {data.notices.length === 0 && (
            <div className="col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/20 p-8 text-center text-slate-400 text-sm">
              No campus announcements posted. Pinned notices will appear here.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
