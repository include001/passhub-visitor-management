import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import BadgeCard from '../../components/BadgeCard';
import { Shield, ArrowLeft, RefreshCw, AlertCircle, PhoneCall, CheckCircle } from 'lucide-react';

const PublicPassView = () => {
  const { id } = useParams();
  const [pass, setPass] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPass = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/passes/public/${id}`);
      setPass(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Pass not found or invalid');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPass();
  }, [id]);

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        
        {/* Navigation Bar */}
        <div className="no-print flex items-center justify-between mb-8">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>PassHub Home</span>
          </Link>

          <button
            onClick={fetchPass}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-20 text-slate-500">
            <RefreshCw className="w-8 h-8 mx-auto animate-spin text-emerald-600 mb-3" />
            <p className="text-xs font-semibold">Retrieving verified pass credentials...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl p-8 shadow-xl text-center border border-slate-200">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
            <h3 className="text-lg font-black text-slate-900">Pass Verification Failed</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">{error}</p>
            <Link
              to="/public/pre-register"
              className="inline-block mt-6 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Pre-Register New Pass
            </Link>
          </div>
        ) : (
          <div>
            {/* Real-time Status Card banner */}
            <div className="no-print mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></div>
                <div>
                  <span className="text-xs font-bold text-emerald-950">Verified Digital Pass</span>
                  <p className="text-[11px] text-emerald-700">Present this QR code to the gate security officer upon arrival</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Security Gate</span>
                <span className="text-xs font-bold text-emerald-900">Gate 1 & Turnstiles</span>
              </div>
            </div>

            {/* Badge Card Component */}
            <BadgeCard pass={pass} />

            {/* Emergency & Reception Help Card */}
            <div className="no-print mt-8 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between text-xs text-slate-600 max-w-sm mx-auto">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-600" />
                <span>Frontdesk Security: +1 (800) 555-SAFE</span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 font-mono">24/7 SUPPORT</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default PublicPassView;
