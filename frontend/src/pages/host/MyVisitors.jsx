import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  Users,
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  RefreshCw,
  Building,
} from 'lucide-react';

const MyVisitors = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchAppointments = async () => {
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
    fetchAppointments();
  }, []);

  const filtered = appointments.filter((a) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      a.visitor?.name?.toLowerCase().includes(term) ||
      a.visitor?.company?.toLowerCase().includes(term) ||
      a.purpose?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-6 space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            <span>My Visitor History</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Log of all guests invited by or scheduled to meet with you
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm max-w-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search visitor or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Visitor</th>
                <th className="px-5 py-3.5">Purpose</th>
                <th className="px-5 py-3.5">Visit Date</th>
                <th className="px-5 py-3.5">Scheduled Window</th>
                <th className="px-5 py-3.5">Pass ID</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    <span>Loading visitors...</span>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    No visitor records found
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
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
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-800">
                      {a.pass?.passNumber || '-'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize bg-slate-100 text-slate-700">
                        {a.status}
                      </span>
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

export default MyVisitors;
