import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Camera,
  Barcode,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Search,
  Plus
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { Product } from '../../types';
import { playBarcodeBeep } from '../../utils/audioBeep';

interface CameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBarcodeDetected: (barcode: string) => void;
}

export const CameraScannerModal: React.FC<CameraScannerModalProps> = ({
  isOpen,
  onClose,
  onBarcodeDetected,
}) => {
  const { products, language, t } = useShop();

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [lastScannedItem, setLastScannedItem] = useState<Product | null>(null);
  const [isFlashOn, setIsFlashOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const trackRef = useRef<MediaStreamTrack | null>(null);
  const detectorRef = useRef<any>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize Barcode Detector and Video Stream
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    let isSubscribed = true;

    // Check if BarcodeDetector API is supported in current browser
    if ('BarcodeDetector' in window) {
      try {
        // @ts-ignore
        detectorRef.current = new window.BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'qr_code', 'upc_a', 'upc_e'],
        });
      } catch (e) {
        console.warn('BarcodeDetector initialisation error:', e);
      }
    }

    async function startCamera() {
      try {
        setErrorMessage(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (!isSubscribed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const videoTrack = stream.getVideoTracks()[0];
        trackRef.current = videoTrack;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }

        setHasCameraPermission(true);
        startScanLoop();
      } catch (err: any) {
        console.warn('Camera access error:', err);
        setHasCameraPermission(false);
        setErrorMessage(
          err.name === 'NotAllowedError'
            ? 'Camera access permission denied. You can still scan with physical barcode scanners or type barcode below.'
            : 'Could not start camera stream.'
        );
      }
    }

    startCamera();

    return () => {
      isSubscribed = false;
      stopCamera();
    };
  }, [isOpen]);

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const toggleFlash = async () => {
    if (!trackRef.current) return;
    try {
      // @ts-ignore
      const capabilities = trackRef.current.getCapabilities?.();
      // @ts-ignore
      if (capabilities && capabilities.torch) {
        const next = !isFlashOn;
        // @ts-ignore
        await trackRef.current.applyConstraints({
          advanced: [{ torch: next }],
        });
        setIsFlashOn(next);
      }
    } catch (e) {
      console.warn('Flashlight not supported:', e);
    }
  };

  const handleSuccessfulScan = (code: string) => {
    if (!code) return;
    const trimmed = code.trim();
    const matched = products.find(
      (p) => p.barcode === trimmed || p.sku.toLowerCase() === trimmed.toLowerCase()
    );

    if (matched) {
      playBarcodeBeep(true);
      setLastScannedItem(matched);
      onBarcodeDetected(trimmed);
      setTimeout(() => {
        onClose();
      }, 700);
    } else {
      playBarcodeBeep(false);
      onBarcodeDetected(trimmed);
    }
  };

  // Continuous loop for Barcode Detection
  const startScanLoop = () => {
    const scan = async () => {
      if (videoRef.current && videoRef.current.readyState >= 2 && detectorRef.current) {
        try {
          const barcodes = await detectorRef.current.detect(videoRef.current);
          if (barcodes && barcodes.length > 0) {
            const raw = barcodes[0].rawValue;
            if (raw) {
              handleSuccessfulScan(raw);
              return;
            }
          }
        } catch (e) {
          // ignore frame processing error
        }
      }
      animationFrameRef.current = requestAnimationFrame(scan);
    };

    animationFrameRef.current = requestAnimationFrame(scan);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleSuccessfulScan(manualCode.trim());
    setManualCode('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                {language === 'hi' ? 'बारकोड स्कैनर (Barcode Scanner)' : 'Live Barcode Scanner'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {language === 'hi'
                  ? 'सामान के बारकोड या क्यूआर कोड को कैमरे के सामने रखें'
                  : 'Point camera at product barcode or type barcode directly'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder Area */}
        <div className="relative bg-black h-64 sm:h-72 w-full flex items-center justify-center overflow-hidden">
          {hasCameraPermission === false ? (
            <div className="p-6 text-center text-slate-400 space-y-2">
              <Camera className="w-10 h-10 text-slate-600 mx-auto" />
              <div className="text-xs text-slate-300 font-semibold">{errorMessage}</div>
              <div className="text-[11px] text-slate-500">
                You can use a physical USB barcode gun or select a product barcode below.
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Viewfinder Overlay Targeting Reticle */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="relative w-64 h-36 border-2 border-emerald-400/90 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.35)] flex flex-col justify-between p-2 overflow-hidden">
                  {/* Corner Targets */}
                  <div className="flex justify-between">
                    <div className="w-3 h-3 border-t-2 border-l-2 border-white" />
                    <div className="w-3 h-3 border-t-2 border-r-2 border-white" />
                  </div>

                  {/* Animated Laser Scanning Line */}
                  <div className="w-full h-0.5 bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-500 animate-bounce shadow-[0_0_10px_#10B981]" />

                  <div className="flex justify-between">
                    <div className="w-3 h-3 border-b-2 border-l-2 border-white" />
                    <div className="w-3 h-3 border-b-2 border-r-2 border-white" />
                  </div>
                </div>
              </div>

              {/* Flashlight Toggle */}
              <button
                type="button"
                onClick={toggleFlash}
                className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white backdrop-blur-xs transition-colors"
                title="Toggle Torch"
              >
                <Zap className={`w-4 h-4 ${isFlashOn ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
              </button>
            </>
          )}

          {/* Last Scanned Item Overlay */}
          {lastScannedItem && (
            <div className="absolute bottom-3 left-4 right-4 bg-emerald-950/90 backdrop-blur-md border border-emerald-500 p-2.5 rounded-xl text-white flex items-center gap-2.5 animate-in slide-in-from-bottom-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="min-w-0 flex-1 text-xs">
                <div className="font-extrabold truncate">{lastScannedItem.name}</div>
                <div className="text-[11px] text-emerald-300">
                  Rate: ₹{lastScannedItem.sellingPrice} • Stock: {lastScannedItem.stockQty} {lastScannedItem.unit}
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500 text-white">
                +1 Added
              </span>
            </div>
          )}
        </div>

        {/* Manual Barcode Entry Bar & Quick Barcode list */}
        <div className="p-4 space-y-3 bg-white dark:bg-slate-900">
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Barcode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder={language === 'hi' ? 'बारकोड नंबर या SKU लिखें...' : 'Type Barcode or SKU...'}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!manualCode.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'जोड़ें' : 'Add'}</span>
            </button>
          </form>

          {/* Quick Product Barcodes in Inventory */}
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
              <span>{language === 'hi' ? 'दुकान के लोकप्रिय बारकोड (Quick Tap to Scan):' : 'Store Products with Barcodes (Tap to Scan):'}</span>
              <span className="text-emerald-600 font-bold">{products.filter((p) => p.barcode).length} mapped</span>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {products
                .filter((p) => p.barcode)
                .slice(0, 8)
                .map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => handleSuccessfulScan(prod.barcode!)}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:border-emerald-300 dark:hover:border-emerald-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 transition-colors flex items-center gap-1 text-left"
                  >
                    <span className="font-mono text-[10px] text-slate-400 font-bold">{prod.barcode}</span>
                    <span className="truncate max-w-[120px]">{prod.name}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between text-xs text-slate-500">
          <span className="text-[11px] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Hardware USB / Bluetooth Barcode Scanners are auto-detected</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:underline"
          >
            {language === 'hi' ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
