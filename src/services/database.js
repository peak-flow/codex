import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(__dirname, '../../data/markdown.db');

const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    rendered_html TEXT,
    is_public INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_documents_slug ON documents(slug);
  CREATE INDEX IF NOT EXISTS idx_documents_created ON documents(created_at);
`);

// Create FTS table if not exists
try {
  db.exec(`
    CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts5(
      title,
      content,
      content='documents',
      content_rowid='id'
    );
  `);
} catch (e) {
  // FTS table may already exist
}

// Triggers to keep FTS in sync
db.exec(`
  CREATE TRIGGER IF NOT EXISTS documents_ai AFTER INSERT ON documents BEGIN
    INSERT INTO documents_fts(rowid, title, content) VALUES (new.id, new.title, new.content);
  END;

  CREATE TRIGGER IF NOT EXISTS documents_ad AFTER DELETE ON documents BEGIN
    INSERT INTO documents_fts(documents_fts, rowid, title, content) VALUES('delete', old.id, old.title, old.content);
  END;

  CREATE TRIGGER IF NOT EXISTS documents_au AFTER UPDATE ON documents BEGIN
    INSERT INTO documents_fts(documents_fts, rowid, title, content) VALUES('delete', old.id, old.title, old.content);
    INSERT INTO documents_fts(rowid, title, content) VALUES (new.id, new.title, new.content);
  END;
`);

// Prepared statements
const stmts = {
  insert: db.prepare(`
    INSERT INTO documents (slug, title, content, rendered_html)
    VALUES (@slug, @title, @content, @rendered_html)
  `),

  getBySlug: db.prepare(`
    SELECT * FROM documents WHERE slug = ?
  `),

  getById: db.prepare(`
    SELECT * FROM documents WHERE id = ?
  `),

  update: db.prepare(`
    UPDATE documents
    SET title = @title, content = @content, rendered_html = @rendered_html, updated_at = datetime('now')
    WHERE slug = @slug
  `),

  delete: db.prepare(`
    DELETE FROM documents WHERE slug = ?
  `),

  listAll: db.prepare(`
    SELECT id, slug, title, is_public, created_at, updated_at
    FROM documents
    ORDER BY updated_at DESC
  `),

  listPublic: db.prepare(`
    SELECT id, slug, title, created_at, updated_at
    FROM documents
    WHERE is_public = 1
    ORDER BY updated_at DESC
  `),

  search: db.prepare(`
    SELECT d.id, d.slug, d.title, d.created_at, d.updated_at,
           snippet(documents_fts, 1, '<mark>', '</mark>', '...', 32) as snippet
    FROM documents_fts
    JOIN documents d ON d.id = documents_fts.rowid
    WHERE documents_fts MATCH ?
    ORDER BY rank
    LIMIT 50
  `),

  slugExists: db.prepare(`
    SELECT 1 FROM documents WHERE slug = ?
  `)
};

export const documentDb = {
  create({ slug, title, content, rendered_html }) {
    const result = stmts.insert.run({ slug, title, content, rendered_html });
    return stmts.getById.get(result.lastInsertRowid);
  },

  getBySlug(slug) {
    return stmts.getBySlug.get(slug);
  },

  update({ slug, title, content, rendered_html }) {
    stmts.update.run({ slug, title, content, rendered_html });
    return stmts.getBySlug.get(slug);
  },

  delete(slug) {
    return stmts.delete.run(slug);
  },

  list(publicOnly = true) {
    return publicOnly ? stmts.listPublic.all() : stmts.listAll.all();
  },

  search(query) {
    // Escape special FTS characters and add prefix matching
    const escaped = query.replace(/['"]/g, '').trim();
    if (!escaped) return [];
    const ftsQuery = escaped.split(/\s+/).map(term => `"${term}"*`).join(' ');
    try {
      return stmts.search.all(ftsQuery);
    } catch (e) {
      return [];
    }
  },

  slugExists(slug) {
    return !!stmts.slugExists.get(slug);
  }
};

export default db;
