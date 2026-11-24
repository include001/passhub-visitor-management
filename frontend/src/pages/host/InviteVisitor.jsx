import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import confetti from 'canvas-confetti';
import {
  UserPlus,
  Mail,
  Phone,
  Building,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Share2,
} from 'lucide-react';
import BadgeCard from '../../components/BadgeCard';

const InviteVisitor = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdPass, setCreatedPass] = useState(null);

  const [formData, setFormData] = useState({
    visitorName: '',
    visitorEmail: '',
    visitorPhone: '',
    visitorCompany: '',
    purpose: 'Business Meeting',
    visitDate: new Date().toISOString().slice(0, 10),
    expectedCheckIn: '11:00',
    expectedCheckOut: '13:00',
    notes: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.visitorName || !formData.visitorEmail || !formData.visitorPhone) {
      setError('Visitor Name, Email, and Phone number are required.');
      return;
    }

    setLoading(true);
    try {
      const checkInDateTime = new Date(`${formData.visitDate}T${formData.expectedCheckIn}:00`);
      const checkOutDateTime = new Date(`${formData.visitDate}T${formData.expectedCheckOut}:00`);

      const res = await api.post('/appointments', {
        visitorName: formData.visitorName,
        visitorEmail: formData.visitorEmail,
        visitorPhone: formData.visitorPhone,
        visitorCompany: formData.visitorCompany,
        hostId: user._id,
        purpose: formData.purpose,
        department: user.department || 'General',
        visitDate: new Date(formData.visitDate),
        expectedCheckIn: checkInDateTime,
        expectedCheckOut: checkOutDateTime,
        inviteType: 'host_invited',
        notes: formData.notes,
      });

      setCreatedPass(res.data.pass);
      try {
        confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });
      } catch (e) {}
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch visitor invitation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl flex items-center gap-2">
          <UserPlus className="w-6 h-6 text-emerald-600" />
          <span>Invite External Visitor</span>
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Pre-approve access and send a fast-entry digital pass badge directly to your guest
        </p>
      </div>

      {createdPass ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center space-y-6 animate-fade-in">
          <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 ring-8 ring-emerald-50">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">Invitation & Pass Dispatched!</h2>
            <p className="text-xs text-slate-500 mt-1">
              Your guest <span className="font-bold text-slate-800">{formData.visitorName}</span> has been issued pass{' '}
              <span className="font-mono font-bold text-emerald-700">{createdPass.passNumber}</span>.
            </p>
          </div>

          <BadgeCard pass={createdPass} />

          <div className="pt-4 border-t border-slate-100 flex justify-center gap-3">
            <button
              onClick={() => {
                setCreatedPass(null);
                setFormData({
                  visitorName: '',
                  visitorEmail: '',
                  visitorPhone: '',
                  visitorCompany: '',
                  purpose: 'Business Meeting',
                  visitDate: new Date().toISOString().slice(0, 10),
                  expectedCheckIn: '11:00',
                  expectedCheckOut: '13:00',
                  notes: '',
                });
              }}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Invite Another Visitor
            </button>
            <Link
              to="/host"
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-600 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Visitor Full Name *</label>
                <input
                  type="text"
                  required
                  name="visitorName"
                  value={formData.visitorName}
                  onChange={handleChange}
                  placeholder="e.g. Alexandra Smith"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Visitor Email *</label>
                <input
                  type="email"
                  required
                  name="visitorEmail"
                  value={formData.visitorEmail}
                  onChange={handleChange}
                  placeholder="alexandra@company.com"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Visitor Phone Number *</label>
                <input
                  type="tel"
                  required
                  name="visitorPhone"
                  value={formData.visitorPhone}
                  onChange={handleChange}
                  placeholder="+1 (555) 019-8877"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization</label>
                <input
                  type="text"
                  name="visitorCompany"
                  value={formData.visitorCompany}
                  onChange={handleChange}
                  placeholder="e.g. Apex Dynamics Corp"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Purpose of Visit</label>
                <select
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-medium"
                >
                  <option value="Business Meeting">Business Meeting</option>
                  <option value="Interview / Recruitment">Interview / Recruitment</option>
                  <option value="Client Presentation">Client Presentation</option>
                  <option value="Vendor / Supplier Visit">Vendor / Supplier Visit</option>
                  <option value="Audit / Inspection">Audit / Inspection</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date of Visit</label>
                <input
                  type="date"
                  name="visitDate"
                  value={formData.visitDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Expected Arrival</label>
                  <input
                    type="time"
                    name="expectedCheckIn"
                    value={formData.expectedCheckIn}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Expected Exit</label>
                  <input
                    type="time"
                    name="expectedCheckOut"
                    value={formData.expectedCheckOut}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Invitation Notes</label>
                <textarea
                  rows={2}
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="e.g. Please bring an official government photo ID to Gate 1 security reception."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                ></textarea>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition hover:scale-[1.02] disabled:opacity-50"
              >
                {loading ? 'Issuing Pass...' : 'Generate & Send Visitor Invitation'}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};

export default InviteVisitor;
