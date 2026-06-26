'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  GraduationCap, 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  CheckCircle,
  Building,
  BookOpen
} from 'lucide-react';

export default function EntryPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [major, setMajor] = useState('');
  const [avatar, setAvatar] = useState('avatar1');

  useEffect(() => {
    // Check if user is already logged in
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          router.push('/dashboard');
        }
      } catch (err) {
        // Not logged in, stay on page
      }
    };
    checkSession();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin 
      ? { email, password }
      : { name, email, password, college, major, avatar };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Quick fill logins for seeding
  const handleQuickLogin = (role: 'student' | 'admin') => {
    setEmail(role === 'student' ? 'student@college.edu' : 'admin@college.edu');
    setPassword('password123');
    setIsLogin(true);
  };

  const avatars = [
    { id: 'avatar1', label: 'Classic Blue' },
    { id: 'avatar2', label: 'Forest Green' },
    { id: 'avatar3', label: 'Sunset Rose' },
    { id: 'avatar4', label: 'Vibrant Orange' },
    { id: 'avatar5', label: 'Regal Purple' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      
      {/* Absolute Decorative Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-pink-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 items-center">
        
        {/* Left Side: Product Intro / Visual Section */}
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start space-x-3">
            <div className="bg-indigo-600/30 p-2.5 rounded-2xl border border-indigo-500/30">
              <GraduationCap className="h-9 w-9 text-indigo-400" />
            </div>
            <span className="font-black text-2xl tracking-wider bg-gradient-to-r from-violet-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">CampusHub</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
            Your Entire College Life, <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              In One Portal.
            </span>
          </h1>

          <p className="text-slate-400 text-sm md:text-base max-w-md mx-auto lg:mx-0 font-medium">
            Manage your daily class timetable, log daily attendance levels, track assignment deadlines, keep study session notes, and read administrator announcements instantly.
          </p>

          <div className="hidden lg:grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/30">
              <CheckCircle className="h-5 w-5 text-indigo-400 mb-2" />
              <h4 className="font-semibold text-sm">Timetable Grid</h4>
              <p className="text-xs text-slate-500 mt-1">Organized weekly schedule tracker.</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/30">
              <CheckCircle className="h-5 w-5 text-pink-400 mb-2" />
              <h4 className="font-semibold text-sm">Attendance Ring</h4>
              <p className="text-xs text-slate-500 mt-1">Calculates check-in rates and alerts.</p>
            </div>
          </div>
        </div>

        {/* Right Side: Authentication Form Card */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/40 backdrop-blur-xl p-6 md:p-8 shadow-2xl relative">
            
            {/* Toggle header */}
            <div className="flex bg-slate-950 p-1.5 rounded-2xl mb-8 border border-slate-900">
              <button 
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${
                  isLogin ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button 
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${
                  !isLogin ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="bg-rose-500/15 border border-rose-500/30 text-rose-400 p-3.5 rounded-2xl text-xs font-semibold mb-5 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {!isLogin && (
                <>
                  {/* Name field */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                      <input 
                        type="text" 
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Mercer"
                        className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-sm transition-colors"
                      />
                    </div>
                  </div>

                  {/* College & Major fields */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">College</label>
                      <div className="relative">
                        <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input 
                          type="text"
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          placeholder="State Tech"
                          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-sm transition-colors"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Major</label>
                      <div className="relative">
                        <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input 
                          type="text"
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                          placeholder="Comp Sci"
                          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-sm transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Avatar Picker */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2.5 uppercase tracking-wide">Choose Profile Tag</label>
                    <div className="flex flex-wrap gap-2">
                      {avatars.map((av) => (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => setAvatar(av.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                            avatar === av.id 
                              ? 'bg-indigo-600/25 border-indigo-500 text-indigo-300' 
                              : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-350'
                          }`}
                        >
                          {av.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Email field */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">College Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@college.edu"
                    className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-sm transition-colors"
                  />
                </div>
              </div>

              {/* Password field */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-850 focus:border-indigo-500 focus:outline-none text-sm transition-colors"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 px-4 rounded-2xl text-sm transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed group mt-2"
              >
                <span>{loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}</span>
                {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
              </button>
            </form>

            {/* Quick Login Section for Testing */}
            {isLogin && (
              <div className="mt-8 pt-6 border-t border-slate-850/50">
                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center mb-4">Quick Demo Login</span>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    type="button" 
                    onClick={() => handleQuickLogin('student')}
                    className="py-2.5 rounded-xl bg-slate-950 border border-slate-850/80 text-xs font-bold text-indigo-400 hover:bg-slate-900 transition-colors flex flex-col items-center"
                  >
                    <span>Log in as Student</span>
                    <span className="text-[9px] font-normal text-slate-500 mt-0.5">student@college.edu</span>
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleQuickLogin('admin')}
                    className="py-2.5 rounded-xl bg-slate-950 border border-slate-850/80 text-xs font-bold text-pink-400 hover:bg-slate-900 transition-colors flex flex-col items-center"
                  >
                    <span>Log in as Admin</span>
                    <span className="text-[9px] font-normal text-slate-500 mt-0.5">admin@college.edu</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
