'use client';

import { useState } from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  HelpCircle,
  Keyboard,
  Printer,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import type { AccentPalette } from '@/components/theme';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
  theme: AccentPalette;
  onLoadSampleChapter: () => void;
}

type GuideTab = 'workflow' | 'omr' | 'automations' | 'faq';

export function GuideModal({
  open,
  onClose,
  theme,
  onLoadSampleChapter,
}: GuideModalProps) {
  const [tab, setTab] = useState<GuideTab>('workflow');

  if (!open) return null;

  const tabs: Array<{ id: GuideTab; label: string; icon: typeof BookOpen }> = [
    { id: 'workflow', label: 'วิธีใช้งาน 4 ขั้น', icon: BookOpen },
    { id: 'omr', label: 'ปริ้น & สแกน OMR', icon: Camera },
    { id: 'automations', label: 'ระบบอัตโนมัติ', icon: Zap },
    { id: 'faq', label: 'คำถามพบบ่อย', icon: HelpCircle },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="คู่มือการใช้งาน AnswerCheck"
      className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center sm:p-4"
    >
      <div className="bg-white dark:bg-[#13161D] border-t sm:border border-black/[0.08] dark:border-white/[0.08] rounded-t-2xl sm:rounded-2xl w-full max-w-2xl h-[90dvh] sm:h-auto sm:max-h-[88dvh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold">คู่มือการใช้งาน & ระบบอัตโนมัติ</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              วิธีฝึกทำโจทย์จากหนังสือควบคู่กับกระดาษคำตอบดิจิทัลและระบบสแกน OMR
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดคู่มือ"
            className="w-10 h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1C202B] flex items-center justify-center text-slate-500 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Pills */}
        <div className="px-5 py-3 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                  active
                    ? theme.solid
                    : 'bg-[#F0F0EC] dark:bg-[#1C202B] text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm leading-relaxed pb-safe">
          {tab === 'workflow' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F5F5F3] dark:bg-[#1A1E28] border border-black/[0.06] dark:border-white/[0.07] space-y-1.5">
                <div className="font-bold text-sm">แนวคิดหลักของ AnswerCheck</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  คุณเปิดอ่านโจทย์จาก <strong>หนังสือหรือชีทกระดาษเล่มเดิม</strong> แล้วใช้แอปนี้เป็นกระดาษคำตอบอัจฉริยะ — จะกดฝนบนจอก็ได้ หรือปริ้นกระดาษ A4 ออกมาฝนจริงแล้วเอากล้องส่องตรวจคะแนนก็ได้ โดยไม่ต้องจดใส่เศษกระดาษและไม่ต้องนั่งตรวจซ้ำเองทุกรอบ
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    step: '1',
                    title: 'เลือกหนังสือจากคลังกลาง หรือสร้างชุดข้อสอบเอง',
                    desc: 'หากหนังสือที่คุณอ่านมีอยู่ในแท็บ "หนังสือ" (คลังกลาง) กดเพิ่มเข้าคลังได้ทันทีพร้อมสารบัญและเฉลยครบทุกบท หรือกดปุ่ม "+ / กล้อง" ตรงกลางเพื่อสร้างจากเทมเพลตข้อสอบมาตรฐาน (A-Level, TGAT, ก.พ., TOEIC)',
                  },
                  {
                    step: '2',
                    title: 'เลือกโหมดทำข้อสอบ: กดบนจอ หรือ ปริ้นกระดาษ OMR',
                    desc: 'หากฝึกทำบนมือถือ/แท็บเล็ต แตะฝนวงกลมได้เลย (มีโหมดตัดช้อยส์ ปักธง เครื่องคิดเลขวิทย์ และจับเวลา) หากอยากซ้อมฟีลห้องสอบจริง กดปุ่ม "ปริ้น OMR" เพื่อพิมพ์กระดาษคำตอบขนาด A4 ออกมาฝนด้วยดินสอ 2B',
                  },
                  {
                    step: '3',
                    title: 'ตั้งเฉลยล่วงหน้า 1 ครั้ง แล้วส่องกล้องสแกนอัตโนมัติ',
                    desc: 'ก่อนสแกน OMR ให้ตรวจว่าบทนั้นมีเฉลยแล้ว (พิมพ์วางรวดเดียวได้ เช่น "ก ข ค ง..." หรือก๊อปจากท้ายเล่ม) จากนั้นเปิดกล้องส่องให้เห็นกรอบดำ 4 มุม กล้องจะล็อกมุมและถ่ายตรวจคะแนนให้อัตโนมัติโดยไม่ต้องกดชัตเตอร์',
                  },
                  {
                    step: '4',
                    title: 'ดูสถิติจุดอ่อน และกด "ซ่อมเฉพาะข้อที่ผิด"',
                    desc: 'เมื่อตรวจเสร็จ ระบบจะบันทึกคะแนนและแยกข้อที่ผิดไว้ในคลัง เวลากลับมาทบทวน กดปุ่ม "ซ่อมเฉพาะข้อที่ผิด" ระบบจะล้างเฉพาะข้อที่เคยผิดและใช้เฉลยเดิมตรวจซ้ำให้อัตโนมัติทันที ไม่ต้องกรอกเฉลยใหม่',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-3.5 p-3.5 rounded-xl border border-black/[0.06] dark:border-white/[0.07]"
                  >
                    <div
                      className={`w-7 h-7 rounded-lg ${theme.solid} flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 tabular-nums`}
                    >
                      {item.step}
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-sm">{item.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    อยากลองทดสอบทุกฟีเจอร์ใน 10 วินาทีไหม?
                  </div>
                  <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                    โหลดชุดข้อสอบตัวอย่าง 10 ข้อที่มีเฉลยและข้อผิดจำลองไว้พร้อมทดสอบทั้งสแกน OMR และซ่อมข้อผิด
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onLoadSampleChapter();
                    onClose();
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>โหลดชุดทดลอง</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'omr' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Printer className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>เทคนิคการสั่งปริ้นกระดาษ OMR (A4)</span>
                </h3>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-5">
                  <li>
                    เลือกขนาดกระดาษ <strong>A4 แนวตั้ง (Portrait)</strong> และตั้งค่า Scale เป็น{' '}
                    <strong>100% (Actual Size / ขนาดจริง)</strong> เพื่อให้สัดส่วนวงกลมคมชัดที่สุด
                  </li>
                  <li>
                    ปิดตัวเลือก <strong>Headers and footers</strong> ในหน้าต่างสั่งปริ้นของเบราว์เซอร์ เพื่อไม่ให้ตัวหนังสือขอบกระดาษไปใกล้กรอบสี่เหลี่ยมดำ 4 มุม
                  </li>
                  <li>
                    ใช้กระดาษขาวธรรมดา 70–80 แกรม พิมพ์ขาว-ดำ (Monochrome) ได้ทันที รองรับตั้งแต่ 1 ถึง 100 ข้อในแผ่นเดียว
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.07]">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Camera className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>วิธีฝนและส่องกล้องสแกนให้แม่นยำ 100%</span>
                </h3>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-5">
                  <li>
                    <strong>การฝน:</strong> ใช้ดินสอ 2B ขึ้นไป หรือปากกาดำ/น้ำเงินเข้ม ฝนทึบเต็มวงกลม (หลีกเลี่ยงการขีดกากบาทหรือติ๊กถูกบางๆ นอกวง)
                  </li>
                  <li>
                    <strong>การลบแก้:</strong> หากใช้ดินสอแล้วต้องการเปลี่ยนข้อ ให้ลบวงเดิมให้สะอาดที่สุด เพื่อไม่ให้ระบบแจ้งเตือนสถานะ &quot;ไม่ชัด&quot; (ฝนซ้ำ 2 ช้อยส์)
                  </li>
                  <li>
                    <strong>ห้ามขีดทับมุมดำ 4 มุม:</strong> สี่เหลี่ยมทึบสีดำทั้ง 4 มุมคือจุดอ้างอิง Homography สำหรับดัดภาพเอียงอัตโนมัติ ห้ามพับหรือขีดเขียนทับเด็ดขาด
                  </li>
                  <li>
                    <strong>การถ่ายสแกนอัตโนมัติ:</strong> วางกระดาษบนโต๊ะเรียบที่มีแสงสว่างสม่ำเสมอ ส่องกล้องให้เห็นครบทั้ง 4 มุม พอกรอบเปลี่ยนเป็นสีเขียวและนับครบ 3/3 กล้องจะถ่ายและตรวจคะแนนให้เองทันที
                  </li>
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F5F5F3] dark:bg-[#1A1E28] text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <div className="font-bold text-[#18181B] dark:text-white">
                  ยังไม่ได้ปริ้นกระดาษแต่อยากลองสแกน?
                </div>
                <p>
                  ในหน้าต่างสแกน OMR มีปุ่ม <strong>&quot;ทดลองกระดาษตัวอย่าง&quot;</strong> ซึ่งจะสร้างภาพกระดาษที่ฝนแล้วขึ้นมาทดสอบระบบประมวลผลภาพและตรวจคะแนนให้ดูสดๆ บนเครื่องครับ
                </p>
              </div>
            </div>
          )}

          {tab === 'automations' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>ระบบอัตโนมัติที่ทำงานให้คุณเบื้องหลัง</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {[
                    {
                      title: 'เลื่อนข้อถัดไปอัตโนมัติ (Auto-Advance)',
                      desc: 'เมื่อแตะเลือกช้อยส์เสร็จ ระบบเลื่อนโฟกัสไปยังข้อถัดไปที่ยังไม่ได้ตอบให้อัตโนมัติ ลดการปัดหน้าจอบนมือถือ',
                    },
                    {
                      title: 'เริ่มจับเวลาอัตโนมัติ (Auto-Timer)',
                      desc: 'เริ่มเดินเวลาสอบทันทีที่คุณฝนคำตอบข้อแรกของบท พร้อมคำนวณความเร็วเฉลี่ย (วินาทีต่อข้อ)',
                    },
                    {
                      title: 'ซิงก์คลังหนังสือกลางอัตโนมัติ',
                      desc: 'เมื่อผู้ดูแลระบบเพิ่มบทใหม่หรือแก้คำผิดในเฉลย ระบบอัปเดตเข้าคลังของคุณอัตโนมัติโดยไม่ทับคำตอบเดิม',
                    },
                    {
                      title: 'ตัวแกะเฉลยท้ายเล่มอัจฉริยะ',
                      desc: 'วางข้อความเฉลยได้ทุกรูปแบบ ทั้ง "ก ข ค ง", "1:ก 2:ข", "ABCD" หรือก๊อปข้อความที่มีคำว่า "ข้อ 1 ตอบ ข" ปนอยู่',
                    },
                    {
                      title: 'ล็อก 4 มุมถ่ายสแกนอัตโนมัติ',
                      desc: 'ไม่ต้องกดปุ่มชัตเตอร์เอง ลดอาการมือสั่นตอนกดถ่าย และแสดงคะแนนสดก่อนกดยืนยัน',
                    },
                    {
                      title: 'เป้าหมายรายวัน & เตือนสำรองข้อมูล',
                      desc: 'นับจำนวนข้อที่ทำในแต่ละวันและวันต่อเนื่อง (Streak) พร้อมเตือนเมื่อควรส่งออกไฟล์ Backup JSON',
                    },
                  ].map((a) => (
                    <div
                      key={a.title}
                      className="p-3.5 rounded-xl bg-[#F5F5F3] dark:bg-[#1A1E28] border border-black/[0.06] dark:border-white/[0.07] space-y-1"
                    >
                      <div className="font-bold text-[#18181B] dark:text-white">{a.title}</div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{a.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.07]">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>คีย์ลัดสำหรับแท็บเล็ตต่อคีย์บอร์ด & คอมพิวเตอร์</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {[
                    ['1 – 5 / A – E', 'เลือกช้อยส์ข้อที่โฟกัส'],
                    ['↑ / ↓', 'เลื่อนข้อขึ้น / ลง'],
                    ['F', 'ปักธง / ถอนธงข้อนั้น'],
                    ['Backspace', 'ล้างคำตอบข้อนั้น'],
                  ].map(([k, d]) => (
                    <div
                      key={k}
                      className="p-2.5 rounded-xl border border-black/[0.07] dark:border-white/[0.08] space-y-1"
                    >
                      <div className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {k}
                      </div>
                      <div className="text-[11px] text-slate-500">{d}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'faq' && (
            <div className="space-y-3 text-xs">
              {[
                {
                  q: 'ทำไมต้องใส่เฉลยล่วงหน้าก่อนสแกนกระดาษคำตอบ OMR?',
                  a: 'เพื่อให้ทันทีที่กล้องสแกนกระดาษเสร็จ ระบบสามารถตรวจถูก/ผิด คำนวณคะแนน บันทึกประวัติ และคัดแยกข้อผิดเข้าคลังซ่อมได้ทันทีในขั้นตอนเดียว และรอบต่อไปที่คุณกลับมาทำซ้ำก็ไม่ต้องกรอกเฉลยใหม่อีกเลย',
                },
                {
                  q: 'ข้อมูลคำตอบของฉันถูกเก็บไว้ที่ไหน ปลอดภัยไหม?',
                  a: 'ข้อมูลวิชา คำตอบ เฉลย กระดาษทด และสถิติทั้งหมดถูกเก็บไว้ในแคชของเบราว์เซอร์บนเครื่องคุณ 100% (IndexedDB + localStorage) ไม่มีการส่งคำตอบของคุณขึ้นเซิร์ฟเวอร์ จึงทำงานได้เร็วมากและเป็นส่วนตัวสูงสุด',
                },
                {
                  q: 'ถ้าล้างแคชเบราว์เซอร์หรือเปลี่ยนเครื่องต้องทำอย่างไร?',
                  a: 'ไปที่แท็บ "ตั้งค่า" แล้วกด "ส่งออกไฟล์สำรองข้อมูล (JSON)" เก็บไว้ในเครื่องหรือคลาวด์ส่วนตัว เมื่อเปลี่ยนเครื่องสามารถกด "นำเข้าไฟล์สำรองข้อมูล" เพื่อกู้คืนทุกวิชาและประวัติคะแนนกลับมาได้ครบ 100%',
                },
                {
                  q: 'ถ้าแอดมินอัปเดตหนังสือในคลังกลาง คำตอบที่ฉันทำค้างไว้จะหายไหม?',
                  a: 'ไม่หายแน่นอนครับ ระบบใช้ Non-Destructive Sync คือดึงเฉพาะบทที่เพิ่มใหม่และอัปเดตเฉลยที่แก้ไขเท่านั้น ส่วนคำตอบ ธงที่ปักไว้ และโน้ตกระดาษทดเดิมของคุณจะอยู่ครบทุกข้อ',
                },
              ].map((item) => (
                <div
                  key={item.q}
                  className="p-4 rounded-xl bg-[#F5F5F3] dark:bg-[#1A1E28] border border-black/[0.06] dark:border-white/[0.07] space-y-1.5"
                >
                  <div className="font-bold text-sm text-[#18181B] dark:text-white flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item.q}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-6">
                    {item.a}
                  </p>
                </div>
              ))}

              <div className="p-3.5 rounded-xl border border-black/[0.06] dark:border-white/[0.07] flex items-center gap-2.5 text-slate-500">
                <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>
                  คุณสามารถเปิด/ปิดระบบอัตโนมัติแต่ละตัวได้ตามถนัดในหน้า <strong>ตั้งค่า</strong>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
