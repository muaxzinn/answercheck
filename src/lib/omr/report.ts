import { getChapterStats } from '@/lib/storage/db';
import type { Chapter, Subject } from '@/types/domain';

function esc(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openPrintableScoreReport(
  subject: Subject,
  chapter: Chapter,
  elapsedSec = 0
): void {
  if (typeof window === 'undefined') return;
  const st = getChapterStats(chapter);
  const wrongList = chapter.questions.filter((q) => q.grade === 'wrong');
  const flaggedList = chapter.questions.filter((q) => q.flagged);
  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  const avgSec = st.answered > 0 && elapsedSec > 0 ? Math.round(elapsedSec / st.answered) : 0;

  const rowsHtml = chapter.questions
    .map((q) => {
      const key = chapter.answerKey?.[q.num] || '—';
      const statusText =
        q.grade === 'correct' ? 'ถูก' : q.grade === 'wrong' ? 'ผิด' : 'ยังไม่ตรวจ';
      const statusColor =
        q.grade === 'correct' ? '#059669' : q.grade === 'wrong' ? '#e11d48' : '#64748b';
      return `<tr>
        <td style="font-weight:700;">${q.num}</td>
        <td>${esc(q.answer || '—')}</td>
        <td>${esc(key)}</td>
        <td style="font-weight:700;color:${statusColor};">${statusText}${q.flagged ? ' (ปักธง)' : ''}</td>
      </tr>`;
    })
    .join('');

  const win = window.open('', '_blank', 'width=900,height=1100');
  if (!win) return;
  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>ใบสรุปผลคะแนน — ${esc(subject.name)} (${esc(chapter.name)})</title>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    body { font-family: 'IBM Plex Sans Thai', sans-serif; color: #18181b; margin: 0; line-height: 1.55; }
    .header { border-bottom: 2px solid #18181b; padding-bottom: 10px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-end; }
    .title { font-size: 20px; font-weight: 700; margin: 0; }
    .sub { font-size: 13px; color: #52525b; margin: 4px 0 0; }
    .score-box { text-align: right; }
    .score-big { font-size: 28px; font-weight: 700; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
    .stat { border: 1px solid #e4e4e7; border-radius: 8px; padding: 10px 12px; }
    .stat-label { font-size: 11px; color: #71717a; }
    .stat-val { font-size: 17px; font-weight: 700; margin-top: 2px; }
    .box { border: 1px solid #e4e4e7; border-radius: 8px; padding: 12px 14px; margin-bottom: 18px; background: #fafafa; }
    .box-title { font-size: 13px; font-weight: 700; margin: 0 0 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border-bottom: 1px solid #e4e4e7; padding: 6px 8px; text-align: left; }
    th { background: #f4f4f5; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="title">${esc(chapter.name)}</h1>
      <p class="sub">วิชา / หนังสือ: ${esc(subject.name)} • พิมพ์เมื่อ ${new Date().toLocaleString('th-TH')}</p>
    </div>
    <div class="score-box">
      <div class="score-big">${st.correct} / ${st.total}</div>
      <div class="sub">ความแม่นยำ ${st.accuracy ?? 0}%</div>
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat"><div class="stat-label">ตอบแล้ว</div><div class="stat-val">${st.answered}/${st.total} ข้อ</div></div>
    <div class="stat"><div class="stat-label">ตอบถูก / ผิด</div><div class="stat-val">${st.correct} / ${st.wrong}</div></div>
    <div class="stat"><div class="stat-label">เวลาที่ใช้</div><div class="stat-val">${elapsedSec > 0 ? `${mins} นาที ${secs} วิ` : '—'}</div></div>
    <div class="stat"><div class="stat-label">เฉลี่ยต่อข้อ</div><div class="stat-val">${avgSec > 0 ? `${avgSec} วินาที` : '—'}</div></div>
  </div>

  <div class="box">
    <h2 class="box-title">รายการข้อที่ผิดต้องกลับไปซ่อม (${wrongList.length} ข้อ)</h2>
    <div style="font-size:12px;">
      ${wrongList.length ? wrongList.map((q) => `ข้อ ${q.num} (ตอบ ${esc(q.answer || '—')} → เฉลย ${esc(chapter.answerKey?.[q.num] || '—')})`).join('  •  ') : 'ไม่มีข้อผิด ยอดเยี่ยมมาก!'}
    </div>
    ${flaggedList.length ? `<div style="font-size:12px;margin-top:6px;color:#b45309;">ข้อที่ปักธงทบทวน: ${flaggedList.map((q) => `ข้อ ${q.num}`).join(', ')}</div>` : ''}
  </div>

  ${chapter.scratchpad.trim() ? `<div class="box"><h2 class="box-title">บันทึกกระดาษทด / สูตรประจำบท</h2><pre style="margin:0;font-family:inherit;font-size:12px;white-space:pre-wrap;">${esc(chapter.scratchpad)}</pre></div>` : ''}

  <table>
    <thead>
      <tr><th style="width:60px;">ข้อ</th><th>คำตอบของคุณ</th><th>เฉลย</th><th>ผลการตรวจ</th></tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <script>
    window.onload = function () { setTimeout(function () { window.print(); }, 250); };
  </script>
</body>
</html>`);
  win.document.close();
}
