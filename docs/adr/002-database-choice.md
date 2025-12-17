# ADR 002: Database - SQLite

**Status:** Accepted
**Date:** 2024-12-17

## Context

We needed a database to store markdown documents with the following requirements:
- Simple self-hosted deployment
- Full-text search capability
- No external dependencies if possible
- Easy backup and migration

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| **SQLite** | Zero config, single file, built-in FTS | Single writer, limited concurrency |
| **PostgreSQL** | Powerful FTS, high concurrency | Requires separate server/container |
| **MySQL/MariaDB** | Familiar, widely used | Requires separate server, weaker FTS |
| **MongoDB** | Flexible schema, good for documents | Overkill, requires separate server |
| **Filesystem** | Simplest, git-friendly | No search, harder to query |

## Decision

We chose **SQLite** with **better-sqlite3** driver because:

1. **Zero configuration**: Database is created automatically on first run
2. **Single file**: Easy backup (`cp markdown.db backup.db`)
3. **FTS5**: Built-in full-text search with ranking
4. **Performance**: Synchronous better-sqlite3 is faster than async alternatives
5. **Portability**: Move the `.db` file anywhere

## Consequences

### Positive
- No database server to manage
- Deployment is just copying files
- Backup is trivial (copy one file)
- WAL mode provides good read concurrency
- FTS5 provides fast search with snippets

### Negative
- Single writer at a time (fine for this use case)
- Not suitable for high-write concurrent scenarios
- Would need migration if scaling to multiple servers
- Native compilation required (handled in Dockerfile)

## Implementation Details

```javascript
// WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// FTS5 virtual table for search
CREATE VIRTUAL TABLE documents_fts USING fts5(title, content);
```

## Future Considerations

If scaling beyond a single server is needed, migrate to PostgreSQL:
1. Export data with `.dump` or custom script
2. Change database.js to use `pg` package
3. Update SQL syntax for PostgreSQL
