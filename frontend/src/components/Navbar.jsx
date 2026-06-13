import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, LogOut, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ darkMode, setDarkMode }) {
  const { user, loginMock, logout } = useAuth();
  const navigate = useNavigate();

  // Preset demo accounts to swap roles during hackathon demonstration
  const demoUsers = [
    { name: 'Sarah Jenkins (Admin)', email: 'sarah.director@costwise.ai', role: 'Admin' },
    { name: 'John Doe (Manager)', email: 'john.lead@costwise.ai', role: 'Manager' },
    { name: 'Alex Rivera (Employee)', email: 'alex.dev@costwise.ai', role: 'Employee' }
  ];

  const handleRoleSwap = async (e) => {
    const email = e.target.value;
    if (!email) return;
    try {
      await loginMock(email);
      navigate('/'); // Redirect to dashboard on role swap to refresh charts
    } catch (err) {
      alert('Failed to switch demo roles: ' + err.message);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white dark:bg-dark-card border-b border-slate-200 dark:border-dark-border flex items-center justify-between px-8 z-10 transition-colors duration-200">
      {/* Title / Context */}
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
        <span className="text-sm font-semibold text-slate-500 dark:text-dark-muted hidden md:inline">
          Workspace: 
        </span>
        <span className="text-sm font-bold text-slate-800 dark:text-dark-text bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
          Google Calendar Sync
        </span>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Hackathon Demo Role Switcher */}
        <div className="flex items-center gap-2 bg-indigo-50/50 dark:bg-indigo-950/20 px-3 py-1.5 rounded-xl border border-indigo-100 dark:border-indigo-900/40">
          <UserCheck className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide hidden lg:inline">
            Demo Persona:
          </span>
          <select
            value={user?.email || ''}
            onChange={handleRoleSwap}
            className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none border-none cursor-pointer pr-1"
          >
            {demoUsers.map((du) => (
              <option 
                key={du.email} 
                value={du.email} 
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-sans text-xs"
              >
                {du.name}
              </option>
            ))}
          </select>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl transition-all"
          title="Toggle Dark Mode"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200 dark:bg-dark-border"></div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
