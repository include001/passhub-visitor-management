import React, { useEffect, useState } from 'react';
import api, { API_BASE_URL } from '../../services/api';
import {
  FileText,
  Download,
  Search,
  Calendar,
  Filter,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

const Reports = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [gateFilter, setGateFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/checklogs', {
        params: {
          search,
          status: statusFilter,
          gate: gateFilter,
          dateFrom,
          dateTo,
        },
      });
      setLogs(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [search, statusFilter, gateFilter, dateFrom, dateTo]);

  const handleExportCSV = () => {
    const params = new URLSearchParams({
      format: 'csv',
      ...(search ? { search } : {}),
      ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
      ...(gateFilter !== 'all' ? { gate: gateFilter } : {}),
      ...(dateFrom ? { dateFrom } : {}),
      ...(dateTo ? { dateTo } : {}),
    });

    window.open(`${API_BASE_URL}/checklogs?${params.toString()}`, '_blank');
  };

  return (
    <div className="p-6 space-y-6">
      
      {/* Title & CSV Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
            <FileText className="w-6 h-6 text-emerald-600" />
            <span>Visitor Entry & Exit Reports</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Detailed gate movement records with duration tracking and CSV export
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchLogs}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition hover:scale-[1.02]"
          >
            <Download className="w-4 h-4" />
            <span>Export to CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search visitor, pass, host..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="checked_in">Currently Checked In</option>
            <option value="checked_out">Checked Out</option>
          </select>
        </div>

        <div>
          <select
            value={gateFilter}
            onChange={(e) => setGateFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-medium"
          >
            <option value="all">All Gates</option>
            <option value="Main Entrance - Gate 1">Main Entrance - Gate 1</option>
            <option value="North Gate">North Gate</option>
            <option value="Goods & Service Gate 3">Goods & Service Gate 3</option>
          </select>
        </div>

        <div>
          <input
            type="date"
            placeholder="From Date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
          />
        </div>

        <div>
          <input
            type="date"
            placeholder="To Date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
          />
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Pass Number</th>
                <th className="px-5 py-3.5">Visitor Name</th>
                <th className="px-5 py-3.5">Host & Dept</th>
                <th className="px-5 py-3.5">Gate / Checkpoint</th>
                <th className="px-5 py-3.5">Check-In Time</th>
                <th className="px-5 py-3.5">Check-Out Time</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                    <span>Loading reports...</span>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-slate-400">
                    No visitor records found matching criteria
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                      {log.pass ? log.pass.passNumber : 'N/A'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{log.visitor?.name || 'Visitor'}</div>
                      <div className="text-[11px] text-slate-400">{log.visitor?.company || 'External'}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-800">{log.host?.name || 'N/A'}</div>
                      <div className="text-[11px] text-slate-400">{log.host?.department || 'General'}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {log.gate}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {log.checkInTime ? (
                        <div className="text-slate-800 font-mono text-[11px]">
                          {new Date(log.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                          {new Date(log.checkInTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {log.checkOutTime ? (
                        <div className="text-slate-800 font-mono text-[11px]">
                          {new Date(log.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                          {new Date(log.checkOutTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </div>
                      ) : (
                        <span className="text-blue-600 font-semibold italic text-[11px]">Currently Inside</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">
                      {log.status === 'checked_out'
                        ? `${log.durationMinutes || 0} mins`
                        : `${Math.round((new Date() - new Date(log.checkInTime)) / 60000)} mins (live)`}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {log.status === 'checked_in' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                          <span>Inside</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>Departed</span>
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

export default Reports;
