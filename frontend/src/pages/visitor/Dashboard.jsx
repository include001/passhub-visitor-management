import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Ticket,
  UserPlus,
  QrCode,
  Download,
  Calendar,
  Clock,
  Building,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import BadgeCard from '../../components/BadgeCard';

const VisitorDashboard = () => {
  const { user } = useAuth();
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPass, setSelectedPass] = useState(null);

  const fetchPasses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/passes');
      setPasses(res.data.data);
      if (res.data.data.length > 0 && !selectedPass) {
        setSelectedPass(res.data.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasses();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
            <Ticket className="w-6 h-6 text-emerald-600" />
            <span>My Digital Visitor Passes</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View active entrance badges, scan QR codes at gates, or download printable badge cards
          </p>
        </div>

        <Link
          to="/public/pre-register"
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition hover:scale-[1.02] self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Book New Visit</span>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
          <p className="text-xs">Loading passes...</p>
        </div>
      ) : passes.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-200 text-center space-y-4">
          <Ticket className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-800">No Passes Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You don't have any active visitor passes currently issued. Submit a pre-registration form to obtain a pass.
          </p>
          <Link
            to="/public/pre-register"
            className="inline-block px-5 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow transition"
          >
            Pre-Register Now
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Passes Selector List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              All Passes ({passes.length})
            </span>

            {passes.map((p) => {
              const isSelected = selectedPass?._id === p._id;
              const isExpired = new Date() > new Date(p.validUntil);
              const status = isExpired ? 'expired' : p.status;

              return (
                <div
                  key={p._id}
                  onClick={() => setSelectedPass(p)}
                  className={`p-4 rounded-2xl border transition cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50/60 border-emerald-400 shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-black text-slate-800">
                      {p.passNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        status === 'active'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-700">
                    Host: {p.host?.name} ({p.host?.department || 'General'})
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2 font-mono">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(p.validFrom).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(p.validUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Badge Card Preview (7 cols) */}
          <div className="lg:col-span-7 flex justify-center">
            {selectedPass && <BadgeCard pass={selectedPass} />}
          </div>

        </div>
      )}

    </div>
  );
};

export default VisitorDashboard;
