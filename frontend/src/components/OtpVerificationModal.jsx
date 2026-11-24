import React, { useState, useEffect, useRef } from 'react';
import { X, ShieldCheck, KeyRound, ArrowRight, RefreshCw } from 'lucide-react';
import api from '../services/api';

const OtpVerificationModal = ({ isOpen, onClose, visitor, onVerified }) => {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [countdown, setCountdown] = useState(60);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (isOpen && visitor) {
      requestOtp();
      setCountdown(60);
    }
  }, [isOpen, visitor]);

  useEffect(() => {
    let timer = null;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const requestOtp = async () => {
    if (!visitor?._id) return;
    setError('');
    try {
      const res = await api.post(`/visitors/${visitor._id}/otp-request`);
      if (res.data.devOtp) {
        setDevOtp(res.data.devOtp);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch verification code');
    }
  };

  const handleDigitChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);

    // Auto-advance to next input
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e?.preventDefault();
    const otpCode = digits.join('');
    if (otpCode.length !== 6) {
      setError('Please enter all 6 digits of the verification code');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await api.post(`/visitors/${visitor._id}/otp-verify`, { otp: otpCode });
      onVerified(res.data.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP code');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFillDevOtp = () => {
    if (devOtp && devOtp.length === 6) {
      const arr = devOtp.split('');
      setDigits(arr);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-emerald-700 to-teal-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-200" />
            <h3 className="text-sm font-bold">Identity Verification (OTP)</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 mb-3">
            <KeyRound className="w-6 h-6" />
          </div>

          <h4 className="text-base font-extrabold text-slate-900">
            Enter 6-Digit OTP Code
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Verification code sent to{' '}
            <span className="font-semibold text-slate-700">{visitor?.phone || visitor?.email}</span>
          </p>

          {/* Dev Hint Box */}
          {devOtp && (
            <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-xl text-left flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-700 uppercase block">Demo OTP Generator</span>
                <span className="font-mono text-xs font-black text-amber-900 tracking-widest">{devOtp}</span>
              </div>
              <button
                type="button"
                onClick={handleAutoFillDevOtp}
                className="text-[10px] font-bold bg-amber-200/70 hover:bg-amber-300 text-amber-900 px-2 py-1 rounded-lg transition"
              >
                Auto-Fill
              </button>
            </div>
          )}

          {error && (
            <div className="mt-3 p-2 text-xs bg-rose-50 text-rose-600 rounded-xl border border-rose-200">
              {error}
            </div>
          )}

          {/* 6 Digit Input Boxes */}
          <div className="flex justify-center gap-2 my-5">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputsRef.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-10 h-12 text-center text-lg font-mono font-bold border-2 border-slate-200 focus:border-emerald-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
              />
            ))}
          </div>

          <button
            onClick={handleVerify}
            disabled={loading || digits.join('').length !== 6}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-md transition"
          >
            {loading ? (
              <span>Verifying...</span>
            ) : (
              <>
                <span>Confirm & Proceed</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Resend Timer */}
          <div className="mt-4 text-[11px] text-slate-500 flex items-center justify-center gap-1">
            {countdown > 0 ? (
              <span>Resend code in {countdown}s</span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  requestOtp();
                  setCountdown(60);
                }}
                className="text-emerald-600 font-bold hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Resend OTP Code</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default OtpVerificationModal;
