import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign,
  Clock,
  Layers,
  Calendar,
  TrendingUp,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Search,
  CheckCircle2,
  Lock,
  Download
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import api from '../api';
import { useAuth } from '../context/AuthContext';

// Colors for chart slices
const COLORS = ['#6366f1', '#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [summaryRes, chartsRes, meetingsRes] = await Promise.all([
        api.get('/api/dashboard/summary'),
        api.get('/api/dashboard/charts'),
        api.get('/api/meetings?limit=5')
      ]);
      setSummary(summaryRes.data);
      setCharts(chartsRes.data);
      setMeetings(meetingsRes.data.meetings);
    } catch (err) {
      console.error('Failed to load dashboard:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]); // Refetch if role changes!

  const handleSyncMock = async () => {
    setSyncing(true);
    try {
      const res = await api.post('/api/meetings/sync-mock');
      alert(res.data.message);
      await fetchData();
    } catch (err) {
      alert('Sync failed: ' + err.message);
    } finally {
      setSyncing(false);
    }
  };

    const handleExportCSV = () => {
      if (meetings.length === 0) {
        alert('No meetings available to export.');
        return;
      }

      const headers = ['Title', 'Description', 'Organizer', 'Attendees Count', 'Start Time', 'Duration (Mins)', 'Project Mapping', 'AI Confidence', 'Calculated Cost (INR)'];
      const rows = meetings.map(m => [
        `"${m.title.replace(/"/g, '""')}"`,
        `"${(m.description || '').replace(/"/g, '""')}"`,
        m.organizer,
        m.attendees.length,
        new Date(m.startTime).toLocaleString(),
        m.durationMinutes,
        m.projectId ? m.projectId.name : 'Unattributed',
        `${Math.round(m.attribution.confidence * 100)}%`,
        m.calculatedCost !== null ? m.calculatedCost : 'Restricted'
      ]);

      const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `CostWise_Meetings_Report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    if (loading) {
      return (
        <div className="min-h-[70vh] flex flex-col justify-center items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-dark-muted font-medium text-sm">Aggregating payroll metrics...</p>
        </div>
      );
    }

    // Format currency helper
    const formatCurrency = (val) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      }).format(val);
    };

    const isEmp = user?.role === 'Employee';

    return (
      <div className="space-y-8 animate-fadeIn">
        {/* Welcome Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900 to-slate-900 p-8 rounded-2xl text-white shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
          <div className="space-y-1 relative z-10">
            <span className="text-indigo-400 text-xs font-extrabold uppercase tracking-widest block">Enterprise Intelligence</span>
            <h2 className="text-2xl md:text-3xl font-extrabold font-outfit">
              Welcome back, {user?.name.split(' ')[0]}!
            </h2>
            <p className="text-slate-300 text-sm max-w-xl">
              {isEmp
                ? 'Visualize your meetings sync metrics, attributed schedules, and productivity hours.'
                : 'Review budget utilization metrics, departments overhead, and cost anomalies instantly.'}
            </p>
          </div>

          <div className="flex gap-3 relative z-10 flex-shrink-0">
            <button
              onClick={handleSyncMock}
              disabled={syncing}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>Sync Demo Calendar</span>
            </button>
            <button
              onClick={() => navigate('/sync')}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/10 px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all"
            >
              <span>Live Sync</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Metric 1 */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 transition-all shadow-sm hover:shadow-md flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 dark:text-dark-muted uppercase tracking-wider block">
                {isEmp ? 'Attributed Projects' : 'Total HR Expenditure'}
              </span>
              <h3 className="text-2xl font-black font-outfit text-slate-800 dark:text-dark-text">
                {isEmp ? summary?.activeProjects : formatCurrency(summary?.totalSpent || 0)}
              </h3>
              {!isEmp && (
                <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Budget Utilized: {Math.round((summary?.totalSpent / (summary?.totalBudget || 1)) * 100)}%
                </span>
              )}
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center shadow-inner">
              {isEmp ? <Layers className="w-6 h-6" /> : <DollarSign className="w-6 h-6" />}
            </div>
          </div>

          {/* Metric 2 */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 transition-all shadow-sm hover:shadow-md flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 dark:text-dark-muted uppercase tracking-wider block">
                {isEmp ? 'Productive Meeting Hours' : 'Corporate Budget Pool'}
              </span>
              <h3 className="text-2xl font-black font-outfit text-slate-800 dark:text-dark-text">
                {isEmp ? `${summary?.totalHoursSpent} hrs` : formatCurrency(summary?.totalBudget || 0)}
              </h3>
              <span className="text-[10px] text-slate-400 dark:text-dark-muted font-semibold">
                {isEmp ? 'Time mapped to projects' : 'Combined active budgets'}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center shadow-inner">
              {isEmp ? <Clock className="w-6 h-6" /> : <Layers className="w-6 h-6" />}
            </div>
          </div>

          {/* Metric 3 */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 transition-all shadow-sm hover:shadow-md flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 dark:text-dark-muted uppercase tracking-wider block">
                {isEmp ? 'Meetings Synchronized' : 'Total Meeting Hours'}
              </span>
              <h3 className="text-2xl font-black font-outfit text-slate-800 dark:text-dark-text">
                {summary?.totalMeetings}
              </h3>
              <span className="text-[10px] text-slate-400 dark:text-dark-muted font-semibold">
                {isEmp ? 'Across calendar filters' : 'Synced time aggregation'}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 flex items-center justify-center shadow-inner">
              <Calendar className="w-6 h-6" />
            </div>
          </div>

          {/* Metric 4 */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 transition-all shadow-sm hover:shadow-md flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 dark:text-dark-muted uppercase tracking-wider block">
                {isEmp ? 'Pending Attribution' : 'Unattributed Meetings'}
              </span>
              <h3 className="text-2xl font-black font-outfit text-slate-800 dark:text-dark-text">
                {isEmp ? 0 : summary?.unattributedMeetings}
              </h3>
              {!isEmp && summary?.unattributedMeetings > 0 ? (
                <span className="text-[10px] text-amber-500 font-bold flex items-center gap-1 animate-pulse-slow">
                  <AlertTriangle className="w-3.5 h-3.5" /> Action required
                </span>
              ) : (
                <span className="text-[10px] text-slate-400 dark:text-dark-muted font-semibold">
                  Perfect attribution!
                </span>
              )}
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center shadow-inner">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Chart Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Trend Area Chart (8 Columns) */}
          <div className="lg:col-span-8 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 shadow-sm">
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h4 className="font-outfit font-bold text-slate-800 dark:text-dark-text">
                  {isEmp ? 'Productivity Meeting Trends (Hours)' : 'Historical Expenditure Trends'}
                </h4>
                <p className="text-xs text-slate-400 dark:text-dark-muted">Daily meeting metrics aggregated over two weeks</p>
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts?.trends || []}>
                  <defs>
                    <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Area
                    type="monotone"
                    dataKey={isEmp ? "hours" : "cost"}
                    name={isEmp ? "Meeting Hours" : "Expenditure (INR)"}
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorCost)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Project Cost Breakdown Pie (4 Columns) */}
          <div className="lg:col-span-4 bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h4 className="font-outfit font-bold text-slate-800 dark:text-dark-text">Project Resource Allocations</h4>
              <p className="text-xs text-slate-400 dark:text-dark-muted mb-4">Attributed resource weights by project</p>
            </div>
            <div className="h-[200px] w-full relative flex items-center justify-center">
              {charts?.projectCosts?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.projectCosts}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="spent"
                    >
                      {charts.projectCosts.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs text-slate-400 dark:text-dark-muted">No calendar records synced.</p>
              )}
              <div className="absolute text-center flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 dark:text-dark-muted uppercase tracking-widest">Share</span>
                <span className="text-xl font-extrabold font-outfit text-indigo-500">AI Engine</span>
              </div>
            </div>
            {/* Pie Legends */}
            <div className="space-y-1.5 mt-4">
              {charts?.projectCosts?.slice(0, 3).map((proj, idx) => (
                <div key={proj.name} className="flex justify-between items-center text-xs">
                  <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 truncate max-w-[200px]">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    {proj.name}
                  </span>
                  <span className="font-bold text-slate-800 dark:text-dark-text">
                    {isEmp ? `${Math.round(proj.spent / 1000)}k units` : formatCurrency(proj.spent)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Role and Department Cost Breakdowns (Admin Only) */}
        {!isEmp && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Department breakdown */}
            <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 shadow-sm">
              <h4 className="font-outfit font-bold text-slate-800 dark:text-dark-text mb-2">Cost by Department</h4>
              <p className="text-xs text-slate-400 dark:text-dark-muted mb-6">Aggregate cost overhead by business units</p>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts?.departmentCosts || []}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px' }} />
                    <Bar dataKey="value" name="Department Cost" fill="#10b981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Role breakdown */}
            <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl p-6 shadow-sm">
              <h4 className="font-outfit font-bold text-slate-800 dark:text-dark-text mb-2">Cost by Employee Role</h4>
              <p className="text-xs text-slate-400 dark:text-dark-muted mb-6">Payroll impact weights classified by job title</p>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts?.roleCosts || []} layout="vertical">
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={120} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px' }} />
                    <Bar dataKey="value" name="Role Cost" fill="#3b82f6" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Role privacy restriction shield visual for Employees */}
        {isEmp && (
          <div className="border border-dashed border-slate-200 dark:border-dark-border bg-slate-100/30 dark:bg-slate-900/10 p-6 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200/50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-slate-700 dark:text-slate-350">Enterprise Payroll Logs Restricted</h5>
                <p className="text-xs text-slate-400 dark:text-dark-muted">Company cost structures and individual salary hourly rules are visible to administrators only.</p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-200/50 dark:bg-slate-800 px-3 py-1 rounded-md">Privacy Guard Active</span>
          </div>
        )}

        {/* Recent Synced Meetings Table */}
        <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-dark-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h4 className="font-outfit font-bold text-slate-800 dark:text-dark-text">Recent Synced Meetings</h4>
              <p className="text-xs text-slate-400 dark:text-dark-muted">Latest calendar entries evaluated by AI cost engine</p>
            </div>
            <div className="flex items-center gap-3 self-start">
              <button
                onClick={handleExportCSV}
                className="text-xs font-bold text-slate-600 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/60 dark:bg-slate-800 dark:hover:bg-slate-750 px-3 py-1.5 rounded-xl transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={() => navigate('/sync')}
                className="text-xs font-bold text-indigo-500 hover:text-indigo-600 flex items-center gap-1 border border-indigo-100 dark:border-indigo-900/40 px-3 py-1.5 rounded-xl transition-all"
              >
                <span>Manage Syncs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/30 text-xs font-bold text-slate-400 dark:text-dark-muted uppercase border-b border-slate-200 dark:border-dark-border">
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Organized By</th>
                  <th className="px-6 py-4">Project Match</th>
                  <th className="px-6 py-4">AI Confidence</th>
                  <th className="px-6 py-4 text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-border text-sm">
                {meetings.map((meet) => (
                  <tr key={meet._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800 dark:text-dark-text">{meet.title}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[250px]">{meet.description || 'No description provided'}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs font-mono">{meet.organizer}</td>
                    <td className="px-6 py-4">
                      {meet.projectId ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-450 border border-emerald-100/50 dark:border-emerald-900/30">
                          {meet.projectId.name}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-450 border border-rose-100/50 dark:border-rose-900/30">
                          Unattributed
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${meet.attribution.confidence >= 0.6 ? 'bg-indigo-500' : 'bg-rose-500'}`}
                            style={{ width: `${meet.attribution.confidence * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {Math.round(meet.attribution.confidence * 100)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-slate-700 dark:text-slate-300">
                      {meet.calculatedCost === null ? (
                        <span className="inline-flex items-center text-[10px] text-slate-400 gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md"><Lock className="w-3 h-3" /> Hidden</span>
                      ) : (
                        formatCurrency(meet.calculatedCost)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

