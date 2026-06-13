import React, { useState, useEffect } from 'react';
import { 
  CalendarRange, 
  RefreshCw, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle,
  HelpCircle,
  FolderSync,
  Search,
  Check,
  User
} from 'lucide-react';
import api from '../api';

export default function CalendarSync() {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const [loading, setLoading] = useState(false);
  const [syncLogs, setSyncLogs] = useState(null);
  
  // Manual Review Checklist State
  const [reviewMeetings, setReviewMeetings] = useState([]);
  const [projects, setProjects] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProjectMap, setSelectedProjectMap] = useState({});

  const fetchReviewItems = async () => {
    try {
      setReviewLoading(true);
      const [meetRes, projRes] = await Promise.all([
        api.get('/api/meetings?status=MANUAL_REQUIRED'),
        api.get('/api/projects')
      ]);
      setReviewMeetings(meetRes.data.meetings);
      setProjects(projRes.data);
    } catch (err) {
      console.error('Failed to load review data:', err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewItems();
  }, []);

  const handleLiveSync = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSyncLogs(null);
    try {
      const res = await api.post('/api/meetings/sync', { startDate, endDate });
      setSyncLogs(res.data);
      await fetchReviewItems(); // Refresh manual review list
    } catch (err) {
      alert('Calendar Sync Failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedMock = async () => {
    setLoading(true);
    setSyncLogs(null);
    try {
      const res = await api.post('/api/meetings/sync-mock');
      alert(res.data.message);
      await fetchReviewItems();
    } catch (err) {
      alert('Failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleManualAttribute = async (meetingId) => {
    const pId = selectedProjectMap[meetingId];
    if (!pId) {
      alert('Please select a project mapping.');
      return;
    }
    
    try {
      await api.post(`/api/meetings/${meetingId}/attribute`, { projectId: pId });
      // Remove from list or reload
      setReviewMeetings(prev => prev.filter(m => m._id !== meetingId));
      alert('Manual attribution override saved successfully!');
    } catch (err) {
      alert('Attribution override failed: ' + err.message);
    }
  };

  const filteredMeetings = reviewMeetings.filter(m => 
    m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.organizer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold font-outfit text-slate-800 dark:text-dark-text flex items-center gap-2">
          <CalendarRange className="w-8 h-8 text-indigo-500" />
          <span>Calendar Sync Engine</span>
        </h2>
        <p className="text-xs text-slate-400 dark:text-dark-muted">
          Connect calendar APIs, retrieve meeting parameters, and trigger Gemini AI project categorization.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Sync Trigger Panel (5 Columns) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 rounded-2xl shadow-sm">
            <h3 className="text-base font-bold font-outfit text-slate-800 dark:text-dark-text mb-4">Sync Parameters</h3>
            
            <form onSubmit={handleLiveSync} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Sync Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-dark-border rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Sync End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-dark-border rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl py-3 text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/10"
              >
                {loading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <FolderSync className="w-4 h-4" />
                    <span>Synchronize Calendar</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-dark-border/40 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Or load pre-configured demo</span>
              <button
                onClick={handleSeedMock}
                disabled={loading}
                className="text-xs font-bold text-indigo-500 hover:text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 px-4 py-2 rounded-xl transition-all"
              >
                Seed Sandbox Datasets
              </button>
            </div>
          </div>

          {/* Sync output feed */}
          {syncLogs && (
            <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl border border-slate-800 space-y-4 animate-slideDown max-h-[350px] overflow-y-auto">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <Sparkles className="w-4 h-4 animate-bounce" />
                <span>AI Sync Output Feed</span>
              </div>
              <p className="text-xs text-slate-350">{syncLogs.message}</p>
              
              <div className="space-y-2.5 divide-y divide-slate-800">
                {syncLogs.meetings.map(m => (
                  <div key={m._id} className="pt-2.5 text-xs space-y-1">
                    <p className="font-semibold text-white">{m.title}</p>
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>Attributed to: <strong className="text-indigo-300">{m.projectId ? 'Matched' : 'Unattributed'}</strong></span>
                      <span>Confidence: <strong className={m.attribution.confidence >= 0.6 ? 'text-emerald-400' : 'text-rose-400'}>{Math.round(m.attribution.confidence * 100)}%</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Manual Review Checklist (7 Columns) */}
        <div className="lg:col-span-7 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border p-6 rounded-2xl shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold font-outfit text-slate-800 dark:text-dark-text flex items-center gap-1.5">
                <span>Manual Review Checklist</span>
                <span className="bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-450 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {reviewMeetings.length} Pending
                </span>
              </h3>
              <p className="text-xs text-slate-400 dark:text-dark-muted">Meetings with low AI confidence mapping requiring verification</p>
            </div>
            
            {/* Search */}
            <div className="relative flex-shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search review list..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-dark-border rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-indigo-500 w-full sm:w-48"
              />
            </div>
          </div>

          {reviewLoading ? (
            <div className="py-12 flex justify-center">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredMeetings.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-100 dark:border-dark-border/40 rounded-xl space-y-2">
              <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 flex items-center justify-center mx-auto shadow-sm">
                <Check className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-350">All Clear!</h4>
              <p className="text-xs text-slate-400 dark:text-dark-muted max-w-[280px] mx-auto">Every calendar meeting has been confidently attributed to corporate projects.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {filteredMeetings.map((meet) => (
                <div 
                  key={meet._id} 
                  className="p-4 rounded-xl border border-slate-150 dark:border-dark-border/60 bg-slate-50/30 dark:bg-slate-900/10 space-y-3"
                >
                  {/* Meeting Meta */}
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-dark-text truncate">{meet.title}</h4>
                      <p className="text-xs text-slate-400 dark:text-dark-muted line-clamp-1">{meet.description || 'No description provided.'}</p>
                      
                      <div className="flex flex-wrap gap-2 text-[10px] text-slate-500 dark:text-dark-muted pt-1">
                        <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Organized: {meet.organizer}</span>
                        <span>•</span>
                        <span>Attendees: {meet.attendees.length}</span>
                        <span>•</span>
                        <span>Duration: {meet.durationMinutes}m</span>
                      </div>
                    </div>
                    
                    <span className="flex-shrink-0 bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-450 border border-amber-100/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> AI Conf: {Math.round(meet.attribution.confidence * 100)}%
                    </span>
                  </div>

                  {/* Manual mapping actions */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100 dark:border-dark-border/20">
                    <select
                      value={selectedProjectMap[meet._id] || ''}
                      onChange={(e) => setSelectedProjectMap(prev => ({ ...prev, [meet._id]: e.target.value }))}
                      className="bg-white border border-slate-200 dark:bg-slate-900 dark:border-dark-border text-xs focus:outline-none focus:border-indigo-500 rounded-xl px-3 py-2 flex-1"
                    >
                      <option value="">-- Associate to Project --</option>
                      {projects.map(p => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                      ))}
                      <option value="UNATTRIBUTED">Mark as General Overhead (No Project)</option>
                    </select>

                    <button
                      onClick={() => handleManualAttribute(meet._id)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 flex items-center justify-center gap-1"
                    >
                      <Check className="w-4 h-4" />
                      <span>Confirm Override</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
