'use client';

import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, FileText, Printer, Scissors, X } from 'lucide-react';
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
  customizable?: boolean;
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
    desc: '1 ชุดต่อแผ่น รองรับสแกนอัตโนมัติ',
    defaultOrientation: 'portrait',
  },
  {
    id: 'a4_half_2up',
    label: 'A4 พับครึ่ง 2 ชุด',
    desc: 'แบ่งครึ่งมีเส้นประ 2 ชุดต่อแผ่น',
    defaultOrientation: 'landscape',
  },
  {
    id: 'a5_single',
    label: 'A5 เดี่ยว',
    desc: 'ขนาดครึ่ง A4 พกพาสะดวก',
    defaultOrientation: 'portrait',
  },
];

const CHOICE_PRESETS: Array<{ label: string; choices: string[] }> = [
  { label: '1–5', choices: ['1', '2', '3', '4', '5'] },
  { label: 'ก–ง', choices: ['ก', 'ข', 'ค', 'ง'] },
  { label: 'ก–จ', choices: ['ก', 'ข', 'ค', 'ง', 'จ'] },
  { label: 'A–D', choices: ['A', 'B', 'C', 'D'] },
  { label: 'A–E', choices: ['A', 'B', 'C', 'D', 'E'] },
];

const BOOKLET_COPIES = [
  { count: 1, label: '1 แผ่นเดี่ยว' },
  { count: 5, label: 'เล่ม 5 แผ่น' },
  { count: 10, label: 'เล่ม 10 แผ่น' },
  { count: 20, label: 'เล่ม 20 แผ่น' },
];

function renderBookletCoverHtml(
  cfg: OmrSheetConfig,
  dims: { w: number; h: number },
  copies: number,
  isHalf2Up: boolean
) {
  const totalSheets = isHalf2Up ? copies * 2 : copies;
  return `
  <section class="page cover-page" style="width:${dims.w}mm;height:${dims.h}mm;display:flex;flex-direction:column;justify-content:space-between;padding:24mm 20mm;border:none;background:#ffffff;color:#0f172a;page-break-after:always;">
    <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1.5px solid #0f172a;padding-bottom:6mm;">
      <div style="font-size:15pt;font-weight:800;letter-spacing:-0.01em;">
        <span style="color:#2563EB;">Answer</span><span style="color:#10B981;">Check</span>
      </div>
      <div style="font-size:10pt;font-weight:600;color:#475569;">สมุดกระดาษคำตอบ OMR ส่วนกลาง</div>
    </div>

    <div style="text-align:center;margin:auto 0;">
      <div style="display:inline-block;padding:2mm 6mm;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11pt;font-weight:700;margin-bottom:6mm;">
        ชุดมาตรฐานใช้ได้กับข้อสอบทุกวิชา
      </div>
      <h1 style="font-size:26pt;font-weight:800;margin:0 0 4mm 0;line-height:1.25;">${cfg.subjectName.replace(/[<>]/g, '')}</h1>
      <p style="font-size:13pt;color:#475569;margin:0 0 10mm 0;">
        จำนวน ${cfg.numQuestions} ข้อ • ตัวเลือก ${cfg.choices.join(' ')} • ทั้งหมด ${totalSheets} ชุดในเล่มนี้
      </p>

      <div style="max-width:120mm;margin:0 auto;text-align:left;border:1px solid #cbd5e1;border-radius:4mm;padding:7mm 8mm;font-size:12pt;line-height:2.2;">
        <div><strong>ชื่อ–สกุล:</strong> ____________________________________</div>
        <div><strong>วิชา / สนามสอบ:</strong> ______________________________</div>
        <div><strong>เริ่มใช้เมื่อวันที่:</strong> _______ / _______ / _____________</div>
      </div>
    </div>

    <div style="text-align:center;font-size:9.5pt;color:#64748b;border-top:1px solid #e2e8f0;padding-top:4mm;">
      AnswerCheck • วางกระดาษให้เห็นกรอบสี่เหลี่ยมดำทั้ง 4 มุมเมื่อสแกนตรวจคำตอบ
    </div>
  </section>`;
}

