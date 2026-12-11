'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  LayoutList,
  Printer,
  Scissors,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  computeSaddleStitchImposition,
  DEFAULT_BOOKLET_COVER_OPTIONS,
  renderBookletSpreadSvg,
  renderSingleCoverSvg,
  type BookletBackCoverStyle,
  type BookletCoverOptions,
  type BookletCoverStyle,
} from '@/lib/omr/booklet';
import {
  DEFAULT_OMR_PRINT_OPTIONS,
  getPageDimensionsMm,
  inspectOmrBubbleSpec,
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

type StudioTab = 'paper' | 'header' | 'cover';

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
    desc: 'เส้นประแบ่งครึ่ง พับเข้าเล่ม A5 ได้',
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
  { label: '1–4', choices: ['1', '2', '3', '4'] },
  { label: '1–5', choices: ['1', '2', '3', '4', '5'] },
  { label: '1–3', choices: ['1', '2', '3'] },
  { label: 'ก–ง', choices: ['ก', 'ข', 'ค', 'ง'] },
  { label: 'ก–จ', choices: ['ก', 'ข', 'ค', 'ง', 'จ'] },
  { label: 'A–D', choices: ['A', 'B', 'C', 'D'] },
  { label: 'A–E', choices: ['A', 'B', 'C', 'D', 'E'] },
];

const BOOKLET_COPIES = [
  { count: 1, label: '1 แผ่นเดี่ยว' },
  { count: 2, label: 'เล่ม 2 แผ่น' },
  { count: 5, label: 'เล่ม 5 แผ่น' },
  { count: 10, label: 'เล่ม 10 แผ่น' },
];

const OMR_PREFS_STORAGE_KEY = 'answercheck_omr_prefs_v1';

interface SavedOmrPrefs {
  preset?: OmrPaperPreset;
  orientation?: OmrOrientation;
  showSubjectField?: boolean;
  subjectBlankLine?: boolean;
  showChapterField?: boolean;
  chapterBlankLine?: boolean;
  showStudentName?: boolean;
  showDateField?: boolean;
  showScoreBox?: boolean;
  showMarkingGuide?: boolean;
  customBubbleDiameterMm?: number;
  coverStyle?: BookletCoverStyle;
  backStyle?: BookletBackCoverStyle;
}

function loadSavedOmrPrefs(): SavedOmrPrefs | null {
  try {
    const raw = localStorage.getItem(OMR_PREFS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedOmrPrefs) : null;
  } catch {
    return null;
  }
}

const COVER_STYLES: Array<{ id: BookletCoverStyle; label: string; desc: string }> = [
  { id: 'blank', label: 'ว่างเปล่า', desc: 'หน้าขาวโล่ง ไม่มีข้อความ' },
  { id: 'minimal', label: 'เรียบ', desc: 'เฉพาะหัวข้อและจำนวนข้อ' },
  { id: 'standard', label: 'มาตรฐาน', desc: 'หัวข้อ + ช่องกรอกข้อมูล' },
  { id: 'none', label: 'ไม่มีปก', desc: 'เริ่มหน้า 1 ทันที' },
];

function stripCentralLabel(str: string, fallback: string): string {
  const cleaned = str.replace(/ส่วนกลาง|กลาง/g, '').replace(/\s+/g, ' ').trim();
  return cleaned || fallback;
}

