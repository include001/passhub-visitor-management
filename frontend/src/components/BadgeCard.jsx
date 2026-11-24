import React, { useState } from 'react';
import { API_BASE_URL } from '../services/api';
import {
  Download,
  Printer,
  Share2,
  Check,
  ShieldCheck,
  Calendar,
  Clock,
  Building,
  User,
  MapPin,
} from 'lucide-react';

const BadgeCard = ({ pass }) => {
  const [copied, setCopied] = useState(false);

  if (!pass) return null;

  const visitor = pass.visitor || {};
  const host = pass.host || {};
  const appointment = pass.appointment || {};

  const handleCopyLink = () => {
    const url = `${window.location.origin}/pass/${pass._id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    window.open(`${API_BASE_URL}/passes/${pass._id}/badge`, '_blank');
  };

  const isExpired = new Date() > new Date(pass.validUntil);
  const status = pass.status === 'revoked' ? 'revoked' : isExpired ? 'expired' : pass.status;

  return (
    <div className="flex flex-col items-center">
      {/* Printable Badge Card */}
      <div
        id="printable-badge"
        className="w-full max-w-sm bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden relative transition hover:shadow-2xl"
      >
        {/* Top Header Lanyard Hole Simulation */}
        <div className="w-full bg-slate-900 pt-3 pb-4 px-6 text-center text-white relative">
          <div className="w-12 h-2.5 bg-slate-800 rounded-full mx-auto mb-3 border border-slate-700/60 shadow-inner"></div>
          
          <div className="flex items-center justify-center gap-1.5 text-sky-400 text-xs font-black tracking-wider uppercase">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>NEXUS GLOBAL HQ</span>
          </div>
          <h2 className="text-sm font-extrabold tracking-tight text-white mt-0.5">
            OFFICIAL VISITOR PASS
          </h2>
        </div>

        {/* Status Ribbon */}
        <div className="flex justify-center -mt-3 relative z-10">
          <span
            className={`px-4 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider shadow-md ${
              status === 'active'
                ? 'bg-emerald-500 text-white'
                : status === 'revoked'
                ? 'bg-amber-500 text-white'
                : 'bg-rose-500 text-white'
            }`}
          >
            {status}
          </span>
        </div>

        {/* Card Body */}
        <div className="p-6 text-center">
          {/* Visitor Photo / Avatar */}
          <div className="mx-auto w-24 h-24 rounded-2xl bg-gradient-to-tr from-slate-100 to-slate-200 border-2 border-slate-200 shadow-md overflow-hidden flex items-center justify-center mb-3">
            {visitor.photo ? (
              <img
                src={visitor.photo}
                alt={visitor.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-3xl font-extrabold text-slate-400">
                {visitor.name ? visitor.name.charAt(0).toUpperCase() : 'V'}
              </div>
            )}
          </div>

          {/* Visitor Name & Company */}
          <h3 className="text-xl font-black text-slate-900 tracking-tight">
            {visitor.name || 'Visitor'}
          </h3>
          <p className="text-xs font-semibold text-emerald-600 tracking-wide mt-0.5">
            {visitor.company || 'External Guest'}
          </p>

          {/* QR Code Container */}
          <div className="my-4 p-3 bg-slate-50 border border-slate-200/80 rounded-2xl inline-block shadow-inner">
            {pass.qrCodeImage ? (
              <img
                src={pass.qrCodeImage}
                alt="Visitor Pass QR"
                className="w-44 h-44 mx-auto rounded-lg"
              />
            ) : (
              <div className="w-44 h-44 flex items-center justify-center text-xs text-slate-400">
                Generating QR...
              </div>
            )}
            <div className="text-[11px] font-mono font-bold text-slate-600 mt-2 bg-white py-1 px-3 rounded-lg border border-slate-200">
              {pass.passNumber}
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-2 text-left bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Host</span>
              <span className="font-bold text-slate-800 truncate block">
                {host.name || 'Frontdesk'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Department</span>
              <span className="font-semibold text-slate-700 truncate block">
                {host.department || appointment.department || 'General'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Valid From</span>
              <span className="text-[11px] text-slate-700 block">
                {new Date(pass.validFrom).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                {new Date(pass.validFrom).toLocaleDateString([], { month: 'short', day: 'numeric' })}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Valid Until</span>
              <span className="text-[11px] text-slate-700 block">
                {new Date(pass.validUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                {new Date(pass.validUntil).toLocaleDateString([], { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Access Zones */}
          {pass.accessZones && pass.accessZones.length > 0 && (
            <div className="mt-3 text-left">
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                Access Zones
              </span>
              <div className="flex flex-wrap gap-1">
                {pass.accessZones.map((zone, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200"
                  >
                    {zone}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Card Footer Warning */}
          <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400 text-center">
            Must be worn visibly at all times within premises.
          </div>
        </div>
      </div>

      {/* Action Buttons (Excluded from print) */}
      <div className="no-print mt-6 flex flex-wrap items-center justify-center gap-3 w-full max-w-sm">
        <button
          onClick={handleDownloadPdf}
          className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition hover:scale-[1.02]"
        >
          <Download className="w-4 h-4" />
          <span>Download PDF</span>
        </button>

        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-md transition hover:scale-[1.02]"
        >
          <Printer className="w-4 h-4" />
          <span>Print</span>
        </button>

        <button
          onClick={handleCopyLink}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition"
          title="Share digital pass link"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

export default BadgeCard;
