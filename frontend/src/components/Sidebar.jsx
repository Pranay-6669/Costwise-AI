import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CalendarRange, 
  Sparkles, 
  AlertTriangle, 
  Settings,
  Scale
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, role: 'Employee' },
    { name: 'Projects', path: '/projects', icon: FolderKanban, role: 'Employee' },
    { name: 'Calendar Sync', path: '/sync', icon: CalendarRange, role: 'Employee' },
    { name: 'Insights', path: '/insights', icon: Sparkles, role: 'Employee' },
    { name: 'Anomalies', path: '/anomalies', icon: AlertTriangle, role: 'Employee' },
    { name: 'Admin Settings', path: '/admin', icon: Settings, role: 'Admin' }
  ];

  // Filter based on user role
  const visibleItems = navItems.filter(item => {
    if (item.role === 'Admin') {
      return user?.role === 'Admin';
    }
    return true;
  });

  return (
    <aside className="w-64 flex-shrink-0 bg-white dark:bg-dark-card border-r border-slate-200 dark:border-dark-border flex flex-col transition-colors duration-200">
      {/* Brand Logo Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-200 dark:border-dark-border">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md">
          <Scale className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-outfit font-bold text-lg text-slate-800 dark:text-dark-text tracking-wide">
            CostWise <span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </h1>
          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-dark-muted tracking-widest block -mt-1">
            Cost Intelligence
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-150
                ${isActive 
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' 
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50'
                }
              `}
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Role Banner */}
      <div className="p-4 border-t border-slate-200 dark:border-dark-border bg-slate-50/50 dark:bg-slate-900/10">
        <div className="flex items-center gap-3">
          <img 
            src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'} 
            alt="Profile" 
            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-dark-border"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-800 dark:text-dark-text truncate">
              {user?.name}
            </p>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 uppercase tracking-wider">
              {user?.role}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
