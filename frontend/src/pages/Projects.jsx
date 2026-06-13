import React, { useState, useEffect } from 'react';
import { Plus, FolderKanban, ShieldCheck, Lock, AlertTriangle, Layers } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // New Project Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState('Active');
  const [submitting, setSubmitting] = useState(false);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/projects');
      setProjects(res.data);
    } catch (err) {
      console.error('Failed to load projects:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [user]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!name || !budget) {
      alert('Please fill out all required fields.');
      return;
    }
    
    setSubmitting(true);
    try {
      await api.post('/api/projects', { name, description, budget, status });
      setName('');
      setDescription('');
      setBudget('');
      setStatus('Active');
      setShowForm(false);
      await fetchProjects();
    } catch (err) {
      alert('Error creating project: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = async (pId) => {
    if (!window.confirm('Are you sure you want to delete this project? Historic meetings will lose attribution.')) {
      return;
    }
    try {
      await api.post(`/api/projects/delete/${pId}`);
      await fetchProjects();
    } catch (err) {
      alert('Failed to delete: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-3">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 dark:text-dark-muted font-medium text-sm">Loading projects database...</p>
      </div>
    );
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const isAdmin = user?.role === 'Admin';
  const isEmp = user?.role === 'Employee';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold font-outfit text-slate-800 dark:text-dark-text flex items-center gap-2">
            <FolderKanban className="w-8 h-8 text-indigo-500" />
            <span>Enterprise Projects</span>
          </h2>
          <p className="text-xs text-slate-400 dark:text-dark-muted">
            {isEmp 
              ? 'List of active corporate projects associated with meeting attribution.'
              : 'Compare project allocations, expenditures, and manage core budgets.'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm px-4 py-2.5 flex items-center gap-2 transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        )}
      </div>

      {/* Slide-over New Project panel */}
      {showForm && isAdmin && (
        <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 rounded-2xl shadow-md space-y-4 max-w-xl animate-slideDown">
          <h4 className="font-outfit font-bold text-slate-800 dark:text-dark-text">Initialize New Project</h4>
          <form onSubmit={handleCreateProject} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Project Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Project Zeta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-dark-border focus:border-indigo-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Budget Allocation (INR) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 500000"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-dark-border focus:border-indigo-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Description</label>
              <textarea
                placeholder="Describe scope, context, and key tags of the project..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-dark-border focus:border-indigo-500 focus:outline-none rounded-xl px-4 py-2.5 text-sm h-20 resize-none"
              ></textarea>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-350 px-4 py-2 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 shadow-md shadow-indigo-600/10"
              >
                {submitting ? 'Creating...' : 'Confirm Init'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Projects Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => {
          // Progress math
          const ratio = project.budget ? (project.actualSpend / project.budget) : 0;
          const pct = Math.min(Math.round(ratio * 100), 100);
          const isOverrun = ratio > 1.0;
          const isWarning = ratio >= 0.8 && ratio <= 1.0;

          return (
            <div 
              key={project._id} 
              className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    project.status === 'Active' 
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' 
                      : project.status === 'Completed'
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                  }`}>
                    {project.status}
                  </span>
                  
                  {isAdmin && (
                    <button 
                      onClick={() => handleDeleteProject(project._id)}
                      className="text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-2 py-1 rounded-md transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>

                <h3 className="text-lg font-bold font-outfit text-slate-800 dark:text-dark-text tracking-tight">
                  {project.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-dark-muted leading-relaxed line-clamp-2">
                  {project.description || 'No description provided.'}
                </p>
              </div>

              {/* Card Metrics & Budgets */}
              <div className="space-y-4 mt-6 pt-6 border-t border-slate-100 dark:border-dark-border/40">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-dark-muted">
                  <span>Hours Tracked:</span>
                  <span className="text-slate-800 dark:text-slate-200 font-bold">{project.hoursSpent} hrs</span>
                </div>

                {isEmp ? (
                  // Privacy Lock block for standard employees
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-dashed border-slate-200 dark:border-dark-border/40 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5 text-slate-400" /> Budget Details Hidden</span>
                    <span className="text-[9px] uppercase font-bold text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">Security Rule</span>
                  </div>
                ) : (
                  // Full payroll analytics for Admins/Managers
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 dark:text-dark-muted">AI Spend vs Budget:</span>
                      <span className={`font-bold ${isOverrun ? 'text-rose-600 dark:text-rose-400' : isWarning ? 'text-amber-600' : 'text-indigo-600'}`}>
                        {pct}%
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOverrun ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>

                    <div className="flex justify-between items-center text-xs pt-1">
                      <span className="font-bold text-slate-700 dark:text-slate-350">{formatCurrency(project.actualSpend)}</span>
                      <span className="text-slate-400 dark:text-dark-muted">Budget: {formatCurrency(project.budget)}</span>
                    </div>

                    {/* Warning Alerts */}
                    {isOverrun && (
                      <div className="flex items-center gap-1.5 text-[10px] text-rose-600 bg-rose-50 dark:bg-rose-950/20 px-2 py-1 rounded-md font-bold mt-1">
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Budget allocation overrun! Adjust rates or sync range.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
