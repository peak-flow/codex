# ADR 005: Storage Strategy - Database with Pre-rendering

**Status:** Accepted
**Date:** 2024-12-17

## Context

We needed to decide how to store markdown documents and whether to render on-demand or pre-render.

## Options Considered

### Storage Location

| Option | Pros | Cons |
|--------|------|------|
| **Database only** | Easy querying, atomic operations | No direct file editing |
| **Filesystem only** | Edit files directly, git-friendly | Harder to search, no metadata |
| **Filesystem + DB sync** | Best of both | Complex sync logic, potential conflicts |

### Rendering Strategy

| Option | Pros | Cons |
|--------|------|------|
| **Pre-render on save** | Instant page loads | Storage overhead, re-render on plugin changes |
| **Render on request** | Always fresh, smaller storage | CPU cost on every view |
| **Hybrid (cache)** | Good performance | Cache invalidation complexity |

## Decision

We chose **Database storage with pre-rendering** because:

### Storage: Database Only
1. **Atomic operations**: Create/update/delete are transactional
2. **Full-text search**: FTS5 requires database storage
3. **Metadata**: Easy to store timestamps, slugs, flags
4. **Simplicity**: Single source of truth

### Rendering: Pre-render on Save
1. **Performance**: Zero rendering cost on page view
2. **Consistency**: Same HTML served every time
3. **Acceptable trade-off**: Storage is cheap, CPU is expensive

## Consequences

### Positive
- Page views are instant (just database read + template)
- Full-text search works out of the box
- Simple backup (one `.db` file)
- No cache invalidation logic

### Negative
- Changing markdown plugins requires re-rendering all documents
- Slightly more storage (raw + rendered HTML)
- No direct file editing (must use UI or API)

## Schema Design

```sql
CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,        -- Raw markdown (for editing)
    rendered_html TEXT,           -- Pre-rendered HTML (for viewing)
    created_at TEXT,
    updated_at TEXT
);
```

## Re-rendering Script

If plugins change, re-render all documents:

```javascript
import { renderMarkdown } from './services/markdown.js';
import db from './services/database.js';

const docs = db.prepare('SELECT slug, content FROM documents').all();
const update = db.prepare('UPDATE documents SET rendered_html = ? WHERE slug = ?');

for (const doc of docs) {
  update.run(renderMarkdown(doc.content), doc.slug);
}
```
