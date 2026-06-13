import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Page Imports
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import CalendarSync from './pages/CalendarSync';
import Insights from './pages/Insights';
import AdminSettings from './pages/AdminSettings';
import Anomalies from './pages/Anomalies';

const Layout = ({ children, darkMode, setDarkMode }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-dark-bg transition-colors duration-200">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

const AppRoutes = ({ darkMode, setDarkMode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-dark-muted font-medium">Booting CostWise AI...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
      <Route path="/" element={<Layout darkMode={darkMode} setDarkMode={setDarkMode}><Dashboard /></Layout>} />
      <Route path="/projects" element={<Layout darkMode={darkMode} setDarkMode={setDarkMode}><Projects /></Layout>} />
      <Route path="/sync" element={<Layout darkMode={darkMode} setDarkMode={setDarkMode}><CalendarSync /></Layout>} />
      <Route path="/insights" element={<Layout darkMode={darkMode} setDarkMode={setDarkMode}><Insights /></Layout>} />
      <Route path="/anomalies" element={<Layout darkMode={darkMode} setDarkMode={setDarkMode}><Anomalies /></Layout>} />
      <Route path="/admin" element={<Layout darkMode={darkMode} setDarkMode={setDarkMode}><AdminSettings /></Layout>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes darkMode={darkMode} setDarkMode={setDarkMode} />
      </AuthProvider>
    </BrowserRouter>
  );
}
