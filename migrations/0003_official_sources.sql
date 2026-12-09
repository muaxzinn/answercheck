-- Add official source link metadata to Central Book Catalog (books & chapters)

ALTER TABLE catalog_books ADD COLUMN source_url TEXT NOT NULL DEFAULT '';
ALTER TABLE catalog_books ADD COLUMN source_type TEXT NOT NULL DEFAULT 'official_portal';
ALTER TABLE catalog_books ADD COLUMN source_label TEXT NOT NULL DEFAULT '';

ALTER TABLE catalog_chapters ADD COLUMN source_url TEXT NOT NULL DEFAULT '';
ALTER TABLE catalog_chapters ADD COLUMN source_type TEXT NOT NULL DEFAULT '';
ALTER TABLE catalog_chapters ADD COLUMN source_label TEXT NOT NULL DEFAULT '';
