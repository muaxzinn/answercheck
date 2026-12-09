'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  FileText,
  FolderUp,
  Image as ImageIcon,
  Link2,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AccentPalette } from '@/components/theme';
import { getOfficialSourceMeta } from '@/lib/catalog/source-meta';
import {
  deleteLocalBlob,
  loadLocalBlob,
  normalizeExternalStudyLink,
  saveLocalBlob,
} from '@/lib/storage/attachments';
import { uid } from '@/lib/storage/db';
import type { OfficialSourceType, UserStudyAttachment } from '@/types/domain';

interface StudySourcePaneProps {
  attachment?: UserStudyAttachment;
  officialUrl?: string;
  officialType?: OfficialSourceType;
  officialLabel?: string;
  theme: AccentPalette;
  onChangeAttachment: (next: UserStudyAttachment | undefined) => void;
  mobileTall?: boolean;
  onToggleMobileTall?: () => void;
  onClose: () => void;
  showToast: (msg: string) => void;
}

export function StudySourcePane({
  attachment,
  officialUrl,
  officialType,
  officialLabel,
  theme,
  onChangeAttachment,
  mobileTall,
  onToggleMobileTall,
  onClose,
  showToast,
}: StudySourcePaneProps) {
  const [uploadTab, setUploadTab] = useState<'file' | 'link'>('file');
  const [linkInput, setLinkInput] = useState('');
  const [linkNameInput, setLinkNameInput] = useState('');
  const [linkError, setLinkError] = useState('');
  const [blobObjectUrl, setBlobObjectUrl] = useState<string | null>(null);
  const [blobMissing, setBlobMissing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load local uploaded file blob from IndexedDB when attachment is a local_file
  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    if (attachment?.kind === 'local_file' && attachment.blobId) {
      setBlobMissing(false);
      loadLocalBlob(attachment.blobId).then((rec) => {
        if (!active) return;
        if (!rec) {
          setBlobObjectUrl(null);
          setBlobMissing(true);
          return;
        }
        createdUrl = URL.createObjectURL(rec.blob);
        setBlobObjectUrl(createdUrl);
      });
    } else {
      setBlobObjectUrl(null);
      setBlobMissing(false);
    }

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [attachment?.kind, attachment?.blobId]);

  const handleLocalFile = async (file: File) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImg = file.type.startsWith('image/');
    if (!isPdf && !isImg) {
      showToast('รองรับไฟล์ PDF หรือรูปภาพข้อสอบ (JPG, PNG, WebP) เท่านั้น');
      return;
    }

    // Clean up previous blob if replacing
    if (attachment?.kind === 'local_file' && attachment.blobId) {
      await deleteLocalBlob(attachment.blobId);
    }

    const blobId = uid('blob');
    await saveLocalBlob(blobId, file);
    onChangeAttachment({
      kind: 'local_file',
      name: file.name,
      mimeType: file.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
      blobId,
      provider: 'local',
      updatedAt: Date.now(),
    });
    showToast(`แนบไฟล์ "${file.name}" เปิดคู่กระดาษคำตอบแล้ว`);
  };

  const handleAttachLink = (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError('');
    const normalized = normalizeExternalStudyLink(linkInput);
    if (!normalized.ok) {
      setLinkError(normalized.error);
      return;
    }

    onChangeAttachment({
      kind: 'external_link',
      name: linkNameInput.trim() || normalized.suggestedName,
      url: normalized.url,
      embedUrl: normalized.embedUrl,
      provider: normalized.provider,
      updatedAt: Date.now(),
    });
    setLinkInput('');
    setLinkNameInput('');
    showToast('เชื่อมลิงก์เปิดคู่กระดาษคำตอบแล้ว');
  };

  const handleRemove = async () => {
    if (attachment?.kind === 'local_file' && attachment.blobId) {
      await deleteLocalBlob(attachment.blobId);
    }
    onChangeAttachment(undefined);
    showToast('นำไฟล์โจทย์ออกจากหน้าจอแล้ว');
  };

  const sourceMeta = officialUrl ? getOfficialSourceMeta(officialType) : null;
  const isImageBlob =
    attachment?.kind === 'local_file' && (attachment.mimeType || '').startsWith('image/');

  return (
    <div className="bg-white dark:bg-[#161920] border-b lg:border border-[#E5E5E0] dark:border-[#262B36] lg:rounded-xl flex flex-col overflow-hidden h-full lg:h-[calc(100dvh-88px)] lg:sticky lg:top-[72px]">
      {/* Pane Header */}
      <div className="px-3.5 py-2.5 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-2 bg-[#F8F8F7] dark:bg-[#0F1115]">
        <div className="flex items-center gap-2 min-w-0">
          {isImageBlob ? (
            <ImageIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          ) : (
            <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          )}
          <span className="text-xs font-bold truncate">
            {attachment ? attachment.name : 'เปิดไฟล์โจทย์คู่กระดาษคำตอบ (Split-Screen)'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onToggleMobileTall && (
            <button
              type="button"
              onClick={onToggleMobileTall}
              className="lg:hidden min-h-[32px] px-2 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920] text-[11px] font-semibold"
            >
              {mobileTall ? 'ย่อ 42%' : 'ขยาย 58%'}
            </button>
          )}
          {attachment?.kind === 'local_file' && blobObjectUrl && (
            <a
              href={blobObjectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[32px] px-2.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-[11px] font-semibold inline-flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" />
              <span>เต็มจอ</span>
            </a>
          )}
          {attachment?.kind === 'external_link' && attachment.url && (
            <a
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[32px] px-2.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-[11px] font-semibold inline-flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" />
              <span className="hidden sm:inline">แท็บใหม่</span>
            </a>
          )}
          {attachment && (
            <button
              type="button"
              onClick={handleRemove}
              title="เปลี่ยนหรือลบไฟล์โจทย์"
              className="min-h-[32px] px-2 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920] hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] font-semibold inline-flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span className="hidden sm:inline">เปลี่ยนไฟล์</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างโจทย์"
            className="w-8 h-8 rounded-lg hover:bg-slate-200/70 dark:hover:bg-[#1D212B] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Official Source Quick Link Strip (Never auto-loads copyrighted PDFs) */}
      {officialUrl && sourceMeta && (
        <div className="px-3.5 py-2 border-b border-[#E5E5E0] dark:border-[#262B36] bg-emerald-50/60 dark:bg-emerald-500/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 text-[11px]">
            <span className={`px-2 py-0.5 rounded border font-semibold shrink-0 ${sourceMeta.badgeClass}`}>
              {sourceMeta.shortLabel}
            </span>
            <span className="text-slate-600 dark:text-slate-300 truncate">
              {officialLabel || 'ดาวน์โหลดจากเว็บทางการแล้วนำไฟล์มาวางด้านล่าง'}
            </span>
          </div>
          <a
            href={officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[30px] px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
          >
            <span>เปิดเว็บทางการ</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {/* Main Viewer OR Uploader */}
      {attachment && !blobMissing ? (
        <div className="flex-1 min-h-0 bg-slate-100 dark:bg-[#0B0D11] relative overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch]">
          {attachment.kind === 'local_file' ? (
            blobObjectUrl ? (
              isImageBlob ? (
                <div className="p-3 flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={blobObjectUrl}
                    alt={attachment.name}
                    className="max-w-full h-auto rounded-lg shadow-sm"
                  />
                </div>
              ) : (
                <iframe
                  src={blobObjectUrl}
                  title={attachment.name}
                  className="w-full h-full border-0 bg-white"
                />
              )
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                กำลังเปิดไฟล์จากหน่วยความจำเครื่อง...
              </div>
            )
          ) : (
            <div className="w-full h-full flex flex-col">
              <iframe
                src={attachment.embedUrl || attachment.url}
                title={attachment.name}
                className="w-full flex-1 border-0 bg-white"
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                referrerPolicy="no-referrer"
              />
              <div className="px-3 py-1.5 bg-[#F8F8F7] dark:bg-[#0F1115] border-t border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="truncate">
                  {attachment.provider === 'gdrive'
                    ? 'โหมดพรีวิว Google Drive (ต้องตั้งค่าสิทธิ์ลิงก์เป็น "ทุกคนที่มีลิงก์ดูได้")'
                    : 'หากเว็บปลายทางไม่อนุญาตให้ฝังหน้าจอ สามารถกดเปิดแท็บใหม่ได้'}
                </span>
                {attachment.url && (
                  <a
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                  >
                    เปิดแท็บใหม่ ↗
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {blobMissing && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300">
              ไม่พบไฟล์เดิมในหน่วยความจำเครื่องนี้ (อาจเปิดจากอุปกรณ์อื่นหรือล้างแคชเบราว์เซอร์) กรุณาอัปโหลดไฟล์หรือวางลิงก์ใหม่อีกครั้ง
            </div>
          )}

          {/* Switcher: Upload File vs Paste Link */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
            <button
              type="button"
              onClick={() => setUploadTab('file')}
              className={`min-h-[38px] rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                uploadTab === 'file'
                  ? 'bg-white dark:bg-[#161920] shadow-sm text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>อัปโหลด PDF / รูป</span>
            </button>
            <button
              type="button"
              onClick={() => setUploadTab('link')}
              className={`min-h-[38px] rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                uploadTab === 'link'
                  ? 'bg-white dark:bg-[#161920] shadow-sm text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>วางลิงก์ Drive / PDF</span>
            </button>
          </div>

          {uploadTab === 'file' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handleLocalFile(f);
              }}
              className={`rounded-xl border-2 border-dashed p-6 text-center space-y-3 transition-colors ${
                dragging
                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10'
                  : 'border-[#D6D6D0] dark:border-[#2B3140] bg-[#F8F8F7]/60 dark:bg-[#0F1115]/60'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                <FolderUp className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold">ลากไฟล์ข้อสอบมาวาง หรือเลือกจากเครื่อง</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  รองรับไฟล์ <strong>PDF ข้อสอบ</strong> และรูปภาพโจทย์ (JPG / PNG / WebP)
                  <br />
                  ระบบจะเปิดอ่านคู่กับกระดาษคำตอบแบบ Split-Screen ทันที
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleLocalFile(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`min-h-[44px] px-5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 ${theme.btn}`}
              >
                <Upload className="w-4 h-4" />
                <span>เลือกไฟล์ PDF / รูปภาพจากเครื่อง</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleAttachLink} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  วางลิงก์ไฟล์ข้อสอบ (Google Drive, Dropbox, ลิงก์ PDF ตรง)
                </label>
                <input
                  type="url"
                  required
                  value={linkInput}
                  onChange={(e) => {
                    setLinkInput(e.target.value);
                    setLinkError('');
                  }}
                  placeholder="https://drive.google.com/file/d/.../view หรือ https://.../exam.pdf"
                  className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                />
                {linkError && <p className="text-xs text-rose-600 mt-1">{linkError}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  ชื่อไฟล์ที่แสดง (ไม่บังคับ)
                </label>
                <input
                  type="text"
                  value={linkNameInput}
                  onChange={(e) => setLinkNameInput(e.target.value)}
                  placeholder="เช่น ข้อสอบ A-Level อังกฤษ 69 (Drive ของฉัน)"
                  className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                />
              </div>

              <button
                type="submit"
                className={`w-full min-h-[44px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 ${theme.btn}`}
              >
                <Link2 className="w-4 h-4" />
                <span>เปิดลิงก์คู่กระดาษคำตอบ (Split-Screen)</span>
              </button>
            </form>
          )}

          {/* Privacy & Copyright Note */}
          <div className="p-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] flex items-start gap-2.5 text-[11px] text-slate-500 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-700 dark:text-slate-200">
                ปลอดภัยและไม่ละเมิดลิขสิทธิ์ 100%:
              </strong>{' '}
              ไฟล์ที่คุณอัปโหลดจะถูกเก็บไว้ในเบราว์เซอร์เครื่องคุณเท่านั้น (IndexedDB) ไม่มีการส่งขึ้นเซิร์ฟเวอร์
              ส่วนลิงก์ทางการด้านบนจะนำคุณไปยังเว็บไซต์เจ้าของข้อสอบโดยตรง
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
