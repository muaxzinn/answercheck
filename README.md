# AnswerCheck

กระดาษคำตอบไฮบริดสำหรับนักเรียนฝึกทำโจทย์จากหนังสือ — กดฝนบนจอในแอปก็ได้ หรือปริ้นกระดาษ OMR ขนาด A4 ออกมาฝนแล้วถ่ายรูปสแกนคำตอบกลับเข้าแอปได้ทันที พร้อมระบบตั้งเฉลยครั้งเดียวเพื่อตรวจและซ่อมข้อที่ผิดอัตโนมัติ

- **Production URL**: https://answercheck.muaxzinn.workers.dev
- **Admin Console**: https://answercheck.muaxzinn.workers.dev/admin

## Features

- **100% Browser Cache (Local-First)**: ข้อมูลวิชา, บทเรียน, คำตอบ, เฉลย, ประวัติคะแนน และกระดาษทดเก็บใน IndexedDB/localStorage ฝั่งเครื่องผู้ใช้ทั้งหมด รองรับ Export/Import Backup JSON
- **Hybrid Digital + OMR Print & Scan (Pure TypeScript)**:
  - ปริ้นกระดาษคำตอบ OMR ขนาด A4 (1–100 ข้อ, 2–5 ตัวเลือก ก–จ / A–E / 1–4)
  - สแกนด้วยกล้องสดหรืออัปโหลดรูปภาพ ประมวลผลฝั่ง Client 100% (Adaptive Integral-Image Binarization → 4-Corner Fiducial Detection → 8-DOF Homography → Bubble Darkness Scoring)
- **Smart Answer Key & Retake**: ตั้งเฉลยครั้งเดียวต่อบท ระบบตรวจให้คะแนนอัตโนมัติและเก็บเฉลยไว้ใช้ทุกครั้งที่กดทำใหม่หรือซ่อมเฉพาะข้อที่ผิด
- **Study Helpers (Mobile Bottom Sheet / Tablet Docked Side Pane)**: จับเวลาสอบ, เครื่องคิดเลขวิทยาศาสตร์ (safe parser), แปลงหน่วยฟิสิกส์/เคมี, กระดาษทด
- **Hybrid Access Key Gate + 4-Tab Admin Console**:
  - รองรับคีย์แบบ Single-Device (1 เครื่อง), Multi-Device (กำหนดจำนวน), Unlimited
  - รองรับวันหมดอายุแบบ ถาวร, กำหนดวันที่ตายตัว, หรือนับวัน/ปีจากวันเปิดใช้ครั้งแรก
  - ควบคุมฟีเจอร์แบบ Real-time ผ่าน **Cloudflare Flagship** + Admin Override

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Edge Runtime**: Cloudflare Workers (`@opennextjs/cloudflare`)
- **Database**: Cloudflare D1 (SQLite) — Local Dev uses Wrangler D1 emulator / Node `node:sqlite`
- **Feature Flags**: Cloudflare Flagship Worker Binding (`env.FLAGSHIP`)
- **Testing**: Vitest (`tests/*.test.ts`)

## Local Development

```bash
pnpm install
pnpm db:migrate:local
pnpm dev
```

- App: `http://localhost:3000`
- Admin: `http://localhost:3000/admin` (Local default password in `.dev.vars`: `admin1234`)

## Testing & Verification

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Production Deployment (Cloudflare Workers + D1 + Flagship)

```bash
pnpm db:migrate:remote
pnpm cf:deploy
```
