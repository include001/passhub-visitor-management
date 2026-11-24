import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Shield,
  QrCode,
  UserPlus,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  RefreshCw,
  LogOut,
} from 'lucide-react';

const SecurityDashboard = () => {
  const [liveVisitors, setLiveVisitors] = useState([]);
  const [overstays, setOverstays] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSecurityData = async () => {
    setLoading(true);
    try {
      const [liveRes, overstayRes] = await Promise.all([
        api.get('/checklogs/on-premises'),
        api.get('/checklogs/overstay-alerts'),
      ]);
      setLiveVisitors(liveRes.data.data);
      setOverstays(overstayRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const handleQuickCheckOut = async (logId) => {
    try {
      await api.post('/checklogs/checkout', { logId });
      fetchSecurityData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to check out visitor');
    }
  };

  return (
    <div className="p-6 space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            <span>Security Gate Terminal</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Gate 1 Control & Verification Console • Nexus Global Tech HQ
          </p>
        </div>

        <button
          onClick={fetchSecurityData}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Terminal</span>
        </button>
      </div>

      {/* Main Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* QR Scanner Card */}
        <Link
          to="/security/scan"
          className="p-5 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <QrCode className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-base font-extrabold">Open QR Gate Scanner</h3>
            <p className="text-xs text-blue-100 mt-1">
              Verify incoming digital passes using webcam scanner or manual pass code
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-bold text-white">
            <span>Launch Scanner</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>

        {/* Walk-in Pass Card */}
        <Link
          to="/security/walk-in"
          className="p-5 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl shadow-lg shadow-emerald-500/20 hover:scale-[1.02] transition flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-base font-extrabold">Issue Walk-In Pass</h3>
            <p className="text-xs text-emerald-100 mt-1">
              Register unscheduled visitors at the frontdesk, capture photo, and print badge
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-bold text-white">
            <span>Issue Pass</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>

        {/* On-Premises Card */}
        <Link
          to="/security/on-premises"
          className="p-5 bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-3xl shadow-lg shadow-slate-900/20 hover:scale-[1.02] transition flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Live On-Premises</h3>
              <span className="text-xl font-black text-emerald-400 font-mono">
                {liveVisitors.length}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Active visitors inside facility with overstay tracking
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs font-bold text-white">
            <span>View Roster</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>

      </div>

      {/* Overstay Alert Banner (if any) */}
      {overstays.length > 0 && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-3xl shadow-sm flex items-start gap-3">
          <div className="p-2 bg-rose-100 rounded-xl text-rose-600 shrink-0">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-rose-900 uppercase tracking-wider">
                Security Overstay Alerts ({overstays.length} Visitors Overdue)
              </h4>
              <Link
                to="/security/on-premises"
                className="text-[11px] font-bold text-rose-700 hover:underline"
              >
                Review All →
              </Link>
            </div>
            <p className="text-xs text-rose-700 mt-0.5">
              The following visitors have exceeded their scheduled visit window:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {overstays.map((o) => (
                <div
                  key={o.logId}
                  className="px-3 py-1 bg-white border border-rose-200 rounded-xl text-xs flex items-center gap-2 shadow-xs"
                >
                  <span className="font-bold text-slate-900">{o.visitor?.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({o.passNumber})</span>
                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                    +{o.overdueMinutes}m overdue
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Currently Inside Premises Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Visitors Currently Checked In ({liveVisitors.length})
            </h3>
            <p className="text-[11px] text-slate-400">Live roster of on-site visitors</p>
          </div>
          <Link
            to="/security/on-premises"
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
          >
            Manage Roster →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Visitor</th>
                <th className="px-5 py-3.5">Pass ID</th>
                <th className="px-5 py-3.5">Host Employee</th>
                <th className="px-5 py-3.5">Entry Gate</th>
                <th className="px-5 py-3.5">Check-In Time</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    <span>Loading roster...</span>
                  </td>
                </tr>
              ) : liveVisitors.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    No visitors currently on premises
                  </td>
                </tr>
              ) : (
                liveVisitors.slice(0, 5).map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{log.visitor?.name}</div>
                      <div className="text-[11px] text-slate-400">{log.visitor?.company}</div>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-800">
                      {log.pass?.passNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-800">{log.host?.name}</div>
                      <div className="text-[11px] text-slate-400">{log.host?.department}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{log.gate}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">
                      {new Date(log.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-mono">{log.currentDurationMins}m</span>
                        {log.isOverstay && (
                          <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                            Overdue
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleQuickCheckOut(log._id)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-lg transition"
                      >
                        Check-Out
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

export default SecurityDashboard;
