import { describe, expect, it } from 'vitest';
import {
  createCatalogBook,
  deleteCatalogBook,
  listCatalogBooks,
  updateCatalogBook,
} from '@/lib/server/catalog';
import { createLocalSqliteAdapter } from '@/lib/server/db';
import { seedStarterCatalogBooks } from '@/lib/server/starter-books';
import {
  findMissingKeyNumbers,
  formatAnswerKeyAsText,
  parseBulkAnswerKey,
  syncCatalogBookToLocalDB,
} from '@/lib/storage/catalog-sync';
import { createEmptyDB } from '@/lib/storage/db';

describe('Central Book Catalog CRUD, Bulk Key Parser & Non-Destructive Sync', () => {
  it('parses bulk answer keys in space-separated, numbered, compact, and verbose Thai textbook formats', () => {
    const th = ['ก', 'ข', 'ค', 'ง'];
    expect(parseBulkAnswerKey('ก ข ค ง ก', th, 5)).toEqual({
      1: 'ก',
      2: 'ข',
      3: 'ค',
      4: 'ง',
      5: 'ก',
    });

    expect(parseBulkAnswerKey('1:ข 2.ค 3)ง 4-ก', th, 4)).toEqual({
      1: 'ข',
      2: 'ค',
      3: 'ง',
      4: 'ก',
    });

    const en = ['A', 'B', 'C', 'D'];
    expect(parseBulkAnswerKey('abcdba', en, 6)).toEqual({
      1: 'A',
      2: 'B',
      3: 'C',
      4: 'D',
      5: 'B',
      6: 'A',
    });

    const verbose = 'ข้อ 1 ตอบ ข เพราะแทนค่าสมการ\nข้อที่ 2 เฉลย (ง) ดูสูตรหน้า 15\n3. ตอบ ก';
    expect(parseBulkAnswerKey(verbose, th, 4)).toEqual({
      1: 'ข',
      2: 'ง',
      3: 'ก',
    });

    expect(findMissingKeyNumbers({ 1: 'ข', 3: 'ก' }, 4)).toEqual([2, 4]);
    expect(formatAnswerKeyAsText({ 1: 'ก', 3: 'ค' }, 3)).toBe('1:ก 3:ค');
  });

  it('creates, versions, updates, and filters published catalog books in D1/SQLite', async () => {
    const db = await createLocalSqliteAdapter(':memory:');

    const book = await createCatalogBook(db, {
      title: 'ฟิสิกส์ขนมหวาน เล่ม 1',
      subjectCategory: 'ฟิสิกส์',
      publisher: 'อ.อำพล',
      edition: 'พิมพ์ครั้งที่ 5',
      coverAccent: 'sky',
      published: true,
      chapters: [
        {
          title: 'บทที่ 1 การเคลื่อนที่แนวตรง',
          numQuestions: 5,
          choices: ['ก', 'ข', 'ค', 'ง'],
          answerKey: { 1: 'ก', 2: 'ข', 3: 'ค' },
        },
      ],
    });

    expect(book.version).toBe(1);
    expect(book.chapters).toHaveLength(1);

    const ch1Id = book.chapters[0].id;
    const updated = await updateCatalogBook(db, book.id, {
      title: 'ฟิสิกส์ขนมหวาน เล่ม 1 (ฉบับปรับปรุง)',
      subjectCategory: 'ฟิสิกส์',
      publisher: 'อ.อำพล',
      coverAccent: 'sky',
      published: true,
      chapters: [
        {
          id: ch1Id,
          title: 'บทที่ 1 การเคลื่อนที่แนวตรง',
          numQuestions: 5,
          choices: ['ก', 'ข', 'ค', 'ง'],
          answerKey: { 1: 'ก', 2: 'ง', 3: 'ค' },
        },
        {
          title: 'บทที่ 2 แรงและกฎการเคลื่อนที่',
          numQuestions: 10,
          choices: ['ก', 'ข', 'ค', 'ง'],
          answerKey: { 1: 'ข' },
        },
      ],
    });

    expect(updated?.version).toBe(2);
    expect(updated?.chapters).toHaveLength(2);
    expect(updated?.chapters[0].id).toBe(ch1Id);

    const draft = await createCatalogBook(db, {
      title: 'Draft Book',
      subjectCategory: 'เคมี',
      published: false,
      chapters: [{ title: 'บท 1', numQuestions: 10, choices: ['ก', 'ข', 'ค', 'ง'] }],
    });

    const pubList = await listCatalogBooks(db, { publishedOnly: true });
    const allList = await listCatalogBooks(db, { publishedOnly: false });
    expect(pubList).toHaveLength(1);
    expect(allList).toHaveLength(2);

    await deleteCatalogBook(db, draft.id);
    expect((await listCatalogBooks(db, { publishedOnly: false })).length).toBe(1);
  });

  it('syncs catalog updates into student local cache WITHOUT losing existing student answers or notes', async () => {
    const sqlDb = await createLocalSqliteAdapter(':memory:');
    const v1 = await createCatalogBook(sqlDb, {
      title: 'A-Level คณิต 1',
      subjectCategory: 'คณิตศาสตร์',
      coverAccent: 'indigo',
      published: true,
      chapters: [
        {
          title: 'ชุดที่ 1',
          numQuestions: 3,
          choices: ['ก', 'ข', 'ค', 'ง'],
          answerKey: { 1: 'ก', 2: 'ข', 3: 'ค' },
        },
      ],
    });

    const local0 = createEmptyDB();
    const firstSync = syncCatalogBookToLocalDB(local0, v1);
    expect(firstSync.action).toBe('added');

    const localAfterStudy = structuredClone(firstSync.db);
    const ch = localAfterStudy.subjects[0].chapters[0];
    ch.questions[0].answer = 'ก';
    ch.questions[1].answer = 'ง';
    ch.questions[1].flagged = true;
    ch.scratchpad = 'สูตรสำคัญ: v = u + at';
    ch.attachment = {
      kind: 'external_link',
      name: 'My Exam Drive PDF',
      url: 'https://drive.google.com/file/d/abc123/view',
      embedUrl: 'https://drive.google.com/file/d/abc123/preview',
      provider: 'gdrive',
      updatedAt: 123456,
    };

    const v2 = (await updateCatalogBook(sqlDb, v1.id, {
      title: 'A-Level คณิต 1',
      subjectCategory: 'คณิตศาสตร์',
      coverAccent: 'indigo',
      published: true,
      chapters: [
        {
          id: v1.chapters[0].id,
          title: 'ชุดที่ 1',
          numQuestions: 3,
          choices: ['ก', 'ข', 'ค', 'ง'],
          answerKey: { 1: 'ก', 2: 'ง', 3: 'ค' },
        },
        {
          title: 'ชุดที่ 2',
          numQuestions: 5,
          choices: ['ก', 'ข', 'ค', 'ง'],
          answerKey: { 1: 'ค' },
        },
      ],
    }))!;

    const secondSync = syncCatalogBookToLocalDB(localAfterStudy, v2);
    expect(secondSync.action).toBe('updated');
    expect(secondSync.addedChapters).toBe(1);

    const mergedCh1 = secondSync.db.subjects[0].chapters[0];
    expect(mergedCh1.questions[0].answer).toBe('ก');
    expect(mergedCh1.questions[1].answer).toBe('ง');
    expect(mergedCh1.questions[1].flagged).toBe(true);
    expect(mergedCh1.scratchpad).toBe('สูตรสำคัญ: v = u + at');
    expect(mergedCh1.questions[1].grade).toBe('correct');
    expect(mergedCh1.attachment?.embedUrl).toBe('https://drive.google.com/file/d/abc123/preview');
  });

  it('seeds official Thai exam hub books with real TCAS69 answer keys and removes legacy placeholders', async () => {
    const db = await createLocalSqliteAdapter(':memory:');
    // Simulate legacy placeholder book
    await createCatalogBook(db, {
      title: 'แนวข้อสอบ A-Level คณิตศาสตร์ประยุกต์ 1 (โครงสร้างมาตรฐาน ทปอ.)',
      subjectCategory: 'คณิตศาสตร์',
      chapters: [{ title: 'ชุด 1', numQuestions: 30, choices: ['1', '2', '3', '4', '5'] }],
    });

    const first = await seedStarterCatalogBooks(db);
    expect(first.removedLegacyCount).toBe(1);
    expect(first.addedCount).toBe(7);
    expect(first.skippedCount).toBe(0);

    const books = await listCatalogBooks(db, { publishedOnly: true });
    expect(books).toHaveLength(7);
    const sciBook = books.find((b) => b.title.includes('สายวิทย์-คณิต'));
    expect(sciBook?.sourceUrl).toBe('https://www.mytcas.com/answers-t69/');
    expect(sciBook?.sourceType).toBe('official_pdf');
    expect(sciBook?.chapters[0].answerKey[1]).toBe('3');
    expect(Object.keys(sciBook?.chapters[0].answerKey || {}).length).toBe(25);

    const second = await seedStarterCatalogBooks(db);
    expect(second.addedCount).toBe(0);
    expect(second.skippedCount).toBe(7);
  });
});
