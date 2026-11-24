import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Users,
  CheckSquare,
  UserPlus,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  Building,
} from 'lucide-react';

const HostDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHostData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments');
      setAppointments(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHostData();
  }, []);

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const approvedCount = appointments.filter((a) => a.status === 'approved').length;

  return (
    <div className="p-6 space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl">
            Welcome back, {user?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Host Employee Portal • Department: <span className="font-semibold text-slate-700">{user?.department}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/host/invite"
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition hover:scale-[1.02]"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Visitor</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/host/approvals"
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between group"
        >
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Pending Approvals
            </span>
            <span className={`text-2xl font-black mt-0.5 block ${pendingCount > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
              {pendingCount}
            </span>
            <span className="text-[11px] text-slate-400">Visitors awaiting your clearance</span>
          </div>
          <div className={`p-2.5 rounded-xl ${pendingCount > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'}`}>
            <CheckSquare className="w-5 h-5" />
          </div>
        </Link>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Approved / Upcoming
            </span>
            <span className="text-2xl font-black text-slate-900 mt-0.5 block">
              {approvedCount}
            </span>
            <span className="text-[11px] text-slate-400">Active passes ready for entry</span>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Total Visitors Hosted
            </span>
            <span className="text-2xl font-black text-slate-900 mt-0.5 block">
              {appointments.length}
            </span>
            <span className="text-[11px] text-slate-400">All-time visit history</span>
          </div>
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Your Scheduled Visits</h3>
            <p className="text-[11px] text-slate-400">Visitors registered with you as host</p>
          </div>
          <button
            onClick={fetchHostData}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Visitor</th>
                <th className="px-5 py-3.5">Purpose</th>
                <th className="px-5 py-3.5">Scheduled Date</th>
                <th className="px-5 py-3.5">Time Window</th>
                <th className="px-5 py-3.5">Pass ID</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    <span>Loading your visits...</span>
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    No visitor records found
                  </td>
                </tr>
              ) : (
                appointments.map((a) => (
                  <tr key={a._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{a.visitor?.name}</div>
                      <div className="text-[11px] text-slate-400">{a.visitor?.company}</div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">{a.purpose}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">
                      {new Date(a.visitDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">
                      {new Date(a.expectedCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                      {new Date(a.expectedCheckOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-800">
                      {a.pass ? (
                        <Link to={`/pass/${a.pass._id}`} className="text-emerald-600 font-bold hover:underline">
                          {a.pass.passNumber}
                        </Link>
                      ) : (
                        <span className="text-slate-400 italic">Pending approval</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {a.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Approved</span>
                        </span>
                      ) : a.status === 'pending' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>Needs Approval</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                          <span>{a.status}</span>
                        </span>
                      )}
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

export default HostDashboard;
