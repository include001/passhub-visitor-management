import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  Ticket,
  Clock,
  Building,
  TrendingUp,
  ShieldAlert,
  ArrowUpRight,
  FileText,
  UserPlus,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', '#64748b'];

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/analytics');
      setAnalytics(res.data.data);
    } catch (err) {
      console.error('Failed to load admin analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading && !analytics) {
    return (
      <div className="p-8 text-center text-slate-500">
        <RefreshCw className="w-8 h-8 mx-auto animate-spin text-emerald-600 mb-2" />
        <p className="text-xs">Loading analytics dashboard...</p>
      </div>
    );
  }

  const kpi = analytics?.kpi || {};
  const visitorTrend = analytics?.visitorTrend || [];
  const departmentDistribution = analytics?.departmentDistribution || [];
  const purposeDistribution = analytics?.purposeDistribution || [];

  return (
    <div className="p-6 space-y-6">
      
      {/* Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl">
            Analytics & System Overview
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time facility visitor metrics, gate logs, and security performance
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAnalytics}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Link
            to="/admin/reports"
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md shadow-emerald-600/20 transition"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Reports</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Checkins */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Today's Check-Ins
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{kpi.todayCheckIns || 0}</span>
            <span className="text-[11px] font-semibold text-emerald-600 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> Active
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Visitors checked in today</p>
        </div>

        {/* Currently On Premises */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Live On-Premises
            </span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{kpi.currentlyOnPremises || 0}</span>
            <span className="text-[11px] font-semibold text-blue-600 flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1 animate-pulse"></span> Inside
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Visitors currently inside facility</p>
        </div>

        {/* Overstay Alerts */}
        <div className={`p-4 bg-white rounded-2xl border shadow-sm hover:shadow-md transition ${
          kpi.overstayCount > 0 ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200/80'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Overstay Alerts
            </span>
            <div className={`p-2 rounded-xl ${kpi.overstayCount > 0 ? 'bg-rose-100 text-rose-600 animate-bounce' : 'bg-slate-100 text-slate-400'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black ${kpi.overstayCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {kpi.overstayCount || 0}
            </span>
            {kpi.overstayCount > 0 && (
              <span className="text-[11px] font-bold text-rose-600">Action Required</span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Visitors past scheduled checkout</p>
        </div>

        {/* Active Passes */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Active Passes
            </span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Ticket className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{kpi.activePasses || 0}</span>
            <span className="text-[11px] font-semibold text-purple-600">Valid</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Passes active & ready for scanning</p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 7-Day Trend Chart (2 columns) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Visitor Flow Trend (Last 7 Days)
              </h3>
              <p className="text-[11px] text-slate-400">Total daily check-in volume</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={visitorTrend}>
                <defs>
                  <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  itemStyle={{ color: '#34d399' }}
                />
                <Area type="monotone" dataKey="visitors" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorVisitors)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Distribution (1 column) */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
          <div className="mb-4">
            <h3 className="text-sm font-extrabold text-slate-900">
              Visits by Department
            </h3>
            <p className="text-[11px] text-slate-400">Most visited corporate divisions</p>
          </div>

          <div className="h-64 w-full">
            {departmentDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '11px' }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No department data available
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Purpose Distribution & Quick Links Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Purpose breakdown */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-900 mb-1">
            Visit Purpose Breakdown
          </h3>
          <p className="text-[11px] text-slate-400 mb-4">Categories of visitor admissions</p>

          <div className="space-y-3">
            {purposeDistribution.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  ></span>
                  <span className="font-semibold text-slate-700">{item.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-lg">
                  {item.value} visits
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Security & System Shortcuts */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 mb-1">
              Admin Shortcuts & Controls
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">Fast actions for facility management</p>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/admin/users"
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs flex flex-col items-start transition"
              >
                <UserPlus className="w-4 h-4 text-emerald-600 mb-1.5" />
                <span className="font-bold text-slate-800">Staff Management</span>
                <span className="text-[10px] text-slate-400">Add & modify host employees</span>
              </Link>

              <Link
                to="/admin/audit-logs"
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs flex flex-col items-start transition"
              >
                <ShieldAlert className="w-4 h-4 text-purple-600 mb-1.5" />
                <span className="font-bold text-slate-800">Audit Logs</span>
                <span className="text-[10px] text-slate-400">Review security access history</span>
              </Link>

              <Link
                to="/security/scan"
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs flex flex-col items-start transition"
              >
                <Ticket className="w-4 h-4 text-blue-600 mb-1.5" />
                <span className="font-bold text-slate-800">QR Gate Terminal</span>
                <span className="text-[10px] text-slate-400">Scan & verify incoming visitors</span>
              </Link>

              <Link
                to="/security/on-premises"
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs flex flex-col items-start transition"
              >
                <Users className="w-4 h-4 text-amber-600 mb-1.5" />
                <span className="font-bold text-slate-800">Live Roster</span>
                <span className="text-[10px] text-slate-400">View visitors currently on site</span>
              </Link>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>PassHub Security System Active</span>
            <span className="font-mono text-emerald-600 font-bold">● System OK</span>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;
