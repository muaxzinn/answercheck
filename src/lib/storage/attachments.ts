export type AttachmentProvider = 'gdrive' | 'dropbox' | 'pdf' | 'web' | 'local';

export type NormalizeLinkResult =
  | {
      ok: true;
      url: string;
      embedUrl: string;
      provider: Exclude<AttachmentProvider, 'local'>;
      suggestedName: string;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Safely validates and normalizes user-provided external study links
 * (Google Drive, Dropbox, direct PDF, or web pages) for Split-Screen preview.
 * Strictly allows http/https only to prevent javascript:/data:/file: XSS.
 */
export function normalizeExternalStudyLink(rawUrl: string): NormalizeLinkResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: 'กรุณาวางลิงก์ไฟล์ข้อสอบก่อน' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'รูปแบบลิงก์ไม่ถูกต้อง (ต้องขึ้นต้นด้วย https://)' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'รองรับเฉพาะลิงก์ https:// หรือ http:// เท่านั้น' };
  }

  const host = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname;

  // 1. Google Drive: /file/d/{id}/view, /open?id={id}, /uc?id={id}
  if (host === 'drive.google.com' || host.endsWith('.drive.google.com')) {
    const fileMatch = pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const idParam = parsed.searchParams.get('id');
    const fileId = fileMatch?.[1] || idParam;
    if (fileId) {
      return {
        ok: true,
        url: trimmed,
        embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
        provider: 'gdrive',
        suggestedName: 'ไฟล์จาก Google Drive',
      };
    }
    return {
      ok: true,
      url: trimmed,
      embedUrl: trimmed,
      provider: 'gdrive',
      suggestedName: 'ลิงก์ Google Drive',
    };
  }

  // 2. Google Docs / Slides / Sheets
  if (host === 'docs.google.com') {
    const previewUrl = trimmed.replace(/\/(edit|view)(\?.*)?$/i, '/preview');
    return {
      ok: true,
      url: trimmed,
      embedUrl: previewUrl,
      provider: 'gdrive',
      suggestedName: 'เอกสารจาก Google Docs',
    };
  }

  // 3. Dropbox share links -> raw=1
  if (host === 'dropbox.com' || host.endsWith('.dropbox.com')) {
    const u = new URL(trimmed);
    u.searchParams.delete('dl');
    u.searchParams.set('raw', '1');
    const fileName = decodeURIComponent(pathname.split('/').pop() || 'ไฟล์จาก Dropbox');
    return {
      ok: true,
      url: trimmed,
      embedUrl: u.toString(),
      provider: 'dropbox',
      suggestedName: fileName,
    };
  }

  // 4. Direct PDF link
  if (pathname.toLowerCase().endsWith('.pdf')) {
    const fileName = decodeURIComponent(pathname.split('/').pop() || 'ไฟล์ข้อสอบ PDF');
    return {
      ok: true,
      url: trimmed,
      embedUrl: trimmed,
      provider: 'pdf',
      suggestedName: fileName,
    };
  }

  // 5. Generic Web Page / Cloud link
  return {
    ok: true,
    url: trimmed,
    embedUrl: trimmed,
    provider: 'web',
    suggestedName: host.replace(/^www\./, ''),
  };
}

// ============================================================================
// Private Local IndexedDB Blob Storage (100% Client-side, Zero Server Upload)
// ============================================================================

const BLOB_DB_NAME = 'answercheck_blobs_v1';
const BLOB_STORE = 'files';

interface StoredBlobRecord {
  id: string;
  name: string;
  mimeType: string;
  blob: Blob;
  updatedAt: number;
}

function openBlobDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(BLOB_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BLOB_STORE)) {
        db.createObjectStore(BLOB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalBlob(id: string, file: File): Promise<void> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;
  const db = await openBlobDb();
  const record: StoredBlobRecord = {
    id,
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
    blob: file,
    updatedAt: Date.now(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(BLOB_STORE, 'readwrite');
    tx.objectStore(BLOB_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadLocalBlob(id: string): Promise<StoredBlobRecord | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return null;
  try {
    const db = await openBlobDb();
    return await new Promise<StoredBlobRecord | null>((resolve, reject) => {
      const tx = db.transaction(BLOB_STORE, 'readonly');
      const req = tx.objectStore(BLOB_STORE).get(id);
      req.onsuccess = () => resolve((req.result as StoredBlobRecord | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteLocalBlob(id: string): Promise<void> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;
  try {
    const db = await openBlobDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(BLOB_STORE, 'readwrite');
      tx.objectStore(BLOB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}
