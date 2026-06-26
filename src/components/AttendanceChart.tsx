'use client';

import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface SubjectAttendance {
  id: number;
  name: string;
  code: string | null;
  targetPercentage: number;
  totalClasses: number;
  attendedClasses: number;
  absentClasses: number;
  cancelledClasses: number;
  percentage: number;
}

interface AttendanceChartProps {
  subjects: SubjectAttendance[];
}

export default function AttendanceChart({ subjects }: AttendanceChartProps) {
  // Compute overall average
  const totalClassesSum = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
  const attendedClassesSum = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
  const overallPercentage = totalClassesSum > 0 
    ? parseFloat(((attendedClassesSum / totalClassesSum) * 100).toFixed(1)) 
    : 100;

  // Circle path calculations for overall ring gauge
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallPercentage / 100) * circumference;

  // Determine overall color status
  const isOverallGood = overallPercentage >= 75; // standard target threshold
  const ringColorClass = isOverallGood 
    ? 'stroke-indigo-500' 
    : 'stroke-rose-500';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Overall Gauge Ring Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/40 p-6 flex flex-col items-center justify-center shadow-sm relative overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 via-pink-500 to-indigo-500"></div>
        <h3 className="text-md font-semibold mb-6 text-slate-400 self-start">Overall Attendance Status</h3>
        
        <div className="relative flex items-center justify-center w-36 h-36">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background Circle */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              className="stroke-slate-100 dark:stroke-slate-800/60"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Foreground Progress Circle */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              className={`transition-all duration-1000 ease-out ${ringColorClass}`}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          {/* Centered Percentage Label */}
          <div className="absolute text-center">
            <span className="text-3xl font-black tracking-tight">{overallPercentage}%</span>
            <span className="block text-[10px] text-slate-400 font-bold uppercase mt-0.5">Average</span>
          </div>
        </div>

        <div className="mt-6 w-full flex items-center justify-center space-x-3 text-sm">
          {isOverallGood ? (
            <div className="flex items-center space-x-2 text-emerald-500 font-medium">
              <CheckCircle2 className="h-4 w-4" />
              <span>Meeting academic requirements</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-rose-500 font-medium">
              <AlertCircle className="h-4 w-4 animate-bounce" />
              <span>Warning: Attendance below 75%</span>
            </div>
          )}
        </div>
      </div>

      {/* Subject-Wise Comparison Bar Chart Card */}
      <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/40 p-6 shadow-sm backdrop-blur-sm flex flex-col">
        <h3 className="text-md font-semibold mb-6 text-slate-400">Subject Attendance & Target Analysis</h3>
        
        {subjects.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-8 text-slate-500 text-sm">
            No subjects added yet. Add subjects to view analysis.
          </div>
        ) : (
          <div className="space-y-5 flex-1 justify-center flex flex-col">
            {subjects.map((sub) => {
              const isBelowTarget = sub.percentage < sub.targetPercentage;
              return (
                <div key={sub.id} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="truncate max-w-[200px] md:max-w-xs">{sub.name} <span className="text-[10px] text-slate-400">({sub.code})</span></span>
                    <div className="flex items-center space-x-3">
                      <span className={`${isBelowTarget ? 'text-rose-400' : 'text-emerald-400'} font-black`}>
                        {sub.percentage}%
                      </span>
                      <span className="text-slate-400">
                        Target: {sub.targetPercentage}%
                      </span>
                    </div>
                  </div>
                  {/* Custom progress bar */}
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                    {/* Target marker line */}
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-400 dark:bg-slate-600 z-10"
                      style={{ left: `${sub.targetPercentage}%` }}
                      title={`Target: ${sub.targetPercentage}%`}
                    ></div>
                    {/* Progress Fill */}
                    <div 
                      className={`h-full transition-all duration-1000 ease-out rounded-full ${
                        isBelowTarget 
                          ? 'bg-gradient-to-r from-rose-500 to-red-400 shadow-[0_0_8px_rgba(239,68,68,0.3)]' 
                          : 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                      }`}
                      style={{ width: `${sub.percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
