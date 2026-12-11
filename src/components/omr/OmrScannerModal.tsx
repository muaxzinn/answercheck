'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  RefreshCw,
  ScanLine,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  adaptiveBinarize,
  detectCornerMarkers,
  rgbaToGray,
  scanOmrImage,
  type OmrScanResult,
} from '@/lib/omr/engine';
import { buildOmrLayout, type OmrSheetConfig } from '@/lib/omr/layout';

interface OmrScannerModalProps {
  open: boolean;
  onClose: () => void;
  config: OmrSheetConfig;
  answerKey?: Record<number, string>;
  onApplyAnswers: (answers: Record<number, string | null>) => void;
}

export function OmrScannerModal({
  open,
  onClose,
  config,
  answerKey = {},
  onApplyAnswers,
}: OmrScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const probeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lockStreakRef = useRef(0);

  const [mode, setMode] = useState<'capture' | 'review'>('capture');
  const [cameraActive, setCameraActive] = useState(false);
  const [autoCapture, setAutoCapture] = useState(true);
  const [lockProgress, setLockProgress] = useState(0); // 0..3 steady frames
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<OmrScanResult | null>(null);
  const [editedAnswers, setEditedAnswers] = useState<Record<number, string | null>>({});
  const [reviewFilter, setReviewFilter] = useState<'all' | 'attention' | 'wrong'>('all');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    lockStreakRef.current = 0;
    setLockProgress(0);
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setScanError(null);
    lockStreakRef.current = 0;
    setLockProgress(0);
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

  const runScanOnCanvas = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = scanOmrImage(imgData.data, canvas.width, canvas.height, config);

      if (!result.ok) {
        setScanError(result.error || 'สแกนไม่สำเร็จ กรุณาจัดกระดาษให้เห็นมุมดำทั้ง 4 มุมชัดเจน');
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
        const expected = answerKey[q.num];
        for (const s of q.scores) {
          if (s.choice === q.answer) {
            const isWrong = expected && q.answer && q.answer !== expected;
            ctx.strokeStyle =
              q.status === 'ambiguous' ? '#d97706' : isWrong ? '#e11d48' : '#059669';
            ctx.lineWidth = Math.max(2, Math.round(canvas.width / 340));
            ctx.beginPath();
            ctx.arc(s.x, s.y, rDraw, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      setPreviewDataUrl(canvas.toDataURL('image/jpeg', 0.86));
      setScanResult(result);
      setEditedAnswers(initAnswers);
      setReviewFilter('all');
      setScanError(null);
      stopCamera();
      setMode('review');
    },
    [answerKey, config, stopCamera]
  );

  const handleCaptureFrame = useCallback(() => {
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
  }, [runScanOnCanvas]);

  // Real-time Auto-Capture Fiducial Probe Loop (~220ms)
  useEffect(() => {
    if (!open || mode !== 'capture' || !cameraActive || !autoCapture) return;

    const timer = setInterval(() => {
      const video = videoRef.current;
      const probe = probeCanvasRef.current;
      if (!video || !probe || video.readyState < 2 || !video.videoWidth) return;

      const scale = 420 / Math.max(video.videoWidth, video.videoHeight);
      const pw = Math.max(120, Math.round(video.videoWidth * scale));
      const ph = Math.max(120, Math.round(video.videoHeight * scale));
      probe.width = pw;
      probe.height = ph;
      const ctx = probe.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, pw, ph);
      const img = ctx.getImageData(0, 0, pw, ph);
      const gray = rgbaToGray(img.data, pw, ph);
      const bin = adaptiveBinarize(gray, pw, ph);
      const corners = detectCornerMarkers(bin, pw, ph);

      if (corners) {
        lockStreakRef.current += 1;
        setLockProgress(Math.min(3, lockStreakRef.current));
        if (lockStreakRef.current >= 3) {
          lockStreakRef.current = 0;
          handleCaptureFrame();
        }
      } else {
        lockStreakRef.current = 0;
        setLockProgress(0);
      }
    }, 220);

    return () => clearInterval(timer);
  }, [open, mode, cameraActive, autoCapture, handleCaptureFrame]);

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

  // Interactive Simulated OMR Sheet Demo (lets users test full CV scan & auto-grading without a printer!)
  const handleRunDemoSimulation = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const layout = buildOmrLayout(config);
    const scale = 4; // 840 x 1188 px
    canvas.width = Math.round(layout.page.w * scale);
    canvas.height = Math.round(layout.page.h * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm paper background with subtle gradient
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#fafaf9');
    grad.addColorStop(1, '#e7e5e4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header label
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`กระดาษตัวอย่างจำลอง: ${config.chapterName}`, 60, 95);

    // 4 solid black corner fiducial markers
    ctx.fillStyle = '#09090b';
    for (const m of layout.markers) {
      ctx.fillRect(
        (m.x - m.size / 2) * scale,
        (m.y - m.size / 2) * scale,
        m.size * scale,
        m.size * scale
      );
    }

    // Bubbles (80% match answerKey, 20% intentional wrong/blank to demonstrate live grading!)
    for (const q of layout.questions) {
      ctx.fillStyle = '#27272a';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(String(q.num), q.labelX * scale, (q.y + 1.1) * scale);

      const keyChoice = answerKey[q.num] || config.choices[q.num % config.choices.length];
      const wrongChoice =
        config.choices[(config.choices.indexOf(keyChoice) + 1) % config.choices.length];
      const chosen = q.num % 5 === 0 ? wrongChoice : keyChoice;

      for (const b of q.bubbles) {
        ctx.beginPath();
        ctx.arc(b.x * scale, b.y * scale, b.r * scale, 0, Math.PI * 2);
        if (b.choice === chosen) {
          ctx.fillStyle = '#18181b';
          ctx.fill();
        } else {
          ctx.strokeStyle = '#3f3f46';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
    }

    runScanOnCanvas(canvas);
  };

  // Live Grading Preview inside Review screen
  const liveGradeStats = useMemo(() => {
    const hasKey = Object.keys(answerKey).length > 0;
    let correct = 0;
    let wrong = 0;
    let blank = 0;
    const total = config.numQuestions;
    for (let i = 1; i <= total; i++) {
      const ans = editedAnswers[i];
      if (!ans) {
        blank++;
        continue;
      }
      if (hasKey && answerKey[i]) {
        if (ans === answerKey[i]) correct++;
        else wrong++;
      }
    }
    const graded = correct + wrong;
    const pct = graded > 0 ? Math.round((correct / graded) * 100) : null;
    return { hasKey, correct, wrong, blank, total, pct };
  }, [answerKey, config.numQuestions, editedAnswers]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="สแกนกระดาษคำตอบ OMR"
      className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center sm:p-4"
    >
      <div className="bg-white dark:bg-[#13161D] border-t sm:border border-black/[0.08] dark:border-white/[0.08] rounded-t-2xl sm:rounded-2xl w-full max-w-4xl h-[94dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col overflow-hidden">
        <div data-tour="scan-header" className="px-4 sm:px-5 py-3.5 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">สแกนกระดาษคำตอบ OMR อัตโนมัติ</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ส่องกล้องให้เห็นกรอบสี่เหลี่ยมดำทั้ง 4 มุม ระบบจะล็อกและถ่ายสแกนให้อัตโนมัติ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสแกน"
            className="w-10 h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1C202B] flex items-center justify-center text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <canvas ref={canvasRef} className="hidden" />
        <canvas ref={probeCanvasRef} className="hidden" />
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
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs sm:text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{scanError}</span>
              </div>
            )}

            <div data-tour="scan-controls" className="relative rounded-2xl overflow-hidden bg-[#0B0D11] border border-white/10 aspect-[3/4] sm:aspect-[4/3] max-h-[50dvh] mx-auto flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              />
              {cameraActive && (
                <>
                  <div
                    className={`pointer-events-none absolute inset-5 border-2 rounded-xl transition-colors ${
                      lockProgress > 0
                        ? 'border-emerald-400 bg-emerald-500/5'
                        : 'border-dashed border-white/45'
                    }`}
                  />
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/75 text-white text-xs font-semibold flex items-center gap-2">
                    <ScanLine className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="tabular-nums">
                      {lockProgress > 0
                        ? `ล็อกมุมกระดาษแล้ว! ถือนิ่งๆ (${lockProgress}/3)`
                        : 'จัดกระดาษให้อยู่ในกรอบ 4 มุม'}
                    </span>
                  </div>
                </>
              )}
              {!cameraActive && (
                <div className="text-center p-6 space-y-3 max-w-xs">
                  <Camera className="w-9 h-9 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-200">
                    เปิดกล้องสแกนอัตโนมัติ หรืออัปโหลดรูปถ่ายจากเครื่อง
                  </p>
                  <p className="text-xs text-slate-400">
                    วางกระดาษบนพื้นเรียบที่มีแสงสว่างสม่ำเสมอ ไม่ให้เงามือบังสี่เหลี่ยมดำ 4 มุม
                  </p>
                  {cameraError && <p className="text-xs text-rose-400">{cameraError}</p>}
                </div>
              )}
            </div>

            {cameraActive && (
              <div className="flex items-center justify-center">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoCapture}
                    onChange={(e) => setAutoCapture(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span>ถ่ายสแกนอัตโนมัติเมื่อกล้องล็อกครบ 4 มุม</span>
                </label>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-2xl mx-auto">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  <Camera className="w-4 h-4" />
                  <span>เปิดกล้องสแกน</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCaptureFrame}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  <Camera className="w-4 h-4" />
                  <span>กดถ่ายทันที</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-sm font-semibold"
              >
                <Upload className="w-4 h-4" />
                <span>อัปโหลดรูปภาพ</span>
              </button>

              <button
                type="button"
                onClick={handleRunDemoSimulation}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[#F0F0EC] dark:bg-[#1C202B] hover:bg-slate-200/80 dark:hover:bg-[#252A38] text-xs sm:text-sm font-semibold"
              >
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>ทดลองกระดาษตัวอย่าง</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-3">
                {/* Live Auto-Grade Score Banner */}
                {liveGradeStats.hasKey && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                        ผลตรวจคะแนนอัตโนมัติจากเฉลย
                      </div>
                      <div className="text-lg font-bold text-emerald-950 dark:text-white tabular-nums">
                        {liveGradeStats.correct} / {liveGradeStats.total} คะแนน (
                        {liveGradeStats.pct ?? 0}%)
                      </div>
                    </div>
                    <div className="text-right text-xs font-semibold tabular-nums">
                      <div className="text-emerald-700 dark:text-emerald-400">
                        ถูก {liveGradeStats.correct}
                      </div>
                      <div className="text-rose-600 dark:text-rose-400">
                        ผิด {liveGradeStats.wrong} • ว่าง {liveGradeStats.blank}
                      </div>
                    </div>
                  </div>
                )}

                {previewDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewDataUrl}
                    alt="Scanned OMR preview"
                    className="w-full rounded-xl border border-black/[0.08] dark:border-white/[0.08]"
                  />
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">ตรวจสอบและแตะแก้ไขก่อนบันทึก</h3>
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

                <div className="flex items-center gap-1.5 flex-wrap">
                  {(
                    [
                      ['all', `ทั้งหมด (${config.numQuestions})`],
                      [
                        'attention',
                        `ไม่ชัด/ว่าง (${
                          (scanResult?.summary.ambiguous ?? 0) + liveGradeStats.blank
                        })`,
                      ],
                      ...(liveGradeStats.hasKey
                        ? [['wrong', `ข้อที่ผิด (${liveGradeStats.wrong})`] as const]
                        : []),
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setReviewFilter(id)}
                      className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold tabular-nums border ${
                        reviewFilter === id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-black/[0.08] dark:border-white/[0.1]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="max-h-[44dvh] lg:max-h-[430px] overflow-y-auto space-y-1.5 pr-1">
                  {scanResult?.questions
                    .filter((q) => {
                      const val = editedAnswers[q.num] ?? null;
                      if (reviewFilter === 'attention') {
                        return q.status === 'ambiguous' || !val;
                      }
                      if (reviewFilter === 'wrong') {
                        return Boolean(answerKey[q.num] && val && val !== answerKey[q.num]);
                      }
                      return true;
                    })
                    .map((q) => {
                      const val = editedAnswers[q.num] ?? null;
                      const expected = answerKey[q.num];
                      const isWarn = q.status === 'ambiguous';
                      const isWrong = Boolean(expected && val && val !== expected);
                      const isCorrect = Boolean(expected && val && val === expected);

                      return (
                        <div
                          key={q.num}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                            isWarn
                              ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/40'
                              : isWrong
                                ? 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'
                                : 'bg-[#F5F5F3] dark:bg-[#0B0D11] border-black/[0.06] dark:border-white/[0.07]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold tabular-nums w-8">#{q.num}</span>
                            {isWarn && (
                              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                ไม่ชัด
                              </span>
                            )}
                            {isCorrect && (
                              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                ถูก
                              </span>
                            )}
                            {isWrong && (
                              <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                                ผิด (เฉลย {expected})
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
                                      ? isWrong
                                        ? 'bg-rose-600 text-white'
                                        : 'bg-emerald-600 text-white'
                                      : 'bg-white dark:bg-[#13161D] border border-black/[0.08] dark:border-white/[0.1] text-slate-600 dark:text-slate-300'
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

            <div className="px-4 sm:px-5 py-3.5 border-t border-black/[0.06] dark:border-white/[0.07] grid grid-cols-2 sm:flex sm:justify-end gap-2 pb-safe">
              <button
                type="button"
                onClick={() => setMode('capture')}
                className="min-h-[44px] px-4 rounded-xl border border-black/[0.08] dark:border-white/[0.1] text-sm font-semibold hover:bg-slate-100 dark:hover:bg-[#1C202B]"
              >
                ถ่ายใหม่
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyAnswers(editedAnswers);
                  onClose();
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>ยืนยันและบันทึกผลคะแนน</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
