import { describe, expect, it } from 'vitest';
import {
  DEFAULT_UNIVERSAL_OMR_TEMPLATES,
  parseUniversalOmrTemplates,
  universalTemplateToSheetConfig,
} from '@/lib/omr/universal-presets';
import { renderOmrDocumentSvg } from '@/lib/omr/layout';

describe('Universal OMR Answer Sheet Presets', () => {
  it('falls back to default universal templates when D1 value is empty or invalid', () => {
    expect(parseUniversalOmrTemplates(null)).toEqual(DEFAULT_UNIVERSAL_OMR_TEMPLATES);
    expect(parseUniversalOmrTemplates('not-json')).toEqual(DEFAULT_UNIVERSAL_OMR_TEMPLATES);
  });

  it('parses valid Admin-configured templates and renders valid Sarabun OMR PDFs', () => {
    const custom = [
      {
        id: 'uni-40-5',
        title: 'กระดาษคำตอบกลาง 40 ข้อ',
        subtitle: 'ใช้ได้กับทุกวิชา',
        numQuestions: 40,
        choices: ['1', '2', '3', '4', '5'],
        badge: 'แนะนำ',
        active: true,
      },
    ];
    const parsed = parseUniversalOmrTemplates(JSON.stringify(custom));
    expect(parsed).toHaveLength(1);
    const cfg = universalTemplateToSheetConfig(parsed[0]);
    const svg = renderOmrDocumentSvg(cfg);
    expect(svg).toContain('Sarabun');
    expect(svg).toContain('กระดาษคำตอบกลาง 40 ข้อ');
  });
});
