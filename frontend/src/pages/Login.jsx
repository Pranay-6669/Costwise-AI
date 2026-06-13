import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Scale, Shield, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

export default function Login() {
  const { loginMock } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState('sarah.director@costwise.ai');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginMock(selectedEmail);
      navigate('/');
    } catch (err) {
      alert('Login error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePersonaClick = async (email) => {
    setLoading(true);
    try {
      await loginMock(email);
      navigate('/');
    } catch (err) {
      alert('Login error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-900 font-sans">
      {/* Left side: Premium Branding & Value Pitch */}
      <div className="lg:col-span-7 flex flex-col justify-between p-12 text-white bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 border-r border-indigo-950 relative overflow-hidden">
        {/* Subtle grid background */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        
        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-outfit font-bold text-xl tracking-wide">
              CostWise <span className="text-indigo-400">AI</span>
            </h2>
            <span className="text-[10px] uppercase font-bold text-indigo-300 tracking-widest block -mt-1">
              HR Cost Intelligence
            </span>
          </div>
        </div>

        {/* High pitch copy */}
        <div className="max-w-xl my-auto py-12 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 mb-6 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen Enterprise Cost Intelligence
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold font-outfit leading-tight mb-6">
            Turn your calendar meetings into <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-300">cost intelligence.</span>
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed mb-8">
            CostWise AI securely maps Google Calendar meetings to company projects, automatically calculating payroll expenditures without manual timesheets.
          </p>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
              <p className="text-slate-300 text-sm">
                <strong className="text-white">AI-Powered Project Attribution</strong> - Gemini categorizes details and title contexts.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
              <p className="text-slate-300 text-sm">
                <strong className="text-white">Automatic Payroll Calculation</strong> - Converts role rules and attendee lists into financial expenditures.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
              <p className="text-slate-300 text-sm">
                <strong className="text-white">Robust Privacy Protection</strong> - Encrypts and aggregates budgets, restricting individual payroll lookups to Admins only.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-slate-500 relative z-10 flex justify-between items-center">
          <p>© 2026 CostWise AI. Prepared for Hackathon Demonstration.</p>
          <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> SOC2 Compliant Demo</span>
        </div>
      </div>

      {/* Right side: Login & Persona Selector */}
      <div className="lg:col-span-5 flex flex-col justify-center items-center p-8 bg-slate-950">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl relative">
          <div className="mb-8 text-center">
            <h3 className="text-xl font-bold font-outfit text-white mb-2">Welcome back</h3>
            <p className="text-sm text-slate-400">Select a demo persona or log in below</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Demo User Account
              </label>
              <select
                value={selectedEmail}
                onChange={(e) => setSelectedEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 hover:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
              >
                <option value="sarah.director@costwise.ai">Sarah Jenkins (Admin / Product Director)</option>
                <option value="john.lead@costwise.ai">John Doe (Manager / Engineering Lead)</option>
                <option value="alex.dev@costwise.ai">Alex Rivera (Employee / Software Engineer)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl py-3 text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Authenticate Session</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Sandbox Selector */}
          <div className="mt-8 pt-8 border-t border-slate-800">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block text-center mb-4">
              One-click sandbox login
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handlePersonaClick('sarah.director@costwise.ai')}
                disabled={loading}
                className="bg-slate-950 hover:bg-indigo-950/20 border border-slate-850 hover:border-indigo-500/50 text-slate-200 hover:text-indigo-400 font-medium py-2 px-1 text-xs rounded-xl transition-all"
              >
                Admin
              </button>
              <button
                onClick={() => handlePersonaClick('john.lead@costwise.ai')}
                disabled={loading}
                className="bg-slate-950 hover:bg-indigo-950/20 border border-slate-850 hover:border-indigo-500/50 text-slate-200 hover:text-indigo-400 font-medium py-2 px-1 text-xs rounded-xl transition-all"
              >
                Manager
              </button>
              <button
                onClick={() => handlePersonaClick('alex.dev@costwise.ai')}
                disabled={loading}
                className="bg-slate-950 hover:bg-indigo-950/20 border border-slate-850 hover:border-indigo-500/50 text-slate-200 hover:text-indigo-400 font-medium py-2 px-1 text-xs rounded-xl transition-all"
              >
                Employee
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
