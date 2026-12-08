'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Camera, CheckCircle2, RefreshCw, Upload, X } from 'lucide-react';
import { scanOmrImage, type OmrScanResult } from '@/lib/omr/engine';
import type { OmrSheetConfig } from '@/lib/omr/layout';

interface OmrScannerModalProps {
  open: boolean;
  onClose: () => void;
  config: OmrSheetConfig;
  onApplyAnswers: (answers: Record<number, string | null>) => void;
}

export function OmrScannerModal({
  open,
  onClose,
  config,
  onApplyAnswers,
}: OmrScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'capture' | 'review'>('capture');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<OmrScanResult | null>(null);
  const [editedAnswers, setEditedAnswers] = useState<Record<number, string | null>>({});
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setScanError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1600 },
          height: { ideal: 1200 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('ไม่สามารถเปิดกล้องได้ กรุณาอนุญาตสิทธิ์กล้องหรือเลือกอัปโหลดรูปภาพด้านล่าง');
      setCameraActive(false);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setMode('capture');
      setScanResult(null);
      setScanError(null);
      setPreviewDataUrl(null);
    }
    return () => stopCamera();
  }, [open, stopCamera]);

  const runScanOnCanvas = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const result = scanOmrImage(imgData.data, canvas.width, canvas.height, config);

    if (!result.ok) {
      setScanError(result.error || 'สแกนไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      return;
    }

    if (result.corners) {
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = Math.max(3, Math.round(canvas.width / 260));
      ctx.beginPath();
      ctx.moveTo(result.corners.TL.x, result.corners.TL.y);
      ctx.lineTo(result.corners.TR.x, result.corners.TR.y);
      ctx.lineTo(result.corners.BR.x, result.corners.BR.y);
      ctx.lineTo(result.corners.BL.x, result.corners.BL.y);
      ctx.closePath();
      ctx.stroke();
    }

    const rDraw = Math.max(6, Math.round(canvas.width / 110));
    const initAnswers: Record<number, string | null> = {};
    for (const q of result.questions) {
      initAnswers[q.num] = q.answer;
      for (const s of q.scores) {
        if (s.choice === q.answer) {
          ctx.strokeStyle = q.status === 'ambiguous' ? '#d97706' : '#059669';
          ctx.lineWidth = Math.max(2, Math.round(canvas.width / 350));
          ctx.beginPath();
          ctx.arc(s.x, s.y, rDraw, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    setPreviewDataUrl(canvas.toDataURL('image/jpeg', 0.85));
    setScanResult(result);
    setEditedAnswers(initAnswers);
    setScanError(null);
    stopCamera();
    setMode('review');
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) return;
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    runScanOnCanvas(canvas);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        runScanOnCanvas(canvas);
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      setScanError('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้');
      URL.revokeObjectURL(url);
    };
    img.src = url;
    e.target.value = '';
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="สแกนกระดาษคำตอบ OMR"
      className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center sm:p-4"
    >
      <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-xl sm:rounded-xl w-full max-w-4xl h-[94dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">สแกนกระดาษคำตอบ OMR</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              วางกระดาษให้เห็นกรอบสี่เหลี่ยมดำทั้ง 4 มุมชัดเจน
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสแกน"
            className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <canvas ref={canvasRef} className="hidden" />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        {mode === 'capture' ? (
          <div className="flex-1 overflow-auto p-4 sm:p-5 space-y-4 pb-safe">
            {scanError && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs sm:text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{scanError}</span>
              </div>
            )}

            <div className="relative rounded-xl overflow-hidden bg-[#0F1115] border border-[#262B36] aspect-[3/4] sm:aspect-[4/3] max-h-[52dvh] mx-auto flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              />
              {cameraActive && (
                <div className="pointer-events-none absolute inset-5 border-2 border-dashed border-emerald-400/80 rounded-lg" />
              )}
              {!cameraActive && (
                <div className="text-center p-6 space-y-3 max-w-xs">
                  <Camera className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-200">
                    เปิดกล้องถ่ายกระดาษคำตอบ หรืออัปโหลดรูปจากเครื่อง
                  </p>
                  {cameraError && <p className="text-xs text-rose-400">{cameraError}</p>}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  <Camera className="w-4 h-4" />
                  <span>เปิดกล้องสแกน</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCaptureFrame}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  <Camera className="w-4 h-4" />
                  <span>ถ่ายและสแกนทันที</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-sm font-semibold"
              >
                <Upload className="w-4 h-4" />
                <span>อัปโหลดรูปภาพ</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">ภาพตรวจสอบ</span>
                  {scanResult && (
                    <span className="text-slate-500 tabular-nums">
                      อ่านได้ {scanResult.summary.filled} • ไม่ชัด {scanResult.summary.ambiguous} • ว่าง {scanResult.summary.blank}
                    </span>
                  )}
                </div>
                {previewDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewDataUrl}
                    alt="Scanned OMR preview"
                    className="w-full rounded-lg border border-[#E5E5E0] dark:border-[#262B36]"
                  />
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">ตรวจสอบและแตะแก้คำตอบ</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('capture');
                      setScanResult(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>สแกนใหม่</span>
                  </button>
                </div>

                <div className="max-h-[44dvh] lg:max-h-[440px] overflow-y-auto space-y-1.5 pr-1">
                  {scanResult?.questions.map((q) => {
                    const val = editedAnswers[q.num] ?? null;
                    const isWarn = q.status === 'ambiguous';
                    return (
                      <div
                        key={q.num}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs ${
                          isWarn
                            ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/40'
                            : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold tabular-nums w-8">#{q.num}</span>
                          {isWarn && (
                            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                              ไม่ชัด
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {config.choices.map((c) => {
                            const active = val === c;
                            return (
                              <button
                                key={c}
                                type="button"
                                onClick={() =>
                                  setEditedAnswers((prev) => ({
                                    ...prev,
                                    [q.num]: prev[q.num] === c ? null : c,
                                  }))
                                }
                                className={`w-9 h-9 rounded-full font-bold transition-colors ${
                                  active
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {c}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3.5 border-t border-[#E5E5E0] dark:border-[#262B36] grid grid-cols-2 sm:flex sm:justify-end gap-2 pb-safe">
              <button
                type="button"
                onClick={() => setMode('capture')}
                className="min-h-[44px] px-4 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] text-sm font-semibold hover:bg-slate-100 dark:hover:bg-[#1D212B]"
              >
                ถ่ายใหม่
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyAnswers(editedAnswers);
                  onClose();
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>นำคำตอบเข้ากระดาษ</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