export function OmrPrintModal({
  open,
  onClose,
  config,
  customizable = false,
}: OmrPrintModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('paper');
  const [options, setOptions] = useState<OmrPrintOptions>(() => ({
    ...DEFAULT_OMR_PRINT_OPTIONS,
    showSubjectField: true,
    subjectBlankLine: customizable,
    showChapterField: !customizable,
    chapterBlankLine: false,
    showStudentName: false,
    showDateField: false,
    showScoreBox: true,
    showMarkingGuide: true,
    customHeaderTitle: '',
  }));
  const [numQuestions, setNumQuestions] = useState(config.numQuestions);
  const [choices, setChoices] = useState<string[]>(config.choices);
  const [customChoiceOpen, setCustomChoiceOpen] = useState(false);
  const [customChoiceInput, setCustomChoiceInput] = useState(config.choices.join(', '));
  const [customSubjectText, setCustomSubjectText] = useState('');
  const [customChapterText, setCustomChapterText] = useState('');
  const [copies, setCopies] = useState(1);
  const [coverOpts, setCoverOpts] = useState<BookletCoverOptions>({
    ...DEFAULT_BOOKLET_COVER_OPTIONS,
    style: 'none',
    title: '',
  });
  const [customBubbleEnabled, setCustomBubbleEnabled] = useState(false);
  const [previewSpreadIdx, setPreviewSpreadIdx] = useState(0);

  useEffect(() => {
    if (open) {
      setActiveTab('paper');
      setNumQuestions(config.numQuestions);
      setChoices(config.choices);
      setCustomChoiceInput(config.choices.join(', '));
      setCustomChoiceOpen(false);
      setCustomSubjectText(
        customizable ? '' : stripCentralLabel(config.subjectName, '')
      );
      setCustomChapterText(
        customizable ? '' : stripCentralLabel(config.chapterName, '')
      );
      const saved = loadSavedOmrPrefs();
      setOptions({
        ...DEFAULT_OMR_PRINT_OPTIONS,
        preset: saved?.preset ?? DEFAULT_OMR_PRINT_OPTIONS.preset,
        orientation: saved?.orientation ?? DEFAULT_OMR_PRINT_OPTIONS.orientation,
        showSubjectField: saved?.showSubjectField ?? true,
        subjectBlankLine: saved?.subjectBlankLine ?? customizable,
        showChapterField: saved?.showChapterField ?? !customizable,
        chapterBlankLine: saved?.chapterBlankLine ?? false,
        showStudentName: saved?.showStudentName ?? false,
        showDateField: saved?.showDateField ?? false,
        showScoreBox: saved?.showScoreBox ?? true,
        showMarkingGuide: saved?.showMarkingGuide ?? true,
        customBubbleDiameterMm: saved?.customBubbleDiameterMm,
        customHeaderTitle: '',
      });
      setCoverOpts({
        ...DEFAULT_BOOKLET_COVER_OPTIONS,
        style: saved?.coverStyle ?? 'none',
        backStyle: saved?.backStyle ?? 'notes',
        title: '',
      });
      setCustomBubbleEnabled(typeof saved?.customBubbleDiameterMm === 'number');
      setCopies(1);
      setPreviewSpreadIdx(0);
    }
  }, [open, config.numQuestions, config.choices, config.subjectName, config.chapterName, customizable]);

  const effectiveConfig: OmrSheetConfig = useMemo(() => {
    const resolvedSubject =
      customSubjectText.trim() ||
      (customizable
        ? `กระดาษคำตอบ ${numQuestions} ข้อ`
        : stripCentralLabel(config.subjectName, `กระดาษคำตอบ ${numQuestions} ข้อ`));
    const resolvedChapter =
      customChapterText.trim() ||
      stripCentralLabel(config.chapterName, 'แบบปรนัยมาตรฐาน');

    return {
      ...config,
      subjectName: resolvedSubject,
      chapterName: resolvedChapter,
      numQuestions: Math.max(1, Math.min(100, Number(numQuestions) || 30)),
      choices,
    };
  }, [config, customizable, numQuestions, choices, customSubjectText, customChapterText]);

  // Adobe Saddle-Stitch Booklet mode activates whenever A4 Half-Fold 2-up + >1 physical sheet
  const isSaddleBooklet = options.preset === 'a4_half_2up' && copies > 1;

  const effectiveOptions: OmrPrintOptions = useMemo(
    () => (isSaddleBooklet ? { ...options, orientation: 'landscape' } : options),
    [options, isSaddleBooklet]
  );

  const dims = useMemo(() => getPageDimensionsMm(effectiveOptions), [effectiveOptions]);
  const bubbleSpec = useMemo(
    () => inspectOmrBubbleSpec(effectiveConfig, effectiveOptions),
    [effectiveConfig, effectiveOptions]
  );

  const bookletSheets = useMemo(
    () => (isSaddleBooklet ? computeSaddleStitchImposition(copies) : []),
    [isSaddleBooklet, copies]
  );
  const totalBookletPages = copies * 4;
  const allSpreads = useMemo(
    () => bookletSheets.flatMap((s) => [s.front, s.back]),
    [bookletSheets]
  );

  const safeSpreadIdx = Math.min(previewSpreadIdx, Math.max(0, allSpreads.length - 1));
  const currentSpread = allSpreads[safeSpreadIdx];

  const sheetSvg = useMemo(
    () => renderOmrDocumentSvg(effectiveConfig, effectiveOptions),
    [effectiveConfig, effectiveOptions]
  );

  const singleCoverSvg = useMemo(
    () =>
      !isSaddleBooklet && coverOpts.style !== 'none'
        ? renderSingleCoverSvg(effectiveConfig, dims, copies, coverOpts)
        : null,
    [isSaddleBooklet, coverOpts, effectiveConfig, dims, copies]
  );

  const previewSvg = useMemo(() => {
    if (isSaddleBooklet && currentSpread) {
      return renderBookletSpreadSvg(
        effectiveConfig,
        effectiveOptions,
        currentSpread,
        totalBookletPages,
        coverOpts
      );
    }
    if (activeTab === 'cover' && singleCoverSvg) {
      return singleCoverSvg;
    }
    return sheetSvg;
  }, [isSaddleBooklet, currentSpread, effectiveConfig, effectiveOptions, totalBookletPages, coverOpts, activeTab, singleCoverSvg, sheetSvg]);

  useEffect(() => {
    if (!open) return;
    try {
      const toSave: SavedOmrPrefs = {
        preset: options.preset,
        orientation: options.orientation,
        showSubjectField: options.showSubjectField,
        subjectBlankLine: options.subjectBlankLine,
        showChapterField: options.showChapterField,
        chapterBlankLine: options.chapterBlankLine,
        showStudentName: options.showStudentName,
        showDateField: options.showDateField,
        showScoreBox: options.showScoreBox,
        showMarkingGuide: options.showMarkingGuide,
        customBubbleDiameterMm: options.customBubbleDiameterMm,
        coverStyle: coverOpts.style,
        backStyle: coverOpts.backStyle,
      };
      localStorage.setItem(OMR_PREFS_STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // ignore storage quota errors
    }
  }, [open, options, coverOpts.style, coverOpts.backStyle]);

  if (!open) return null;

  const isCanonicalScan =
    effectiveOptions.preset === 'a4_full' && effectiveOptions.orientation === 'portrait';

  const handleSwitchTab = (tab: StudioTab) => {
    setActiveTab(tab);
    if (isSaddleBooklet) {
      if (tab === 'cover') {
        setPreviewSpreadIdx(0); // Sheet 1 Front = Back Cover | Front Cover
      } else if (tab === 'header' && safeSpreadIdx === 0 && coverOpts.style !== 'none' && allSpreads.length > 1) {
        setPreviewSpreadIdx(1); // Jump to Sheet 1 Back so user sees answer sheet header live
      }
    }
  };

  const handleSelectPreset = (preset: OmrPaperPreset) => {
    const meta = PAPER_PRESETS.find((p) => p.id === preset);
    setOptions((prev) => ({
      ...prev,
      preset,
      orientation: meta?.defaultOrientation ?? prev.orientation,
    }));
    setPreviewSpreadIdx(0);
  };

  const applyHeaderQuickPreset = (mode: 'subject_score' | 'full' | 'minimal') => {
    if (mode === 'subject_score') {
      setOptions((prev) => ({
        ...prev,
        showSubjectField: true,
        showChapterField: false,
        showStudentName: false,
        showDateField: false,
        showScoreBox: true,
        showMarkingGuide: false,
      }));
    } else if (mode === 'full') {
      setOptions((prev) => ({
        ...prev,
        showSubjectField: true,
        showChapterField: true,
        showStudentName: true,
        showDateField: true,
        showScoreBox: true,
        showMarkingGuide: true,
      }));
    } else {
      setOptions((prev) => ({
        ...prev,
        showSubjectField: false,
        showChapterField: false,
        showStudentName: false,
        showDateField: false,
        showScoreBox: true,
        showMarkingGuide: false,
      }));
    }
  };

  const openPrintDocument = (titleSuffix: string, pagesHtml: string) => {
    const win = window.open('', '_blank', 'width=960,height=1100');
    if (!win) return;
    const safeTitle = `${effectiveConfig.subjectName} — ${titleSuffix}`.replace(/[<>]/g, '');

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
  ${pagesHtml}
  <script>
    (function () {
      var done = false;
      function trigger() {
        if (done) return;
        done = true;
        setTimeout(function () { window.print(); }, 200);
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

  const handlePrintBookletSide = (mode: 'front' | 'back' | 'duplex') => {
    const targetSpreads =
      mode === 'front'
        ? bookletSheets.map((s) => s.front)
        : mode === 'back'
          ? bookletSheets.map((s) => s.back)
          : allSpreads;

    const pagesHtml = targetSpreads
      .map((sp, idx) => {
        const svg = renderBookletSpreadSvg(
          effectiveConfig,
          effectiveOptions,
          sp,
          totalBookletPages,
          coverOpts
        );
        const isLast = idx === targetSpreads.length - 1;
        return `<div class="page" style="${isLast ? '' : 'page-break-after:always;'}">${svg}</div>`;
      })
      .join('\n');

    const suffix =
      mode === 'front'
        ? `ไฟล์ 1 ด้านหน้า (${copies} แผ่น)`
        : mode === 'back'
          ? `ไฟล์ 2 ด้านหลัง (${copies} แผ่น)`
          : `เข้าเล่ม 2 หน้าอัตโนมัติ (${totalBookletPages} หน้า A5)`;
    openPrintDocument(suffix, pagesHtml);
  };

  const handlePrintStandard = () => {
    const coverHtml =
      singleCoverSvg
        ? `<div class="page" style="page-break-after:always;">${singleCoverSvg}</div>\n`
        : '';
    const pagesHtml = Array.from({ length: copies }, (_, idx) => {
      const isLast = idx === copies - 1;
      return `<div class="page" style="${isLast ? '' : 'page-break-after:always;'}">${sheetSvg}</div>`;
    }).join('\n');
    openPrintDocument(
      copies > 1 ? `เล่ม ${copies} แผ่น` : coverHtml ? '1 แผ่น + หน้าปก' : '1 แผ่น',
      coverHtml + pagesHtml
    );
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([previewSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AnswerCheck-OMR-${effectiveOptions.preset}-${effectiveOptions.orientation}-${effectiveConfig.numQuestions}Q.svg`;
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
      <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-2xl sm:rounded-2xl w-full max-w-4xl h-[94dvh] max-h-[calc(100dvh-env(safe-area-inset-top,0px)-0.75rem)] sm:h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base font-bold truncate">
              {customizable ? 'ตั้งค่าและดาวน์โหลดกระดาษคำตอบ PDF' : 'ปริ้นกระดาษคำตอบ OMR'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
              {effectiveConfig.numQuestions} ข้อ • วงฝน Ø {bubbleSpec.diameterMm} mm • แบ่ง{' '}
              {bubbleSpec.distribution.join('-')} • {dims.label}
              {isSaddleBooklet
                ? ` • เข้าเล่ม A5 ${totalBookletPages} หน้า (${copies} แผ่น)`
                : copies > 1
                  ? ` • รวม ${copies} แผ่น`
                  : ''}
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

        {/* 3-Tab Studio Switcher */}
        <div data-tour="print-tabs" className="px-4 sm:px-5 pt-2.5 pb-2 border-b border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920] flex items-center gap-1.5 shrink-0">
          {(
            [
              { id: 'paper', label: 'กระดาษ & ข้อสอบ', icon: FileText },
              { id: 'header', label: 'หัวกระดาษ', icon: LayoutList },
              { id: 'cover', label: 'หน้าปก', icon: BookOpen },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSwitchTab(t.id)}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'bg-[#F8F8F7] dark:bg-[#0F1115] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D212B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Studio Controls Body */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115] space-y-2.5 shrink-0 max-h-[38dvh] overflow-y-auto">
          {activeTab === 'paper' && (
            <>
              {customizable && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black/[0.06] dark:border-white/[0.07]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      จำนวนข้อ:
                    </span>
                    {[20, 30, 50, 100].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setNumQuestions(n)}
                        className={`min-h-[40px] px-2.5 rounded-lg text-xs font-bold font-mono tabular-nums border ${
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
                      onChange={(e) =>
                        setNumQuestions(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                      }
                      className="w-16 min-h-[40px] px-2 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-mono font-bold text-center tabular-nums"
                    />
                  </div>

                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 mr-0.5">
                      ตัวเลือก:
                    </span>
                    {CHOICE_PRESETS.map((p) => {
                      const active = !customChoiceOpen && choices.join(',') === p.choices.join(',');
                      return (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => {
                            setCustomChoiceOpen(false);
                            setChoices(p.choices);
                            setCustomChoiceInput(p.choices.join(', '));
                          }}
                          className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold border ${
                            active
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                              : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setCustomChoiceOpen((v) => !v)}
                      className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold border ${
                        customChoiceOpen
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                      }`}
                    >
                      กำหนดเอง
                    </button>
                    {customChoiceOpen && (
                      <input
                        type="text"
                        aria-label="กำหนดตัวเลือกเอง"
                        value={customChoiceInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomChoiceInput(val);
                          const parsed = val
                            .split(/[,\s]+/)
                            .map((item) => item.trim())
                            .filter(Boolean)
                            .slice(0, 5);
                          if (parsed.length >= 2) {
                            setChoices(parsed);
                          }
                        }}
                        placeholder="เช่น 1, 2, 3, 4 หรือ ถูก, ผิด"
                        className="w-40 min-h-[40px] px-2.5 rounded-lg bg-white dark:bg-[#161920] border border-[#2563EB] text-xs font-medium"
                      />
                    )}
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

              {/* Orientation + Single Sheet vs Booklet */}
              <div className="flex flex-wrap items-center gap-2">
                {!isSaddleBooklet && (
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
                        className={`min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                          options.orientation === orient
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400 ml-1.5 shrink-0" />
                  {BOOKLET_COPIES.map((b) => (
                    <button
                      key={b.count}
                      type="button"
                      onClick={() => {
                        setCopies(b.count);
                        setPreviewSpreadIdx(0);
                        if (b.count > 1 && coverOpts.style === 'none') {
                          setCoverOpts((prev) => ({ ...prev, style: 'standard' }));
                        }
                      }}
                      className={`min-h-[40px] px-2 rounded-lg text-[11px] font-semibold transition-colors ${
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

              {/* Bubble Diameter Standard Control: Auto 3.5–4.5 mm or Custom 3.2–4.6 mm */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  ขนาดวงฝน:
                </span>
                <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomBubbleEnabled(false);
                      setOptions((prev) => ({ ...prev, customBubbleDiameterMm: undefined }));
                    }}
                    className={`min-h-[38px] px-2.5 rounded-lg text-[11px] font-semibold ${
                      !customBubbleEnabled
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    อัตโนมัติ (3.5–4.5 mm)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomBubbleEnabled(true);
                      setOptions((prev) => ({
                        ...prev,
                        customBubbleDiameterMm: prev.customBubbleDiameterMm ?? bubbleSpec.diameterMm,
                      }));
                    }}
                    className={`min-h-[38px] px-2.5 rounded-lg text-[11px] font-semibold ${
                      customBubbleEnabled
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    กำหนดเอง
                  </button>
                </div>
                {customBubbleEnabled && (
                  <div className="inline-flex items-center gap-2">
                    <input
                      type="range"
                      min={3.2}
                      max={4.6}
                      step={0.1}
                      aria-label="ปรับขนาดเส้นผ่านศูนย์กลางวงฝน"
                      value={options.customBubbleDiameterMm ?? bubbleSpec.diameterMm}
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          customBubbleDiameterMm: Number(e.target.value),
                        }))
                      }
                      className="w-28 accent-[#2563EB]"
                    />
                    <span className="text-xs font-mono font-bold tabular-nums text-[#2563EB] dark:text-blue-400">
                      Ø {(options.customBubbleDiameterMm ?? bubbleSpec.diameterMm).toFixed(1)} mm
                    </span>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'header' && (
            <div className="space-y-2.5">
              {/* Quick 1-Tap Header Templates */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    รูปแบบเร็ว:
                  </span>
                  <button
                    type="button"
                    onClick={() => applyHeaderQuickPreset('subject_score')}
                    className="min-h-[38px] px-2.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-[#2563EB]"
                  >
                    วิชา + คะแนน
                  </button>
                  <button
                    type="button"
                    onClick={() => applyHeaderQuickPreset('full')}
                    className="min-h-[38px] px-2.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-[#2563EB]"
                  >
                    ครบทุกช่อง
                  </button>
                  <button
                    type="button"
                    onClick={() => applyHeaderQuickPreset('minimal')}
                    className="min-h-[38px] px-2.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-[#2563EB]"
                  >
                    เฉพาะคะแนน
                  </button>
                </div>
              </div>

              {/* 6 Independent Sheet Header Field Toggles */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['showSubjectField', 'วิชา'],
                    ['showChapterField', 'ชุดสอบ'],
                    ['showStudentName', 'ชื่อ–สกุล'],
                    ['showDateField', 'วันที่'],
                    ['showScoreBox', 'คะแนน'],
                    ['showMarkingGuide', 'คำแนะนำฝน'],
                  ] as const
                ).map(([key, label]) => {
                  const checked = Boolean(options[key]);
                  return (
                    <label
                      key={key}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-xl border text-xs font-semibold cursor-pointer select-none transition-colors ${
                        checked
                          ? 'bg-blue-50 dark:bg-blue-500/15 border-[#2563EB] text-[#2563EB] dark:text-blue-300'
                          : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setOptions((prev) => ({ ...prev, [key]: e.target.checked }))
                        }
                        className="w-3.5 h-3.5 rounded accent-[#2563EB]"
                      />
                      <span>{label}</span>
                    </label>
                  );
                })}
              </div>

              {/* Custom Subject & Chapter Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {options.showSubjectField && (
                  <div className="p-2 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        ช่องวิชาบนกระดาษ
                      </span>
                      <div className="inline-flex rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setOptions((prev) => ({ ...prev, subjectBlankLine: true }))}
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            options.subjectBlankLine
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          เว้นเส้นเขียนเอง
                        </button>
                        <button
                          type="button"
                          onClick={() => setOptions((prev) => ({ ...prev, subjectBlankLine: false }))}
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            !options.subjectBlankLine
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          พิมพ์ชื่อวิชา
                        </button>
                      </div>
                    </div>
                    {!options.subjectBlankLine && (
                      <input
                        type="text"
                        aria-label="กำหนดชื่อวิชาบนกระดาษคำตอบ"
                        value={customSubjectText}
                        onChange={(e) => setCustomSubjectText(e.target.value)}
                        placeholder="เช่น ฟิสิกส์, คณิตศาสตร์ประยุกต์ 1"
                        className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs"
                      />
                    )}
                  </div>
                )}

                {options.showChapterField && (
                  <div className="p-2 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        ช่องชุดสอบบนกระดาษ
                      </span>
                      <div className="inline-flex rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setOptions((prev) => ({ ...prev, chapterBlankLine: true }))}
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            options.chapterBlankLine
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          เว้นเส้นเขียนเอง
                        </button>
                        <button
                          type="button"
                          onClick={() => setOptions((prev) => ({ ...prev, chapterBlankLine: false }))}
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            !options.chapterBlankLine
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          พิมพ์ชื่อชุด
                        </button>
                      </div>
                    </div>
                    {!options.chapterBlankLine && (
                      <input
                        type="text"
                        aria-label="กำหนดชื่อชุดสอบบนกระดาษคำตอบ"
                        value={customChapterText}
                        onChange={(e) => setCustomChapterText(e.target.value)}
                        placeholder="เช่น ชุดที่ 1, บทที่ 3 กลศาสตร์"
                        className="w-full min-h-[40px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'cover' && (
            <div className="space-y-2.5">
                <>
                  {/* 4 Cover Style Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {COVER_STYLES.map((st) => {
                      const active = coverOpts.style === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            setCoverOpts((prev) => ({
                              ...prev,
                              style: st.id,
                              backStyle: st.id === 'blank' ? 'blank' : prev.backStyle,
                            }))
                          }
                          className={`p-2 rounded-xl border text-left transition-colors ${
                            active
                              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                              : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36] hover:border-blue-400'
                          }`}
                        >
                          <div className="text-xs font-bold">{st.label}</div>
                          <div
                            className={`text-[10px] mt-0.5 truncate ${
                              active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {st.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Cover Details & Back Cover Options */}
                  {coverOpts.style !== 'none' && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      {(coverOpts.style === 'standard' || coverOpts.style === 'minimal') && (
                        <input
                          type="text"
                          aria-label="กำหนดชื่อบนหน้าปก"
                          value={coverOpts.title ?? ''}
                          onChange={(e) =>
                            setCoverOpts((prev) => ({ ...prev, title: e.target.value }))
                          }
                          placeholder="พิมพ์ชื่อหน้าปกเอง เช่น สมุดฝึกทำข้อสอบฟิสิกส์"
                          className="flex-1 min-w-[200px] min-h-[42px] px-3 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs"
                        />
                      )}

                      {isSaddleBooklet && (
                        <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
                          <span className="text-[11px] font-bold text-slate-500 px-2">ปกหลัง:</span>
                          {(
                            [
                              ['blank', 'ว่างเปล่า'],
                              ['notes', 'เส้นโน้ต'],
                            ] as Array<[BookletBackCoverStyle, string]>
                          ).map(([bk, lbl]) => (
                            <button
                              key={bk}
                              type="button"
                              onClick={() =>
                                setCoverOpts((prev) => ({ ...prev, backStyle: bk }))
                              }
                              className={`min-h-[38px] px-2.5 rounded-lg text-[11px] font-semibold ${
                                coverOpts.backStyle === bk
                                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {coverOpts.style === 'standard' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        ช่องกรอกบนหน้าปก:
                      </span>
                      {(
                        [
                          ['showName', 'ชื่อ–สกุล'],
                          ['showSubject', 'วิชา / ชุดสอบ'],
                          ['showDate', 'วันที่เริ่มใช้'],
                        ] as const
                      ).map(([k, lbl]) => (
                        <label
                          key={k}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(coverOpts[k])}
                            onChange={(e) =>
                              setCoverOpts((prev) => ({ ...prev, [k]: e.target.checked }))
                            }
                            className="w-3.5 h-3.5 rounded accent-[#2563EB]"
                          />
                          <span>{lbl}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </>
            </div>
          )}

          {/* Saddle-Stitch Booklet Imposition Guide & Spread Stepper */}
          {isSaddleBooklet && currentSpread && (
            <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="text-emerald-900 dark:text-emerald-200 leading-snug">
                <strong>เข้าเล่มมุงหลังคาอัตโนมัติ:</strong> ปริ้น <strong>ด้านหน้า</strong> →
                กลับปึกตามขอบสั้น → ปริ้น <strong>ด้านหลัง</strong> แล้วพับครึ่งตามเส้นประ เลขหน้าเรียง 1–
                {totalBookletPages}
              </div>
              <div className="inline-flex items-center gap-1 bg-white dark:bg-[#13161D] border border-emerald-200 dark:border-emerald-500/30 rounded-lg p-0.5 shrink-0">
                <button
                  type="button"
                  disabled={safeSpreadIdx <= 0}
                  onClick={() => setPreviewSpreadIdx((i) => Math.max(0, i - 1))}
                  aria-label="แผ่นก่อนหน้า"
                  className="w-10 h-10 rounded flex items-center justify-center disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-[#1D212B]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-[11px] font-bold font-mono tabular-nums">
                  {currentSpread.label}
                </span>
                <button
                  type="button"
                  disabled={safeSpreadIdx >= allSpreads.length - 1}
                  onClick={() => setPreviewSpreadIdx((i) => Math.min(allSpreads.length - 1, i + 1))}
                  aria-label="แผ่นถัดไป"
                  className="w-10 h-10 rounded flex items-center justify-center disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-[#1D212B]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Physical-Aspect Paper Preview */}
        <div className="flex-1 min-h-0 overflow-auto overscroll-contain bg-[#EAEAE6] dark:bg-[#0B0D11] p-4 sm:p-5 flex items-start justify-center">
          <div
            className="bg-white border border-black/10 rounded shadow-lg w-full [&>svg]:w-full [&>svg]:h-full"
            style={{
              maxWidth: effectiveOptions.orientation === 'landscape' ? '760px' : '520px',
              aspectRatio: `${dims.w} / ${dims.h}`,
            }}
            dangerouslySetInnerHTML={{ __html: previewSvg }}
          />
        </div>

        {/* Footer Actions: 2-File Front/Back Split for Booklet OR Standard Single Print */}
        <div className="px-4 sm:px-5 py-3 border-t border-[#E5E5E0] dark:border-[#262B36] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-safe shrink-0">
          {isSaddleBooklet ? (
            <>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                เลือกแบ่ง 2 ไฟล์สำหรับเครื่องปริ้นทั่วไป หรือรวม 2 หน้าอัตโนมัติสำหรับเครื่อง Duplex
              </p>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handlePrintBookletSide('front')}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>1. ปริ้นด้านหน้า</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintBookletSide('back')}
                  className="min-h-[42px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>2. ปริ้นด้านหลัง</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintBookletSide('duplex')}
                  className="min-h-[42px] px-3 rounded-xl border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>รวม 2 หน้าอัตโนมัติ</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isCanonicalScan
                  ? 'โหมด A4 แนวตั้ง รองรับกล้องสแกนอัตโนมัติ • ตั้งค่า Scale 100%'
                  : 'ตั้งค่า Scale 100% และปิด Margin ตอนสั่งปริ้นหรือบันทึก PDF'}
              </p>
              <div data-tour="print-actions" className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-[#E5E5E0] dark:border-[#262B36] text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-[#1D212B]"
                >
                  <Download className="w-4 h-4" />
                  <span>โหลด SVG</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintStandard}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold"
                >
                  <Printer className="w-4 h-4" />
                  <span>
                    {copies > 1 ? `สั่งปริ้นเล่ม PDF (${copies} แผ่น)` : 'สั่งปริ้น / บันทึก PDF'}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
