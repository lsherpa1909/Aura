import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldAlert, 
  Activity, 
  Users, 
  Database, 
  AlertTriangle, 
  Clock, 
  RefreshCw, 
  Search, 
  Download, 
  Server, 
  HeartHandshake, 
  CheckCircle2,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AuditLog } from '../types';

interface AdminDashboardProps {
  isLightMode: boolean;
}

export function AdminDashboard({ isLightMode }: AdminDashboardProps) {
  const { userProfile, isAdmin } = useAuth();
  
  const [metrics, setMetrics] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/metrics');
      const data = await res.json();
      setMetrics(data);
      if (data.recentAuditLogs) {
        setAuditLogs(data.recentAuditLogs);
      }
    } catch (e) {
      console.error('Failed to fetch admin metrics:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
      const interval = setInterval(fetchAdminData, 10000);
      return () => clearInterval(interval);
    }
  }, [isAdmin]);

  const filteredLogs = auditLogs.filter((log) => {
    const matchesCategory = filterCategory === 'all' || log.category === filterCategory;
    const matchesSearch = 
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.userEmail.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const exportAuditLogsJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `aura_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 rounded-3xl border text-center space-y-4 bg-rose-500/10 border-rose-500/30">
        <Lock className="w-12 h-12 text-rose-400 mx-auto" />
        <h2 className="text-xl font-bold">Administrator Access Required</h2>
        <p className="text-xs text-neutral-400">
          This portal is restricted to authorized sanctuary moderators (lsherpa1909@gmail.com).
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-2xl font-bold tracking-tight">System & Reliability Control Center</h1>
          </div>
          <p className={`text-xs ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>
            Real-time telemetry, crisis safety triggers, audit logs, and system health.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAdminData}
            disabled={isLoading}
            className={`p-2 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              isLightMode ? 'border-stone-300 hover:bg-stone-100' : 'border-white/10 hover:bg-white/5'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={exportAuditLogsJSON}
            className="p-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-md"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Audit JSON</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className={`p-4 rounded-2xl border ${
          isLightMode ? 'bg-white border-stone-200 shadow-sm' : 'bg-[#12141e] border-white/10'
        }`}>
          <div className="flex items-center justify-between text-neutral-400 mb-1 text-xs">
            <span>Safety Helpline Invocations</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-extrabold text-rose-400">
            {metrics?.helplineClicksCount || 0}
          </div>
          <span className="text-[10px] text-neutral-400">Urgent SOS triggers</span>
        </div>

        <div className={`p-4 rounded-2xl border ${
          isLightMode ? 'bg-white border-stone-200 shadow-sm' : 'bg-[#12141e] border-white/10'
        }`}>
          <div className="flex items-center justify-between text-neutral-400 mb-1 text-xs">
            <span>AI CBT Chat Invocations</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-extrabold text-indigo-400">
            {metrics?.totalAiChatCalls || 0}
          </div>
          <span className="text-[10px] text-neutral-400">Cognitive reframes & vents</span>
        </div>

        <div className={`p-4 rounded-2xl border ${
          isLightMode ? 'bg-white border-stone-200 shadow-sm' : 'bg-[#12141e] border-white/10'
        }`}>
          <div className="flex items-center justify-between text-neutral-400 mb-1 text-xs">
            <span>System Heap Memory</span>
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">
            {metrics?.activeMemoryMb || 0} MB
          </div>
          <span className="text-[10px] text-neutral-400">Optimized low-latency</span>
        </div>

        <div className={`p-4 rounded-2xl border ${
          isLightMode ? 'bg-white border-stone-200 shadow-sm' : 'bg-[#12141e] border-white/10'
        }`}>
          <div className="flex items-center justify-between text-neutral-400 mb-1 text-xs">
            <span>Server Uptime</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400">
            {metrics?.uptimeSeconds ? `${Math.floor(metrics.uptimeSeconds / 60)}m` : '0m'}
          </div>
          <span className="text-[10px] text-neutral-400">Continuous operation</span>
        </div>
      </div>

      {/* Audit Log Viewer */}
      <div className={`p-6 rounded-3xl border shadow-xl ${
        isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e] border-white/10'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
              System Audit Trail & Telemetry
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-md bg-white/5 text-neutral-400 font-mono">
              {filteredLogs.length} events
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search action or user..."
                className={`py-1.5 pl-8 pr-3 rounded-xl text-xs border outline-none ${
                  isLightMode ? 'bg-stone-50 border-stone-200' : 'bg-white/[0.04] border-white/10'
                }`}
              />
            </div>

            {/* Category Filter */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className={`py-1.5 px-3 rounded-xl text-xs border outline-none ${
                isLightMode ? 'bg-stone-50 border-stone-200' : 'bg-neutral-900 border-white/10 text-neutral-200'
              }`}
            >
              <option value="all">All Categories</option>
              <option value="auth">Auth & Registration</option>
              <option value="safety_helpline">Safety & Helpline</option>
              <option value="mood">Mood & Somatic</option>
              <option value="ai_chat">AI Chatbot</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b text-neutral-400 font-semibold ${
                isLightMode ? 'border-stone-200' : 'border-white/10'
              }`}>
                <th className="pb-3 px-2">Timestamp</th>
                <th className="pb-3 px-2">User / Identity</th>
                <th className="pb-3 px-2">Category</th>
                <th className="pb-3 px-2">Action</th>
                <th className="pb-3 px-2">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-2 font-mono text-neutral-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="py-2.5 px-2 text-neutral-300 font-medium whitespace-nowrap">
                    {log.userEmail}
                  </td>
                  <td className="py-2.5 px-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      log.category === 'safety_helpline'
                        ? 'bg-rose-500/20 text-rose-300'
                        : log.category === 'auth'
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : log.category === 'ai_chat'
                            ? 'bg-pink-500/20 text-pink-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                    }`}>
                      {log.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 font-mono font-medium text-neutral-200">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-2 font-mono text-[11px] text-neutral-400 max-w-xs truncate">
                    {JSON.stringify(log.details)}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-neutral-400 italic">
                    No matching audit log entries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
