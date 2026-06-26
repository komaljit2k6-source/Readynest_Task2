'use client';

import React, { useEffect, useState } from 'react';
import { User, Mail, Building, BookOpen, Shield, Lock, Save, Award } from 'lucide-react';

interface UserProfile {
  id: number;
  email: string;
  name: string;
  role: string;
  college: string | null;
  major: string | null;
  avatar: string;
  createdAt: string;
}

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form inputs
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [major, setMajor] = useState('');
  const [avatar, setAvatar] = useState('avatar1');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const avatars = [
    { id: 'avatar1', label: 'Classic Blue', grad: 'from-blue-500 to-indigo-600' },
    { id: 'avatar2', label: 'Forest Green', grad: 'from-emerald-400 to-teal-650' },
    { id: 'avatar3', label: 'Sunset Rose', grad: 'from-pink-500 to-rose-600' },
    { id: 'avatar4', label: 'Vibrant Orange', grad: 'from-amber-400 to-orange-500' },
    { id: 'avatar5', label: 'Regal Purple', grad: 'from-purple-500 to-violet-600' },
  ];

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
        setName(data.user.name);
        setCollege(data.user.college || '');
        setMajor(data.user.major || '');
        setAvatar(data.user.avatar || 'avatar1');
      }
    } catch (err) {
      console.error('Failed to load profile', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword && newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    setSubmitting(true);

    try {
      const payload: any = { name, college, major, avatar };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess('Profile updated successfully!');
        // Clear password fields
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        // Reload details
        setProfile(data.user);
      } else {
        setError(data.error || 'Failed to update profile');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-400 font-medium">Loading profile settings...</p>
      </div>
    );
  }

  const activeAvatarDetails = avatars.find(a => a.id === avatar) || avatars[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold flex items-center space-x-3">
          <User className="h-7 w-7 text-indigo-500" />
          <span>Profile & Account Settings</span>
        </h1>
        <p className="text-slate-400 text-xs md:text-sm mt-1">
          Customize your student info card and manage your system credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Avatar Card (4cols) */}
        <div className="md:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-850/60 bg-white dark:bg-slate-900/20 p-6 flex flex-col items-center text-center shadow-sm backdrop-blur-sm">
          <div className={`h-24 w-24 rounded-full bg-gradient-to-br ${activeAvatarDetails.grad} flex items-center justify-center text-white text-4xl font-extrabold border-4 border-white/10 shadow-lg mb-4`}>
            {name ? name.charAt(0).toUpperCase() : 'C'}
          </div>
          
          <h2 className="font-extrabold text-lg">{name || 'Student'}</h2>
          <p className="text-xs text-indigo-400 font-bold capitalize mt-0.5">{profile?.role.toLowerCase()}</p>
          
          <div className="mt-6 w-full space-y-3 border-t border-slate-100 dark:border-slate-850 pt-5 text-left text-xs text-slate-500 font-bold">
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-slate-605" />
              <span className="truncate">{profile?.email}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-slate-605" />
              <span>Registered Role: {profile?.role}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Award className="h-4 w-4 text-slate-605" />
              <span>Joined: {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Form Card (8cols) */}
        <div className="md:col-span-8">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-850/60 bg-white dark:bg-slate-900/15 p-6 md:p-8 shadow-sm">
            
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-450 p-3.5 rounded-xl text-xs font-semibold mb-6 text-center">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3.5 rounded-xl text-xs font-semibold mb-6 text-center">
                {success}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              
              <div className="space-y-4">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-wide border-b border-slate-100 dark:border-slate-850/50 pb-2">Student Information</h3>
                
                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                {/* College & Major */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">College / University</label>
                    <div className="relative">
                      <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Major / Field</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        value={major}
                        onChange={(e) => setMajor(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Avatar Picker */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2.5 uppercase">Profile Tag color</label>
                  <div className="flex flex-wrap gap-2">
                    {avatars.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setAvatar(av.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                          avatar === av.id
                            ? 'bg-indigo-650/20 border-indigo-500 text-indigo-350 dark:text-indigo-300'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {av.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Password Section */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-850/50">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-wide border-b border-slate-100 dark:border-slate-850/50 pb-2">Change Password</h3>
                
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Current Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Required to set a new password"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 text-sm focus:outline-none placeholder-slate-650"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 text-sm focus:outline-none placeholder-slate-650"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Confirm New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-indigo-500 text-sm focus:outline-none placeholder-slate-650"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-650 hover:bg-indigo-600 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <Save className="h-4.5 w-4.5" />
                <span>{submitting ? 'Updating settings...' : 'Save Profile Settings'}</span>
              </button>

            </form>
          </div>
        </div>

      </div>

    </div>
  );
}
