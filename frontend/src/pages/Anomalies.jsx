import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Anomalies() {
  const { user } = useAuth();
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAnomalies = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/anomalies');
      setAnomalies(res.data);
    } catch (err) {
      console.error('Failed to load anomalies:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnomalies();
  }, []);

  const handleResolve = async (id) => {
    try {
      await api.post(`/api/anomalies/${id}/resolve`);
      setAnomalies(prev => 
        prev.map(anom => anom._id === id ? { ...anom, resolved: true } : anom)
      );
      alert('Anomaly marked as resolved.');
    } catch (err) {
      alert('Failed to resolve anomaly: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-3">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 dark:text-dark-muted font-medium text-sm">Auditing financial logs...</p>
      </div>
    );
  }

  const isManager = user?.role === 'Admin' || user?.role === 'Manager';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold font-outfit text-slate-800 dark:text-dark-text flex items-center gap-2">
          <AlertTriangle className="w-8 h-8 text-indigo-500" />
          <span>Anomaly Detection</span>
        </h2>
        <p className="text-xs text-slate-400 dark:text-dark-muted">
          Automated alerts flagging budget leaks, meeting overload patterns, and unattributed calendar records.
        </p>
      </div>

      {anomalies.length === 0 ? (
        <div className="py-16 text-center border-2 border-dashed border-slate-100 dark:border-dark-border/40 rounded-2xl max-w-xl mx-auto space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-350">Systems Clean</h4>
          <p className="text-xs text-slate-400 dark:text-dark-muted">No anomalies detected. All sync thresholds and budget structures are operating nominally.</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl">
          {anomalies.map((anom) => {
            const isHigh = anom.severity === 'High';
            const isMedium = anom.severity === 'Medium';

            return (
              <div 
                key={anom._id} 
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                  anom.resolved 
                    ? 'bg-slate-50/50 dark:bg-slate-900/10 border-slate-200 dark:border-dark-border/50 opacity-60' 
                    : isHigh 
                    ? 'bg-rose-50/40 dark:bg-rose-950/10 border-rose-200/50 dark:border-rose-950/30'
                    : isMedium 
                    ? 'bg-amber-50/40 dark:bg-amber-950/10 border-amber-200/50 dark:border-amber-950/30'
                    : 'bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-200/50 dark:border-indigo-950/30'
                }`}
              >
                {/* Meta details */}
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-inner ${
                    anom.resolved
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      : isHigh
                      ? 'bg-rose-500/10 text-rose-500'
                      : isMedium
                      ? 'bg-amber-500/10 text-amber-500'
                      : 'bg-indigo-500/10 text-indigo-500'
                  }`}>
                    {anom.resolved ? <ShieldCheck className="w-5.5 h-5.5" /> : <AlertTriangle className="w-5.5 h-5.5" />}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-350 tracking-tight">
                        {anom.type.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide border ${
                        anom.resolved
                          ? 'bg-slate-100 border-slate-200 text-slate-450 dark:bg-slate-800 dark:border-slate-700'
                          : isHigh
                          ? 'bg-rose-50 border-rose-100 text-rose-600 dark:bg-rose-950/40 dark:border-rose-900/30'
                          : 'bg-amber-50 border-amber-100 text-amber-600 dark:bg-amber-950/40 dark:border-amber-900/30'
                      }`}>
                        {anom.resolved ? 'RESOLVED' : `${anom.severity} SEVERITY`}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                      {anom.description}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                {!anom.resolved && isManager && (
                  <button
                    onClick={() => handleResolve(anom._id)}
                    className="bg-white hover:bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-dark-border dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl px-4 py-2 flex-shrink-0 transition-colors shadow-sm"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
