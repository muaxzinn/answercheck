'use client';

import { useMemo, useState } from 'react';
import { Download, FileText, Printer, Scissors, X } from 'lucide-react';
import {
  DEFAULT_OMR_PRINT_OPTIONS,
  getPageDimensionsMm,
  renderOmrDocumentSvg,
  type OmrOrientation,
  type OmrPaperPreset,
  type OmrPrintOptions,
  type OmrSheetConfig,
} from '@/lib/omr/layout';

interface OmrPrintModalProps {
  open: boolean;
  onClose: () => void;
  config: OmrSheetConfig;
}

const PAPER_PRESETS: Array<{
  id: OmrPaperPreset;
  label: string;
  desc: string;
  defaultOrientation: OmrOrientation;
}> = [
  {
    id: 'a4_full',
    label: 'A4 เต็มแผ่น',
    desc: '1 ชุด/แผ่น (สแกน OMR แม่นสุด)',
    defaultOrientation: 'portrait',
  },
  {
    id: 'a4_half_2up',
    label: 'A4 พับครึ่ง (2 ชุด)',
    desc: 'แบ่งครึ่งมีเส้นประ 2 ชุด/แผ่น',
    defaultOrientation: 'landscape',
  },
  {
    id: 'a5_single',
    label: 'A5 เดี่ยว',
    desc: 'ขนาดครึ่ง A4 พกพาสะดวก',
    defaultOrientation: 'portrait',
  },
];

export function OmrPrintModal({ open, onClose, config }: OmrPrintModalProps) {
  const [options, setOptions] = useState<OmrPrintOptions>(DEFAULT_OMR_PRINT_OPTIONS);

  const dims = useMemo(() => getPageDimensionsMm(options), [options]);
  const svgMarkup = useMemo(() => renderOmrDocumentSvg(config, options), [config, options]);

  if (!open) return null;

  const isCanonicalScan = options.preset === 'a4_full' && options.orientation === 'portrait';

  const handleSelectPreset = (preset: OmrPaperPreset) => {
    const meta = PAPER_PRESETS.find((p) => p.id === preset);
    setOptions((prev) => ({
      ...prev,
      preset,
      orientation: meta?.defaultOrientation ?? prev.orientation,
    }));
  };

  const handlePrint = () => {
    const win = window.open('', '_blank', 'width=960,height=1100');
    if (!win) return;
    const safeTitle = `กระดาษคำตอบ OMR — ${config.subjectName} (${config.chapterName})`.replace(
      /[<>]/g,
      ''
    );
    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>${safeTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: ${dims.cssPageSize}; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      font-family: 'Sarabun', 'TH Sarabun New', sans-serif;
    }
    svg {
      display: block;
      width: ${dims.w}mm;
      height: ${dims.h}mm;
    }
  </style>
</head>
<body>
  ${svgMarkup}
  <script>
    (function () {
      var done = false;
      function trigger() {
        if (done) return;
        done = true;
        setTimeout(function () { window.print(); }, 180);
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(trigger);
        setTimeout(trigger, 1200);
      } else {
        window.onload = trigger;
      }
    })();
  </script>
</body>
</html>`);
    win.document.close();
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AnswerCheck-OMR-${options.preset}-${options.orientation}-${config.numQuestions}Q.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ปริ้นกระดาษคำตอบ OMR"
      className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-4"
    >
      <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-2xl sm:rounded-2xl w-full max-w-4xl h-[92dvh] max-h-[calc(100dvh-env(safe-area-inset-top,0px)-1rem)] sm:h-[90dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base font-bold truncate">
              ปริ้นกระดาษคำตอบ OMR (ฟอนต์สารบรรณมาตรฐาน)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
              {config.subjectName} • {config.chapterName} • {config.numQuestions} ข้อ ({dims.label})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างปริ้น"
            className="w-10 h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-500 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Paper Format & Orientation Controls */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115] space-y-2.5 shrink-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PAPER_PRESETS.map((preset) => {
              const active = options.preset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`p-2.5 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    {preset.id === 'a4_half_2up' ? (
                      <Scissors className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{preset.label}</span>
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {preset.desc}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Orientation Toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
              {(
                [
                  ['portrait', 'แนวตั้ง (Portrait)'],
                  ['landscape', 'แนวนอน (Landscape)'],
                ] as const
              ).map(([orient, label]) => (
                <button
                  key={orient}
                  type="button"
                  onClick={() => setOptions((prev) => ({ ...prev, orientation: orient }))}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                    options.orientation === orient
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D212B]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Student Info + Score Box Toggle */}
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={options.showStudentInfo}
                onChange={(e) =>
                  setOptions((prev) => ({ ...prev, showStudentInfo: e.target.checked }))
                }
                className="w-4 h-4 rounded accent-indigo-600"
              />
              <span>แสดงช่องชื่อ–รหัส &amp; กล่องคะแนน</span>
            </label>
          </div>
        </div>

        {/* Live Physical-Aspect Paper Preview */}
        <div className="flex-1 min-h-0 overflow-auto overscroll-contain bg-[#EAEAE6] dark:bg-[#0B0D11] p-4 sm:p-6 flex items-start justify-center">
          <div
            className="bg-white border border-black/10 rounded shadow-lg w-full [&>svg]:w-full [&>svg]:h-full"
            style={{
              maxWidth: options.orientation === 'landscape' ? '740px' : '520px',
              aspectRatio: `${dims.w} / ${dims.h}`,
            }}
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-[#E5E5E0] dark:border-[#262B36] flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-safe shrink-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isCanonicalScan
              ? 'โหมด A4 แนวตั้ง รองรับกล้องสแกน OMR อัตโนมัติ • ตั้งค่า Scale 100% ปิด Header/Footer'
              : 'โหมดประหยัดกระดาษ/พับครึ่ง — สั่งปริ้นหรือบันทึกเป็น PDF ได้ทันที (Scale 100%, Margin 0)'}
          </p>
          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-[#E5E5E0] dark:border-[#262B36] text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-[#1D212B]"
            >
              <Download className="w-4 h-4" />
              <span>โหลด SVG</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold"
            >
              <Printer className="w-4 h-4" />
              <span>สั่งปริ้น / บันทึก PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
