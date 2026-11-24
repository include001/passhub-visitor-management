import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Shield,
  User,
  Mail,
  Phone,
  Building,
  CreditCard,
  Camera,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Upload,
  RefreshCw,
  FileCheck,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import OtpVerificationModal from '../../components/OtpVerificationModal';

const PreRegister = () => {
  const navigate = useNavigate();
  const [hosts, setHosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);

  // Form fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    idProofType: 'National ID / Aadhaar',
    idProofNumber: '',
    hostId: '',
    purpose: 'Business Meeting',
    department: 'Engineering',
    visitDate: new Date().toISOString().slice(0, 10),
    expectedCheckIn: '10:00',
    expectedCheckOut: '12:00',
    notes: '',
  });

  // Photo capture
  const [photoPreview, setPhotoPreview] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // OTP modal
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [tempVisitor, setTempVisitor] = useState(null);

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
        console.error('Failed to load hosts list:', err);
      }
    };
    fetchHosts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'hostId') {
        const selectedHost = hosts.find((h) => h._id === value);
        if (selectedHost) {
          updated.department = selectedHost.department || 'General';
        }
      }
      return updated;
    });
  };

  // Start webcam
  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 300, height: 300, facingMode: 'user' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.warn('Camera failed:', err);
      alert('Camera access denied or unavailable. Please use file upload instead.');
      setIsCameraActive(false);
    }
  };

  // Capture snapshot from webcam
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 300;
      canvas.height = video.videoHeight || 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setPhotoPreview(dataUrl);

      // Stop camera stream
      if (video.srcObject) {
        video.srcObject.getTracks().forEach((track) => track.stop());
      }
      setIsCameraActive(false);
    }
  };

  // File upload for photo
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.phone || !formData.hostId) {
      setError('Please fill in all required fields (Name, Email, Phone, and Host Employee).');
      return;
    }

    setLoading(true);
    try {
      // 1. Create or register visitor first
      const visitorRes = await api.post('/visitors', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        idProofType: formData.idProofType,
        idProofNumber: formData.idProofNumber,
        photo: photoPreview,
        notes: formData.notes,
      });

      const visitor = visitorRes.data.data;
      setTempVisitor(visitor);

      // If not yet OTP verified, trigger OTP modal
      if (!visitor.isOtpVerified) {
        setShowOtpModal(true);
        setLoading(false);
        return;
      }

      // If already verified, directly create appointment
      await finalizeAppointment(visitor._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit pre-registration request.');
      setLoading(false);
    }
  };

  const handleOtpVerified = async (verifiedVisitor) => {
    setLoading(true);
    try {
      await finalizeAppointment(verifiedVisitor._id);
    } catch (err) {
      setError('Failed to finalize appointment after verification.');
      setLoading(false);
    }
  };

  const finalizeAppointment = async (visitorId) => {
    const checkInDateTime = new Date(`${formData.visitDate}T${formData.expectedCheckIn}:00`);
    const checkOutDateTime = new Date(`${formData.visitDate}T${formData.expectedCheckOut}:00`);

    const appointmentRes = await api.post('/appointments', {
      visitorId,
      hostId: formData.hostId,
      purpose: formData.purpose,
      department: formData.department,
      visitDate: new Date(formData.visitDate),
      expectedCheckIn: checkInDateTime,
      expectedCheckOut: checkOutDateTime,
      inviteType: 'visitor_requested',
      notes: formData.notes,
    });

    setSuccessData(appointmentRes.data);
    setLoading(false);

    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {}
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <Shield className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tight">
              Pass<span className="text-emerald-600">Hub</span>
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Visitor Pre-Registration
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Speed up your check-in by submitting your details in advance to receive your digital pass badge.
          </p>
        </div>

        {/* Success Screen */}
        {successData ? (
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center animate-fade-in">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 mb-4 ring-8 ring-emerald-50">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              {successData.pass ? 'Pass Issued Successfully!' : 'Visit Request Submitted!'}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-2">
              {successData.pass
                ? `Your official digital visitor pass has been generated. Your host ${successData.data?.host?.name} has been notified.`
                : `Your appointment request has been dispatched to ${successData.data?.host?.name}. You will receive a pass as soon as it is approved.`}
            </p>

            {successData.pass && (
              <div className="mt-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-200 inline-block text-left">
                <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                  Pass Details
                </div>
                <div className="font-mono text-base font-extrabold text-emerald-950 mt-0.5">
                  ID: {successData.pass.passNumber}
                </div>
                <div className="text-xs text-emerald-800 mt-1">
                  Valid on: {new Date(successData.pass.validFrom).toLocaleDateString()}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {successData.pass && (
                <Link
                  to={`/pass/${successData.pass._id}`}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition hover:scale-105 flex items-center gap-2"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>View Digital Pass & Badge</span>
                </Link>
              )}
              <Link
                to="/login"
                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        ) : (
          /* Pre-Registration Form */
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
            <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
              
              {error && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Section 1: Visitor Information */}
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-emerald-600" />
                  <span>1. Visitor Personal Details</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Johnathan Doe"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      placeholder="e.g. Acme Tech Solutions"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Identity Proof Type
                    </label>
                    <select
                      name="idProofType"
                      value={formData.idProofType}
                      onChange={handleChange}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                    >
                      <option value="National ID / Aadhaar">National ID / Aadhaar</option>
                      <option value="Passport">Passport</option>
                      <option value="Driving License">Driving License</option>
                      <option value="Employee ID">Employee ID</option>
                      <option value="Other Govt ID">Other Govt ID</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      ID Proof Number
                    </label>
                    <input
                      type="text"
                      name="idProofNumber"
                      value={formData.idProofNumber}
                      onChange={handleChange}
                      placeholder="e.g. US-987214A"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Photo Capture Section */}
                <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Visitor Badge Photo (Webcam or File)
                  </label>

                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    {/* Photo Preview Box */}
                    <div className="w-24 h-24 rounded-2xl bg-slate-200 border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-10 h-10 text-slate-400" />
                      )}
                    </div>

                    {/* Controls */}
                    <div className="flex-1 space-y-2 text-center sm:text-left">
                      {!isCameraActive ? (
                        <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                          <button
                            type="button"
                            onClick={startCamera}
                            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
                          >
                            <Camera className="w-4 h-4" />
                            <span>Capture with Webcam</span>
                          </button>

                          <label className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold rounded-xl cursor-pointer transition">
                            <Upload className="w-4 h-4" />
                            <span>Upload Photo File</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <video
                            ref={videoRef}
                            className="w-48 h-36 rounded-xl bg-black mx-auto sm:mx-0 object-cover border border-slate-700"
                          />
                          <button
                            type="button"
                            onClick={capturePhoto}
                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition"
                          >
                            Snap Photo Now
                          </button>
                        </div>
                      )}
                      <p className="text-[11px] text-slate-500">
                        This photo will be printed on your official digital badge for facility security.
                      </p>
                    </div>
                  </div>

                  <canvas ref={canvasRef} className="hidden" />
                </div>
              </div>

              {/* Section 2: Visit & Host Details */}
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>2. Visit Purpose & Designated Host</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Select Host Employee *
                    </label>
                    <select
                      name="hostId"
                      required
                      value={formData.hostId}
                      onChange={handleChange}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white font-medium"
                    >
                      {hosts.map((host) => (
                        <option key={host._id} value={host._id}>
                          {host.name} ({host.department})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Purpose of Visit *
                    </label>
                    <select
                      name="purpose"
                      value={formData.purpose}
                      onChange={handleChange}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                    >
                      <option value="Business Meeting">Business Meeting</option>
                      <option value="Interview / Recruitment">Interview / Recruitment</option>
                      <option value="Vendor / Supplier Visit">Vendor / Supplier Visit</option>
                      <option value="Delivery / Courier">Delivery / Courier</option>
                      <option value="Maintenance & Repairs">Maintenance & Repairs</option>
                      <option value="Client Presentation">Client Presentation</option>
                      <option value="Audit / Inspection">Audit / Inspection</option>
                      <option value="Personal Visit">Personal Visit</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Date of Visit *
                    </label>
                    <input
                      type="date"
                      name="visitDate"
                      required
                      value={formData.visitDate}
                      onChange={handleChange}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Expected Arrival
                      </label>
                      <input
                        type="time"
                        name="expectedCheckIn"
                        value={formData.expectedCheckIn}
                        onChange={handleChange}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Expected Exit
                      </label>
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
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Additional Notes / Carried Assets (Laptops, Cameras, Tools)
                    </label>
                    <textarea
                      name="notes"
                      rows={2}
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="e.g. Carrying 1 Dell Laptop serial #DL-9912, demo equipment"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
                >
                  Cancel & Return
                </Link>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition hover:scale-[1.02] disabled:opacity-50"
                >
                  {loading ? (
                    <span>Processing Pre-Registration...</span>
                  ) : (
                    <>
                      <span>Submit & Verify OTP</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}

      </div>

      {/* OTP Verification Modal */}
      {showOtpModal && tempVisitor && (
        <OtpVerificationModal
          isOpen={showOtpModal}
          visitor={tempVisitor}
          onClose={() => setShowOtpModal(false)}
          onVerified={handleOtpVerified}
        />
      )}
    </div>
  );
};

export default PreRegister;
