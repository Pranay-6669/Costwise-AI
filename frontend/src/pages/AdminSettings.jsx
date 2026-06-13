import React, { useState, useEffect } from 'react';
import { Settings, ShieldAlert, CheckCircle2, IndianRupee, HelpCircle, Save } from 'lucide-react';
import api from '../api';

export default function AdminSettings() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRule, setEditingRule] = useState({ role: '', hourlyRate: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchRules = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/cost-rules');
      setRules(res.data);
    } catch (err) {
      console.error('Failed to load rules:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleEditClick = (rule) => {
    setEditingRule({ role: rule.role, hourlyRate: rule.hourlyRate });
  };

  const handleUpdateRule = async (e) => {
    e.preventDefault();
    if (editingRule.hourlyRate === '') return;
    
    setSubmitting(true);
    try {
      await api.post('/api/cost-rules', {
        role: editingRule.role,
        hourlyRate: Number(editingRule.hourlyRate)
      });
      setEditingRule({ role: '', hourlyRate: '' });
      alert('Cost rule updated. Re-evaluating historical meeting expenses in background...');
      await fetchRules();
    } catch (err) {
      alert('Failed to update cost rule: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-3">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 dark:text-dark-muted font-medium text-sm">Fetching corporate rules...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold font-outfit text-slate-800 dark:text-dark-text flex items-center gap-2">
          <Settings className="w-8 h-8 text-indigo-500" />
          <span>Admin Settings</span>
        </h2>
        <p className="text-xs text-slate-400 dark:text-dark-muted">
          Manage corporate payroll hourly rules. Any updates here automatically trigger recalculation of historical meeting spends.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Cost Rules Config List (7 Columns) */}
        <div className="md:col-span-7 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 rounded-2xl shadow-sm space-y-6">
          <h3 className="text-base font-bold font-outfit text-slate-800 dark:text-dark-text">Hourly Rate Configuration Rules</h3>
          
          <div className="space-y-3">
            {rules.map((rule) => (
              <div 
                key={rule._id} 
                className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-900/10 rounded-xl border border-slate-150 dark:border-dark-border/40 hover:border-indigo-500/35 transition-all"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-dark-text uppercase tracking-tight">{rule.role}</h4>
                  <p className="text-[10px] text-slate-400 dark:text-dark-muted">Last updated: {new Date(rule.updatedAt).toLocaleDateString()}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <span className="font-mono font-bold text-sm text-slate-700 dark:text-slate-350 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg flex items-center">
                    ₹{rule.hourlyRate}/hr
                  </span>
                  
                  <button 
                    onClick={() => handleEditClick(rule)}
                    className="text-xs font-bold text-indigo-500 hover:text-indigo-600 transition-colors"
                  >
                    Configure
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Edit Panel (5 Columns) */}
        <div className="md:col-span-5 space-y-6">
          {editingRule.role ? (
            <div className="bg-white dark:bg-dark-card border border-indigo-100 dark:border-indigo-900/30 p-6 rounded-2xl shadow-sm space-y-4 animate-slideDown">
              <div className="flex items-center gap-1.5 text-indigo-500 font-bold text-sm">
                <Settings className="w-4 h-4 animate-spin" />
                <span>Configure Rate</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-dark-muted">Adjusting rate for: <strong className="text-slate-700 dark:text-slate-300 uppercase">{editingRule.role}</strong></p>
              
              <form onSubmit={handleUpdateRule} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">New Hourly Rate (INR)</label>
                  <div className="relative">
                    <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="number"
                      required
                      placeholder="e.g. 1000"
                      value={editingRule.hourlyRate}
                      onChange={(e) => setEditingRule(prev => ({ ...prev, hourlyRate: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-dark-border focus:border-indigo-500 focus:outline-none rounded-xl pl-8 pr-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs py-2 px-4 flex items-center justify-center gap-1 flex-1 shadow-md shadow-indigo-600/10"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Applying...' : 'Apply Update'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingRule({ role: '', hourlyRate: '' })}
                    className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-350 font-semibold rounded-xl text-xs py-2 px-4"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900/10 border border-dashed border-slate-200 dark:border-dark-border p-6 rounded-2xl space-y-3">
              <HelpCircle className="w-6 h-6 text-slate-400" />
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">Rate Configuration Tip</h4>
              <p className="text-xs text-slate-400 dark:text-dark-muted leading-relaxed">
                Click <strong>"Configure"</strong> next to any employee role to update their billing numbers. Changing rates updates overall project expenditure charts dynamically.
              </p>
            </div>
          )}

          {/* Privacy Note */}
          <div className="bg-emerald-50/30 border border-emerald-100 dark:bg-emerald-950/10 dark:border-emerald-950/40 p-4 rounded-2xl flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-450 uppercase">Access Restrict System</h4>
              <p className="text-[10px] text-slate-500 dark:text-dark-muted leading-relaxed">
                Access to this panel is protected. Only employees classified under the <strong>Admin</strong> user role can see or execute cost rule modifications.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
