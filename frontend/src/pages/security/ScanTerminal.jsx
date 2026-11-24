import React, { useState } from 'react';
import api from '../../services/api';
import confetti from 'canvas-confetti';
import {
  QrCode,
  Camera,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  User,
  Building,
  Clock,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  LogOut,
  LogIn,
} from 'lucide-react';
import QRScannerModal from '../../components/QRScannerModal';

const ScanTerminal = () => {
  const [showScanner, setShowScanner] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [actionMessage, setActionMessage] = useState('');
  const [gate, setGate] = useState('Main Entrance - Gate 1');

  const handleVerify = async (scannedCode) => {
    const code = scannedCode || manualInput;
    if (!code) return;

    setVerifying(true);
    setVerificationResult(null);
    setActionMessage('');

    try {
      const res = await api.post('/passes/verify', { qrData: code });
      setVerificationResult(res.data);
    } catch (err) {
      setVerificationResult({
        isValid: false,
        reason: err.response?.data?.message || 'Invalid QR code or Pass Number',
        data: null,
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleCheckIn = async () => {
    if (!verificationResult?.data) return;
    setVerifying(true);
    setActionMessage('');
    try {
      const res = await api.post('/checklogs/checkin', {
        passId: verificationResult.data._id,
        gate,
      });
      setActionMessage(`SUCCESS: ${verificationResult.data.visitor?.name} checked in at ${gate}`);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
      } catch (e) {}
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    } finally {
      setVerifying(false);
    }
  };

  const handleCheckOut = async () => {
    if (!verificationResult?.data) return;
    setVerifying(true);
    setActionMessage('');
    try {
      const res = await api.post('/checklogs/checkout', {
        passId: verificationResult.data._id,
      });
      setActionMessage(`SUCCESS: ${verificationResult.data.visitor?.name} checked out successfully.`);
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    } finally {
      setVerifying(false);
    }
  };

  const pass = verificationResult?.data;
  const visitor = pass?.visitor;
  const host = pass?.host;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
            <QrCode className="w-6 h-6 text-blue-600" />
            <span>Gate Verification Terminal</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Rapid security scanner for check-in and check-out validation
          </p>
        </div>

        {/* Gate selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Active Gate:</span>
          <select
            value={gate}
            onChange={(e) => setGate(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="Main Entrance - Gate 1">Main Entrance - Gate 1</option>
            <option value="North Gate">North Gate</option>
            <option value="Goods & Service Gate 3">Goods & Service Gate 3</option>
          </select>
        </div>
      </div>

      {/* Input Options Grid */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          {/* Big Camera Scan Button */}
          <button
            onClick={() => setShowScanner(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-2xl shadow-md shadow-blue-500/20 transition hover:scale-[1.02]"
          >
            <Camera className="w-5 h-5" />
            <span>Scan with Camera</span>
          </button>

          <span className="text-xs text-slate-400 font-bold uppercase">or enter pass ID</span>

          {/* Manual Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify(manualInput);
            }}
            className="flex-1 flex gap-2 w-full"
          >
            <input
              type="text"
              placeholder="e.g. VP-20261124-1001"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              className="flex-1 px-4 py-2.5 text-xs border border-slate-300 rounded-xl font-mono uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={verifying}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
            >
              {verifying ? 'Verifying...' : 'Verify'}
            </button>
          </form>
        </div>

        {/* Demo Fast Test Pills */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Quick Test Passes:
          </span>
          {[
            { code: 'VP-20261124-1001', label: 'Elena Rostova (Active)' },
            { code: 'VP-20261124-1002', label: 'Robert Taylor (Inside)' },
            { code: 'VP-20261124-1003', label: 'Priya Sharma (Approved)' },
          ].map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                setManualInput(item.code);
                handleVerify(item.code);
              }}
              className="text-[10px] font-semibold px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-lg border border-slate-200 transition"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Action Notification Message */}
      {actionMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Verification Result Card */}
      {verificationResult && (
        <div
          className={`p-6 rounded-3xl border shadow-xl transition animate-fade-in ${
            verificationResult.isValid
              ? 'bg-emerald-50/40 border-emerald-300'
              : 'bg-rose-50/40 border-rose-300'
          }`}
        >
          {/* Result Banner */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200/80">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md ${
                  verificationResult.isValid ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              >
                {verificationResult.isValid ? (
                  <CheckCircle2 className="w-7 h-7" />
                ) : (
                  <XCircle className="w-7 h-7" />
                )}
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {verificationResult.isValid ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
                </h3>
                <p
                  className={`text-xs font-semibold ${
                    verificationResult.isValid ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {verificationResult.reason}
                </p>
              </div>
            </div>

            {pass && (
              <span className="font-mono text-xs font-extrabold px-3 py-1 bg-white rounded-xl border border-slate-200 shadow-xs">
                {pass.passNumber}
              </span>
            )}
          </div>

          {/* Details if pass exists */}
          {pass && (
            <div className="mt-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200">
                <div className="w-16 h-16 rounded-xl bg-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                  {visitor?.photo ? (
                    <img src={visitor.photo} alt={visitor.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <h4 className="text-base font-black text-slate-900">{visitor?.name}</h4>
                  <p className="text-xs font-semibold text-emerald-600">{visitor?.company}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    ID: {visitor?.idProofType} ({visitor?.idProofNumber || 'Verified'})
                  </p>
                </div>

                <div className="text-center sm:text-right text-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Host Employee</span>
                  <span className="font-bold text-slate-800">{host?.name}</span>
                  <span className="text-[11px] text-slate-500 block">{host?.department}</span>
                </div>
              </div>

              {/* Access Zones */}
              {pass.accessZones && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">Allowed Zones:</span>
                  <div className="flex flex-wrap gap-1">
                    {pass.accessZones.map((z, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-bold bg-white text-slate-700 px-2 py-0.5 rounded-md border border-slate-200"
                      >
                        {z}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons: Check-In & Check-Out */}
              <div className="pt-3 border-t border-slate-200/80 flex flex-wrap gap-3 justify-end">
                <button
                  onClick={handleCheckIn}
                  disabled={verifying}
                  className="flex items-center gap-1.5 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition hover:scale-[1.02] disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Check In at {gate}</span>
                </button>

                <button
                  onClick={handleCheckOut}
                  disabled={verifying}
                  className="flex items-center gap-1.5 px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition hover:scale-[1.02] disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Check Out Visitor</span>
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScannerModal
          isOpen={showScanner}
          onClose={() => setShowScanner(false)}
          onScanSuccess={(decoded) => {
            setManualInput(decoded);
            handleVerify(decoded);
          }}
        />
      )}

    </div>
  );
};

export default ScanTerminal;
