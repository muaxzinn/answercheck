import { describe, expect, it } from 'vitest';
import { normalizeExternalStudyLink } from '@/lib/storage/attachments';
import { getOfficialSourceMeta } from '@/lib/catalog/source-meta';

describe('Hybrid Study Attachment URL Normalization & Official Source Metadata', () => {
  it('converts Google Drive file view links to embeddable preview URLs', () => {
    const res = normalizeExternalStudyLink(
      'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing'
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.provider).toBe('gdrive');
      expect(res.embedUrl).toBe(
        'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/preview'
      );
    }
  });

  it('converts Google Drive open?id= links to preview URLs', () => {
    const res = normalizeExternalStudyLink(
      'https://drive.google.com/open?id=998877665544332211'
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.provider).toBe('gdrive');
      expect(res.embedUrl).toBe('https://drive.google.com/file/d/998877665544332211/preview');
    }
  });

  it('normalizes Dropbox share links and detects direct PDF URLs', () => {
    const dbx = normalizeExternalStudyLink(
      'https://www.dropbox.com/s/xyz123/exam.pdf?dl=0'
    );
    expect(dbx.ok).toBe(true);
    if (dbx.ok) {
      expect(dbx.provider).toBe('dropbox');
      expect(dbx.embedUrl).toContain('raw=1');
    }

    const pdf = normalizeExternalStudyLink('https://example.org/files/sample-exam.pdf');
    expect(pdf.ok).toBe(true);
    if (pdf.ok) {
      expect(pdf.provider).toBe('pdf');
      expect(pdf.embedUrl).toBe('https://example.org/files/sample-exam.pdf');
    }
  });

  it('rejects unsafe javascript: and non-http(s) URLs', () => {
    const xss = normalizeExternalStudyLink('javascript:alert(1)');
    expect(xss.ok).toBe(false);

    const fileProto = normalizeExternalStudyLink('file:///etc/passwd');
    expect(fileProto.ok).toBe(false);
  });

  it('returns clear Thai labels for each official link type', () => {
    expect(getOfficialSourceMeta('official_pdf').shortLabel).toContain('PDF');
    expect(getOfficialSourceMeta('official_portal').shortLabel).toContain('คลังข้อสอบ');
    expect(getOfficialSourceMeta('official_blueprint').shortLabel).toContain('Blueprint');
    expect(getOfficialSourceMeta('official_online_test').shortLabel).toContain('ออนไลน์');
  });
});
