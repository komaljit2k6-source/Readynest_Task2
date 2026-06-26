'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Calendar, 
  CheckSquare, 
  BarChart2, 
  FileText, 
  Megaphone, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X,
  GraduationCap
} from 'lucide-react';

interface UserData {
  id: number;
  email: string;
  name: string;
  role: string;
  college: string | null;
  major: string | null;
  avatar: string;
}

export default function Navigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true); // default to dark mode for premium feel

  // Dynamic SVG avatar picker
  const getAvatarSvg = (avatarName: string) => {
    const seed = avatarName || 'avatar1';
    // Return simple clean colorful initials based on avatar name
    const colors: Record<string, string> = {
      avatar1: 'from-blue-500 to-indigo-600',
      avatar2: 'from-emerald-400 to-teal-600',
      avatar3: 'from-pink-500 to-rose-600',
      avatar4: 'from-amber-400 to-orange-500',
      avatar5: 'from-purple-500 to-violet-600',
    };
    const grad = colors[seed] || 'from-indigo-500 to-purple-600';
    const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'C';

    return (
      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${grad} flex items-center justify-center text-white font-bold border-2 border-white/15 shadow-md`}>
        {initial}
      </div>
    );
  };

  useEffect(() => {
    // Check dark mode preference or default
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    // Fetch user info
    const checkUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.status === 401) {
          // If public/auth-related pages, do not redirect, but otherwise redirect
          if (pathname !== '/' && pathname !== '') {
            router.push('/');
          }
        } else if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (err) {
        console.error('Failed to load user', err);
      }
    };
    checkUser();
  }, [pathname, router]);

  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    if (nextTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/');
      }
    } catch (err) {
      console.error('Failed to log out', err);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Timetable', path: '/timetable', icon: Calendar },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Attendance', path: '/attendance', icon: BarChart2 },
    { name: 'Notes', path: '/notes', icon: FileText },
    { name: 'Notice Board', path: '/notices', icon: Megaphone },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  // If on Landing Page, don't show the navigation panel structure
  const isLandingPage = pathname === '/' || pathname === '';

  if (isLandingPage) {
    return <div className="min-h-screen bg-slate-900 text-slate-100">{children}</div>;
  }

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-300 ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Mobile Top Bar */}
      <header className={`md:hidden flex items-center justify-between px-5 py-4 border-b transition-colors ${isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white/90 border-slate-200'} sticky top-0 z-40 backdrop-blur-md`}>
        <div className="flex items-center space-x-2">
          <GraduationCap className="h-7 w-7 text-indigo-500" />
          <span className="font-extrabold text-lg bg-gradient-to-r from-violet-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">CampusHub</span>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={toggleTheme} 
            className={`p-2 rounded-lg transition-all ${isDarkMode ? 'hover:bg-slate-800 text-amber-300' : 'hover:bg-slate-100 text-slate-600'}`}
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className={`p-2 rounded-lg transition-all ${isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'}`}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Sidebar Navigation - Desktop */}
      <aside className={`hidden md:flex flex-col w-64 border-r transition-colors shrink-0 ${isDarkMode ? 'bg-slate-900/50 border-slate-850' : 'bg-white border-slate-200'} p-5`}>
        <div className="flex items-center space-x-3 mb-8 px-2">
          <GraduationCap className="h-8 w-8 text-indigo-500 animate-pulse" />
          <span className="font-black text-xl bg-gradient-to-r from-violet-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">CampusHub</span>
        </div>

        {/* User Card */}
        {user && (
          <div className={`flex items-center space-x-3 p-3 mb-6 rounded-xl border transition-all ${isDarkMode ? 'bg-slate-850/50 border-slate-800' : 'bg-slate-100/50 border-slate-200'}`}>
            {getAvatarSvg(user.avatar)}
            <div className="overflow-hidden">
              <h4 className="font-semibold text-sm truncate">{user.name}</h4>
              <p className="text-xs text-slate-400 truncate capitalize">{user.role.toLowerCase()}</p>
            </div>
          </div>
        )}

        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link 
                key={item.name} 
                href={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all group relative overflow-hidden ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                    : isDarkMode 
                      ? 'text-slate-400 hover:bg-slate-850 hover:text-white' 
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}`} />
                <span>{item.name}</span>
                {isActive && (
                  <span className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-white rounded-r-md"></span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-5 border-t border-slate-800/10 space-y-3">
          <button 
            onClick={toggleTheme}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isDarkMode ? 'text-slate-400 hover:bg-slate-850 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center space-x-3">
              {isDarkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-500" />}
              <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </div>
            <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${isDarkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-4' : ''}`}></div>
            </div>
          </button>

          <button 
            onClick={handleLogout}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-all`}
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Navigation (Slide-down menu) */}
      {isMobileMenuOpen && (
        <div className={`md:hidden flex flex-col px-5 py-4 border-b space-y-2 animate-fadeIn z-30 transition-colors ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          {user && (
            <div className="flex items-center space-x-3 pb-3 border-b border-slate-800/20 mb-2">
              {getAvatarSvg(user.avatar)}
              <div>
                <h4 className="font-semibold text-sm">{user.name}</h4>
                <p className="text-xs text-slate-400 capitalize">{user.role.toLowerCase()}</p>
              </div>
            </div>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link 
                key={item.name} 
                href={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl font-medium ${
                  isActive 
                    ? 'bg-indigo-600 text-white' 
                    : isDarkMode 
                      ? 'text-slate-400 hover:bg-slate-800 hover:text-white' 
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
          <button 
            onClick={() => {
              setIsMobileMenuOpen(false);
              handleLogout();
            }}
            className="flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-rose-400 hover:bg-rose-500/10"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <div className="flex-1 p-5 md:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Bar Navigation (Persistent) */}
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 border-t flex justify-around py-2 z-40 backdrop-blur-md shadow-lg transition-colors ${
        isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/95 border-slate-200'
      }`}>
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link 
              key={item.name} 
              href={item.path}
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all ${
                isActive 
                  ? 'text-indigo-400' 
                  : isDarkMode 
                    ? 'text-slate-500 hover:text-slate-300' 
                    : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] mt-1 font-medium">{item.name}</span>
            </Link>
          );
        })}
        {/* Extra link for profile/more in bottom nav */}
        <Link 
          href="/profile"
          className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all ${
            pathname === '/profile' 
              ? 'text-indigo-400' 
              : isDarkMode 
                ? 'text-slate-500 hover:text-slate-300' 
                : 'text-slate-400 hover:text-slate-700'
          }`}
        >
          <User className="h-5 w-5" />
          <span className="text-[10px] mt-1 font-medium">Profile</span>
        </Link>
      </nav>
    </div>
  );
}
