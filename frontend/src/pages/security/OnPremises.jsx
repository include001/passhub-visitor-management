import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  Users,
  Search,
  Clock,
  AlertTriangle,
  LogOut,
  RefreshCw,
  Printer,
  ShieldCheck,
  Building,
} from 'lucide-react';

const OnPremises = () => {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [checkingOutId, setCheckingOutId] = useState(null);

  const fetchOnPremises = async () => {
    setLoading(true);
    try {
      const res = await api.get('/checklogs/on-premises');
      setVisitors(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOnPremises();
    // Auto refresh every 30 seconds
    const interval = setInterval(fetchOnPremises, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCheckOut = async (logId) => {
    setCheckingOutId(logId);
    try {
      await api.post('/checklogs/checkout', { logId });
      fetchOnPremises();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to check out');
    } finally {
      setCheckingOutId(null);
    }
  };

  const filteredVisitors = visitors.filter((v) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      v.visitor?.name?.toLowerCase().includes(term) ||
      v.visitor?.company?.toLowerCase().includes(term) ||
      v.host?.name?.toLowerCase().includes(term) ||
      v.pass?.passNumber?.toLowerCase().includes(term)
    );
  });

  const overstayCount = visitors.filter((v) => v.isOverstay).length;

  return (
    <div className="p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            <span>Currently On-Premises Roster</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live headcount of verified visitors currently inside corporate premises
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Evacuation List</span>
          </button>

          <button
            onClick={fetchOnPremises}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Highlights Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Active Visitors Inside
            </span>
            <span className="text-2xl font-black text-slate-900 mt-0.5 block">
              {visitors.length}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className={`p-4 bg-white rounded-2xl border shadow-sm flex items-center justify-between ${
          overstayCount > 0 ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
        }`}>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Overstaying Visitors
            </span>
            <span className={`text-2xl font-black mt-0.5 block ${overstayCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {overstayCount}
            </span>
          </div>
          <div className={`p-2.5 rounded-xl ${overstayCount > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-400'}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Facility Headcount Status
            </span>
            <span className="text-sm font-bold text-emerald-700 mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Secure & Monitored
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search on-site visitor, company, host..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Visitor</th>
                <th className="px-5 py-3.5">Pass ID</th>
                <th className="px-5 py-3.5">Host Employee</th>
                <th className="px-5 py-3.5">Gate Checked In</th>
                <th className="px-5 py-3.5">Entry Time</th>
                <th className="px-5 py-3.5">Elapsed Time</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Gate Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    <span>Updating roster...</span>
                  </td>
                </tr>
              ) : filteredVisitors.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-slate-400">
                    No visitors currently inside
                  </td>
                </tr>
              ) : (
                filteredVisitors.map((v) => (
                  <tr
                    key={v._id}
                    className={`transition hover:bg-slate-50/70 ${
                      v.isOverstay ? 'bg-rose-50/30' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {v.visitor?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{v.visitor?.name}</div>
                          <div className="text-[11px] text-slate-400">{v.visitor?.company}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-800">
                      {v.pass?.passNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-800">{v.host?.name}</div>
                      <div className="text-[11px] text-slate-400">{v.host?.department}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{v.gate}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-800">
                      {new Date(v.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-5 py-3.5 font-mono">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{v.currentDurationMins}m</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {v.isOverstay ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full border border-rose-300 animate-pulse">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Overdue (+{v.overdueMinutes}m)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          <span>Inside (Valid)</span>
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleCheckOut(v._id)}
                        disabled={checkingOutId === v._id}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-lg transition"
                      >
                        {checkingOutId === v._id ? 'Processing...' : 'Check Out'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default OnPremises;
