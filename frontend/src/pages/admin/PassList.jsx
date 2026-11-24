import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { API_BASE_URL } from '../../services/api';
import {
  Ticket,
  Search,
  Filter,
  Download,
  Ban,
  CheckCircle,
  Clock,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

const PassList = () => {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchPasses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/passes', {
        params: { search, status: statusFilter },
      });
      setPasses(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasses();
  }, [search, statusFilter]);

  const handleRevoke = async (id, passNumber) => {
    if (!window.confirm(`Are you sure you want to REVOKE pass ${passNumber}? This will immediately bar the visitor from gate entry.`)) {
      return;
    }

    try {
      await api.put(`/passes/${id}/revoke`, { reason: 'Revoked by Security Admin' });
      fetchPasses();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to revoke pass');
    }
  };

  return (
    <div className="p-6 space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
            <Ticket className="w-6 h-6 text-purple-600" />
            <span>Digital Passes Directory</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Overview of all active, used, expired, and revoked visitor credentials
          </p>
        </div>

        <button
          onClick={fetchPasses}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by pass number (VP-...)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none uppercase font-mono"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'active', 'used', 'expired', 'revoked'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition ${
                statusFilter === s
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Passes Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Pass Number</th>
                <th className="px-5 py-3.5">Visitor</th>
                <th className="px-5 py-3.5">Host Employee</th>
                <th className="px-5 py-3.5">Valid Window</th>
                <th className="px-5 py-3.5">Access Zones</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    <span>Loading passes...</span>
                  </td>
                </tr>
              ) : passes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    No passes found
                  </td>
                </tr>
              ) : (
                passes.map((p) => {
                  const isExpired = new Date() > new Date(p.validUntil);
                  const effectiveStatus = p.status === 'revoked' ? 'revoked' : isExpired ? 'expired' : p.status;

                  return (
                    <tr key={p._id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5 font-mono font-black text-slate-900">
                        <Link to={`/pass/${p._id}`} className="hover:text-emerald-600 flex items-center gap-1">
                          <span>{p.passNumber}</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900">{p.visitor?.name}</div>
                        <div className="text-[11px] text-slate-400">{p.visitor?.company}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-800">{p.host?.name}</div>
                        <div className="text-[11px] text-slate-400">{p.host?.department}</div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                        {new Date(p.validFrom).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                        {new Date(p.validUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                        {new Date(p.validUntil).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[11px] text-slate-600">
                          {p.accessZones?.join(', ') || 'Main Lobby'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                            effectiveStatus === 'active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : effectiveStatus === 'revoked'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {effectiveStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                        <a
                          href={`${API_BASE_URL}/passes/${p._id}/badge`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>PDF</span>
                        </a>

                        {effectiveStatus === 'active' && (
                          <button
                            onClick={() => handleRevoke(p._id, p.passNumber)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg inline-flex items-center gap-1"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Revoke</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default PassList;
