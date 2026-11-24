import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import confetti from 'canvas-confetti';
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Building,
  Calendar,
  RefreshCw,
  AlertCircle,
  FileCheck,
  X,
} from 'lucide-react';

const Approvals = () => {
  const [pendingVisits, setPendingVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [rejectModal, setRejectModal] = useState({ open: false, apptId: null, reason: '' });
  const [approvedPass, setApprovedPass] = useState(null);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments', { params: { status: 'pending' } });
      setPendingVisits(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (id) => {
    setProcessingId(id);
    try {
      const res = await api.put(`/appointments/${id}/approve`);
      setApprovedPass(res.data.pass);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch (e) {}
      fetchPending();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve appointment');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectModal.apptId) return;

    setProcessingId(rejectModal.apptId);
    try {
      await api.put(`/appointments/${rejectModal.apptId}/reject`, {
        reason: rejectModal.reason,
      });
      setRejectModal({ open: false, apptId: null, reason: '' });
      fetchPending();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject appointment');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-amber-500" />
            <span>Pending Visitor Approvals</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Review pre-registered visitor requests and authorize digital pass generation
          </p>
        </div>

        <button
          onClick={fetchPending}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Requests</span>
        </button>
      </div>

      {/* Success Notification Alert */}
      {approvedPass && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-3xl flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-emerald-950">
                Visitor Pass Generated Successfully!
              </h4>
              <p className="text-[11px] text-emerald-700">
                Pass <span className="font-mono font-bold">{approvedPass.passNumber}</span> has been dispatched to the visitor's email and SMS.
              </p>
            </div>
          </div>
          <Link
            to={`/pass/${approvedPass._id}`}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
          >
            View Digital Pass
          </Link>
        </div>
      )}

      {/* Pending Requests List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
            <p className="text-xs">Checking for pending visitor requests...</p>
          </div>
        ) : pendingVisits.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 text-slate-400 shadow-sm">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-sm font-extrabold text-slate-800">All Clear!</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              You have no pending visitor approval requests right now.
            </p>
          </div>
        ) : (
          pendingVisits.map((appt) => (
            <div
              key={appt._id}
              className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-100 to-slate-200 border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                  {appt.visitor?.photo ? (
                    <img src={appt.visitor.photo} alt={appt.visitor.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-6 h-6 text-slate-400" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">{appt.visitor?.name}</h3>
                    <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
                      Pending Clearance
                    </span>
                  </div>

                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{appt.visitor?.company}</span> •{' '}
                    <span>{appt.visitor?.email}</span> • <span>{appt.visitor?.phone}</span>
                  </p>

                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 pt-1">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-slate-400">Purpose:</span>
                      <span className="font-semibold text-slate-800">{appt.purpose}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(appt.visitDate).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {new Date(appt.expectedCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                        {new Date(appt.expectedCheckOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {appt.notes && (
                    <div className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-xl mt-2 border border-slate-100">
                      <span className="font-bold">Visitor Note:</span> "{appt.notes}"
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                <button
                  onClick={() => setRejectModal({ open: true, apptId: appt._id, reason: '' })}
                  disabled={processingId === appt._id}
                  className="px-4 py-2 border border-slate-300 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 text-slate-700 text-xs font-bold rounded-xl transition"
                >
                  Reject
                </button>

                <button
                  onClick={() => handleApprove(appt._id)}
                  disabled={processingId === appt._id}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition hover:scale-[1.02] disabled:opacity-50"
                >
                  {processingId === appt._id ? 'Issuing Pass...' : 'Approve & Issue Pass'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">Reject Visit Request</h3>
              <button
                onClick={() => setRejectModal({ open: false, apptId: null, reason: '' })}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRejectSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rejection Reason (will be emailed to visitor)
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectModal.reason}
                  onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                  placeholder="e.g. Out of office on business travel; please reschedule for next Tuesday."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectModal({ open: false, apptId: null, reason: '' })}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Approvals;
