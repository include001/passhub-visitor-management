import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import confetti from 'canvas-confetti';
import {
  UserPlus,
  Camera,
  Upload,
  User,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Printer,
  Download,
  Share2,
} from 'lucide-react';
import BadgeCard from '../../components/BadgeCard';

const WalkInPass = () => {
  const [hosts, setHosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [issuedPass, setIssuedPass] = useState(null);

  const [formData, setFormData] = useState({
    visitorName: '',
    visitorEmail: '',
    visitorPhone: '',
    visitorCompany: 'Guest / Walk-In',
    idProofType: 'National ID / Aadhaar',
    idProofNumber: '',
    hostId: '',
    purpose: 'Business Meeting',
    department: 'General',
    expectedHours: 2,
    notes: 'Walk-in visitor registered at Frontdesk Gate 1',
  });

  const [photoPreview, setPhotoPreview] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const fetchHosts = async () => {
      try {
        const res = await api.get('/auth/hosts');
        setHosts(res.data.data);
        if (res.data.data.length > 0) {
          setFormData((prev) => ({
            ...prev,
            hostId: res.data.data[0]._id,
            department: res.data.data[0].department || 'General',
          }));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchHosts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'hostId') {
        const host = hosts.find((h) => h._id === value);
        if (host) updated.department = host.department || 'General';
      }
      return updated;
    });
  };

  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 300, height: 300 },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      alert('Camera access denied or unavailable. Please use file upload.');
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 300;
      canvas.height = video.videoHeight || 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setPhotoPreview(canvas.toDataURL('image/jpeg'));
      if (video.srcObject) {
        video.srcObject.getTracks().forEach((t) => t.stop());
      }
      setIsCameraActive(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.visitorName || !formData.visitorPhone || !formData.hostId) {
      setError('Visitor Name, Phone number, and Host Employee are required.');
      return;
    }

    setLoading(true);
    try {
      const now = new Date();
      const end = new Date(now.getTime() + Number(formData.expectedHours) * 60 * 60 * 1000);

      const res = await api.post('/appointments', {
        visitorName: formData.visitorName,
        visitorEmail: formData.visitorEmail || `${formData.visitorPhone.replace(/\D/g, '')}@walkin.guest`,
        visitorPhone: formData.visitorPhone,
        visitorCompany: formData.visitorCompany,
        idProofType: formData.idProofType,
        idProofNumber: formData.idProofNumber,
        photo: photoPreview,
        hostId: formData.hostId,
        purpose: formData.purpose,
        department: formData.department,
        visitDate: now,
        expectedCheckIn: now,
        expectedCheckOut: end,
        inviteType: 'walk_in',
        notes: formData.notes,
      });

      setIssuedPass(res.data.pass);
      try {
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      } catch (e) {}
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to issue walk-in pass');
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
          <span>Issue Frontdesk Walk-In Pass</span>
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Fast-track registration for spot visitors arriving without advance appointment
        </p>
      </div>

      {issuedPass ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center space-y-6 animate-fade-in">
          <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 ring-8 ring-emerald-50">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">Walk-In Pass Generated!</h2>
            <p className="text-xs text-slate-500 mt-1">
              Pass <span className="font-mono font-bold text-slate-800">{issuedPass.passNumber}</span> has been activated and is ready to print.
            </p>
          </div>

          <BadgeCard pass={issuedPass} />

          <div className="pt-4 border-t border-slate-100 flex justify-center gap-4">
            <button
              onClick={() => {
                setIssuedPass(null);
                setPhotoPreview('');
                setFormData({
                  visitorName: '',
                  visitorEmail: '',
                  visitorPhone: '',
                  visitorCompany: 'Guest / Walk-In',
                  idProofType: 'National ID / Aadhaar',
                  idProofNumber: '',
                  hostId: hosts[0]?._id || '',
                  purpose: 'Business Meeting',
                  department: 'General',
                  expectedHours: 2,
                  notes: 'Walk-in visitor registered at Frontdesk Gate 1',
                });
              }}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Issue Another Pass
            </button>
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
                  value={formData.visitorName}
                  onChange={handleChange}
                  name="visitorName"
                  placeholder="e.g. Michael Scott"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={formData.visitorPhone}
                  onChange={handleChange}
                  name="visitorPhone"
                  placeholder="+1 (555) 019-3322"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={formData.visitorEmail}
                  onChange={handleChange}
                  name="visitorEmail"
                  placeholder="visitor@company.com"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization</label>
                <input
                  type="text"
                  value={formData.visitorCompany}
                  onChange={handleChange}
                  name="visitorCompany"
                  placeholder="e.g. Dunder Mifflin"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ID Proof Type</label>
                <select
                  name="idProofType"
                  value={formData.idProofType}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-medium"
                >
                  <option value="National ID / Aadhaar">National ID / Aadhaar</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Employee ID">Employee ID</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ID Proof Number</label>
                <input
                  type="text"
                  value={formData.idProofNumber}
                  onChange={handleChange}
                  name="idProofNumber"
                  placeholder="e.g. DL-889912"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Visiting Host Employee *</label>
                <select
                  name="hostId"
                  required
                  value={formData.hostId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-medium"
                >
                  {hosts.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name} ({h.department})
                    </option>
                  ))}
                </select>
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
                  <option value="Vendor / Supplier Visit">Vendor / Supplier Visit</option>
                  <option value="Delivery / Courier">Delivery / Courier</option>
                  <option value="Maintenance & Repairs">Maintenance & Repairs</option>
                </select>
              </div>
            </div>

            {/* Photo Capture */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-700 mb-2">Visitor Photo Capture</label>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  {!isCameraActive ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Webcam</span>
                      </button>
                      <label className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload File</span>
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </label>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <video ref={videoRef} className="w-40 h-32 rounded-lg bg-black object-cover" />
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="px-4 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg"
                      >
                        Snap
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition hover:scale-[1.02] disabled:opacity-50"
              >
                {loading ? 'Issuing Pass...' : 'Generate & Issue Walk-In Pass'}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};

export default WalkInPass;
