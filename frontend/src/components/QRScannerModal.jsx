import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, Keyboard, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    let html5QrCode = null;

    if (isOpen) {
      setCameraError(null);
      const startScanner = async () => {
        try {
          html5QrCode = new Html5Qrcode('qr-reader');
          scannerRef.current = html5QrCode;

          await html5QrCode.start(
            { facingMode: 'environment' },
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
            },
            (decodedText) => {
              // Beep / haptic simulation
              onScanSuccess(decodedText);
              stopScanner();
              onClose();
            },
            (errorMessage) => {
              // Ignore frame decode errors
            }
          );
          setIsScanning(true);
        } catch (err) {
          console.warn('Camera access warning:', err);
          setCameraError('Camera access not available or blocked in this browser. Please use manual entry below.');
          setIsScanning(false);
        }
      };

      // Slight delay to ensure DOM element is mounted
      const timer = setTimeout(startScanner, 200);

      return () => {
        clearTimeout(timer);
        stopScanner();
      };
    }
  }, [isOpen]);

  const stopScanner = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().catch((e) => console.error(e));
      setIsScanning(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim()) {
      onScanSuccess(manualCode.trim());
      stopScanner();
      onClose();
    }
  };

  const handleQuickFill = (code) => {
    setManualCode(code);
    onScanSuccess(code);
    stopScanner();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold tracking-tight">Gate QR Scanner</h3>
          </div>
          <button
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Scanner View */}
        <div className="p-4 flex flex-col items-center">
          <div className="relative w-full aspect-square max-w-[280px] bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center border-2 border-slate-800 shadow-inner">
            <div id="qr-reader" className="w-full h-full"></div>

            {cameraError && (
              <div className="absolute inset-0 p-4 bg-slate-900/90 text-slate-300 text-xs flex flex-col items-center justify-center text-center">
                <AlertCircle className="w-8 h-8 text-amber-400 mb-2" />
                <p>{cameraError}</p>
              </div>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-2 text-center">
            Point camera at the visitor pass QR code or barcode
          </p>
        </div>

        {/* Manual Code Fallback & Demo Quick Test */}
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
            <Keyboard className="w-3.5 h-3.5 text-emerald-600" />
            <span>Manual Pass Number / Demo Quick Test</span>
          </div>

          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. VP-20261124-1001"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono uppercase"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
            >
              Verify
            </button>
          </form>

          {/* Quick Demo Test Buttons */}
          <div className="mt-3">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Click Demo Pass to test immediately:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { code: 'VP-20261124-1001', label: 'Elena Rostova (Active)' },
                { code: 'VP-20261124-1002', label: 'Robert Taylor (On-Premises)' },
                { code: 'VP-20261124-1003', label: 'Priya Sharma (Approved)' },
              ].map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleQuickFill(item.code)}
                  className="px-2.5 py-1 text-[10px] font-semibold bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 rounded-lg transition"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default QRScannerModal;