export function OmrPrintModal({
  open,
  onClose,
  config,
  customizable = false,
}: OmrPrintModalProps) {
  const [options, setOptions] = useState<OmrPrintOptions>(DEFAULT_OMR_PRINT_OPTIONS);
  const [numQuestions, setNumQuestions] = useState(config.numQuestions);
  const [choices, setChoices] = useState<string[]>(config.choices);
  const [copies, setCopies] = useState(1);
  const [includeCover, setIncludeCover] = useState(true);

  useEffect(() => {
    if (open) {
      setNumQuestions(config.numQuestions);
      setChoices(config.choices);
      setCopies(1);
    }
  }, [open, config.numQuestions, config.choices]);

  const effectiveConfig: OmrSheetConfig = useMemo(
    () => ({
      ...config,
      subjectName: customizable
        ? `กระดาษคำตอบกลาง ${numQuestions} ข้อ`
        : config.subjectName,
      numQuestions: Math.max(1, Math.min(100, Number(numQuestions) || 30)),
      choices,
    }),
    [config, customizable, numQuestions, choices]
  );

  const dims = useMemo(() => getPageDimensionsMm(options), [options]);
  const svgMarkup = useMemo(
    () => renderOmrDocumentSvg(effectiveConfig, options),
    [effectiveConfig, options]
  );

  if (!open) return null;

  const isCanonicalScan = options.preset === 'a4_full' && options.orientation === 'portrait';
  const totalSets = options.preset === 'a4_half_2up' ? copies * 2 : copies;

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
    const safeTitle = `กระดาษคำตอบ OMR — ${effectiveConfig.subjectName}`.replace(/[<>]/g, '');

    const coverHtml =
      copies > 1 && includeCover
        ? renderBookletCoverHtml(effectiveConfig, dims, copies, options.preset === 'a4_half_2up')
        : '';

    const pagesHtml = Array.from({ length: copies }, (_, idx) => {
      const isLast = idx === copies - 1;
      return `<div class="page" style="${isLast ? '' : 'page-break-after:always;'}">${svgMarkup}</div>`;
    }).join('\n');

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
    .page {
      width: ${dims.w}mm;
      height: ${dims.h}mm;
      overflow: hidden;
    }
    svg {
      display: block;
      width: ${dims.w}mm;
      height: ${dims.h}mm;
    }
  </style>
</head>
<body>
  ${coverHtml}
  ${pagesHtml}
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
    a.download = `AnswerCheck-OMR-${options.preset}-${options.orientation}-${effectiveConfig.numQuestions}Q.svg`;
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
              {customizable ? 'ตั้งค่าและดาวน์โหลดกระดาษคำตอบส่วนกลาง' : 'ปริ้นกระดาษคำตอบ OMR'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
              {effectiveConfig.subjectName} • {effectiveConfig.numQuestions} ข้อ • {dims.label}
              {copies > 1 ? ` • รวมเป็นเล่ม ${totalSets} ชุด` : ''}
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

        {/* Studio Controls */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115] space-y-2.5 shrink-0 max-h-[38dvh] overflow-y-auto">
          {/* Custom Question Count & Choice Format (when opened from Universal Customizer) */}
          {customizable && (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-black/[0.06] dark:border-white/[0.07]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">จำนวนข้อ:</span>
                {[20, 30, 50, 100].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNumQuestions(n)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-xs font-bold font-mono tabular-nums border ${
                      numQuestions === n
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={100}
                  aria-label="กำหนดจำนวนข้อเอง"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                  className="w-16 min-h-[32px] px-2 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-mono font-bold text-center tabular-nums"
                />
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 mr-0.5">ตัวเลือก:</span>
                {CHOICE_PRESETS.map((p) => {
                  const active = choices.join(',') === p.choices.join(',');
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setChoices(p.choices)}
                      className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold border ${
                        active
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                          : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Paper Size Presets */}
          <div className="grid grid-cols-3 gap-2">
            {PAPER_PRESETS.map((preset) => {
              const active = options.preset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`p-2 sm:p-2.5 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                      : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36] hover:border-blue-400'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    {preset.id === 'a4_half_2up' ? (
                      <Scissors className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">{preset.label}</span>
                  </div>
                  <div
                    className={`text-[10px] sm:text-[11px] mt-0.5 truncate ${
                      active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {preset.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Orientation + Single Sheet vs Booklet Mode */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
                {(
                  [
                    ['portrait', 'แนวตั้ง'],
                    ['landscape', 'แนวนอน'],
                  ] as const
                ).map(([orient, label]) => (
                  <button
                    key={orient}
                    type="button"
                    onClick={() => setOptions((prev) => ({ ...prev, orientation: orient }))}
                    className={`min-h-[30px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                      options.orientation === orient
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Single Sheet vs Booklet Copies Selector */}
              <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
                <BookOpen className="w-3.5 h-3.5 text-slate-400 ml-1.5 shrink-0" />
                {BOOKLET_COPIES.map((b) => (
                  <button
                    key={b.count}
                    type="button"
                    onClick={() => setCopies(b.count)}
                    className={`min-h-[30px] px-2 rounded-lg text-[11px] font-semibold transition-colors ${
                      copies === b.count
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D212B]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {copies > 1 && (
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeCover}
                    onChange={(e) => setIncludeCover(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-600"
                  />
                  <span>มีหน้าปกเล่ม</span>
                </label>
              )}
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={options.showStudentInfo}
                  onChange={(e) =>
                    setOptions((prev) => ({ ...prev, showStudentInfo: e.target.checked }))
                  }
                  className="w-4 h-4 rounded accent-[#2563EB]"
                />
                <span>ช่องชื่อ &amp; คะแนน</span>
              </label>
            </div>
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
            {copies > 1
              ? `โหมดรวมเล่ม PDF ${totalSets} ชุด${includeCover ? ' พร้อมหน้าปก' : ''} • เลือกบันทึกเป็น PDF ในหน้าต่างปริ้น`
              : isCanonicalScan
                ? 'โหมด A4 แนวตั้ง รองรับกล้องสแกนอัตโนมัติ • ตั้งค่า Scale 100%'
                : 'โหมดประหยัดกระดาษและพับครึ่ง • สั่งปริ้นหรือบันทึกเป็น PDF ได้ทันที'}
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
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold"
            >
              <Printer className="w-4 h-4" />
              <span>{copies > 1 ? `ดาวน์โหลดเล่ม PDF (${copies} แผ่น)` : 'สั่งปริ้น / บันทึก PDF'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
