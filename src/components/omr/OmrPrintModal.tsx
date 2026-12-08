'use client';

import { useMemo } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { renderOmrSheetSvg, type OmrSheetConfig } from '@/lib/omr/layout';

interface OmrPrintModalProps {
  open: boolean;
  onClose: () => void;
  config: OmrSheetConfig;
}

export function OmrPrintModal({ open, onClose, config }: OmrPrintModalProps) {
  const svgMarkup = useMemo(() => renderOmrSheetSvg(config), [config]);

  if (!open) return null;

  const handlePrint = () => {
    const win = window.open('', '_blank', 'width=900,height=1100');
    if (!win) return;
    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>กระดาษคำตอบ OMR — ${config.subjectName} (${config.chapterName})</title>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #fff; }
    svg { display: block; width: 210mm; height: 297mm; }
  </style>
</head>
<body>
  ${svgMarkup}
  <script>
    window.onload = function () { setTimeout(function () { window.print(); }, 250); };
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
    a.download = `AnswerCheck-OMR-${config.numQuestions}Q.svg`;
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
      <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-xl sm:rounded-xl w-full max-w-3xl h-[92dvh] sm:h-auto sm:max-h-[90dvh] flex flex-col overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold truncate">ปริ้นกระดาษคำตอบ A4</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
              {config.subjectName} • {config.chapterName} • {config.numQuestions} ข้อ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างปริ้น"
            className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-500 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-[#F1F1EE] dark:bg-[#0F1115] p-3 sm:p-5 flex justify-center">
          <div
            className="bg-white border border-[#E5E5E0] rounded w-full max-w-[520px] aspect-[210/297] [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        </div>

        <div className="px-4 sm:px-5 py-3.5 border-t border-[#E5E5E0] dark:border-[#262B36] flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-safe">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ตั้งค่า Scale 100% และปิด Header/Footer ตอนสั่งปริ้น
          </p>
          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-[#1D212B]"
            >
              <Download className="w-4 h-4" />
              <span>โหลด SVG</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold"
            >
              <Printer className="w-4 h-4" />
              <span>สั่งปริ้น / PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
