# Architecture Overview

## Project Structure

```
markdown-sharer/
├── src/
│   ├── server.js           # Application entry point
│   ├── routes/
│   │   ├── api.js          # REST API endpoints
│   │   └── views.js        # HTML page routes
│   ├── services/
│   │   ├── database.js     # SQLite operations
│   │   └── markdown.js     # Markdown rendering pipeline
│   └── utils/
│       └── slug.js         # URL slug generation
├── views/                  # EJS templates
│   ├── layout.ejs          # Base HTML template
│   ├── list.ejs            # Document listing
│   ├── document.ejs        # Document view
│   ├── editor.ejs          # Create/edit page
│   └── 404.ejs             # Not found page
├── public/
│   ├── css/style.css       # Styling
│   └── js/app.js           # Frontend JavaScript
├── data/
│   └── markdown.db         # SQLite database (created on first run)
├── docs/                   # Documentation
├── deploy/                 # Deployment configs
├── Dockerfile              # Container build
├── docker-compose.yml      # Container orchestration
└── ecosystem.config.cjs    # PM2 process manager config
```

## Components

### Server (`src/server.js`)

The entry point that:
- Initializes Fastify web framework
- Registers plugins (static files, templates, form parsing)
- Mounts route handlers
- Starts listening on PORT

### Routes

**API Routes** (`src/routes/api.js`)
- `POST /api/documents` - Create document
- `GET /api/documents/:slug` - Get document
- `PUT /api/documents/:slug` - Update document
- `DELETE /api/documents/:slug` - Delete document
- `GET /api/documents` - List all documents
- `GET /api/search?q=` - Full-text search

**View Routes** (`src/routes/views.js`)
- `GET /` - Document listing page
- `GET /new` - Editor for new document
- `GET /:slug` - Rendered document view
- `GET /:slug/edit` - Edit existing document
- `GET /:slug/raw` - Raw markdown content
- `POST /new` - Form submit (create)
- `POST /:slug/edit` - Form submit (update)
- `POST /:slug/delete` - Form submit (delete)

### Services

**Database** (`src/services/database.js`)
- Initializes SQLite with better-sqlite3
- Creates tables and indexes on startup
- Provides CRUD operations via prepared statements
- Manages FTS5 full-text search index

**Markdown** (`src/services/markdown.js`)
- Configures markdown-it with plugins
- Renders markdown to HTML
- Extracts title from content
- Auto-generates table of contents

## Data Flow

### Creating a Document

```
User submits form
       ↓
POST /api/documents
       ↓
Extract title from markdown (or use provided)
       ↓
Generate unique slug from title
       ↓
Render markdown to HTML
       ↓
Store in SQLite (content + rendered HTML)
       ↓
Return document with slug
       ↓
Redirect to /:slug
```

### Viewing a Document

```
GET /:slug
     ↓
Query database by slug
     ↓
Return pre-rendered HTML (no re-rendering needed)
     ↓
Inject into EJS template
     ↓
Send to browser
     ↓
Mermaid.js renders diagrams client-side
```

## Database Schema

```sql
CREATE TABLE documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,      -- URL identifier
    title TEXT NOT NULL,            -- Extracted/provided title
    content TEXT NOT NULL,          -- Raw markdown
    rendered_html TEXT,             -- Pre-rendered HTML
    is_public INTEGER DEFAULT 1,    -- Visibility flag
    created_at TEXT,                -- ISO timestamp
    updated_at TEXT                 -- ISO timestamp
);

-- Full-text search virtual table
CREATE VIRTUAL TABLE documents_fts USING fts5(title, content);
```

**Why pre-render HTML?**
- Markdown rendering is CPU-intensive
- Pre-rendering on save means instant page loads
- Only re-render when content changes

## Markdown Pipeline

Uses markdown-it with these plugins:

| Plugin | Feature |
|--------|---------|
| markdown-it-anchor | Heading anchor links |
| markdown-it-toc-done-right | Table of contents |
| markdown-it-highlightjs | Syntax highlighting |
| markdown-it-task-lists | Checkbox task lists |
| markdown-it-footnote | Footnote references |
| markdown-it-emoji | :emoji: shortcodes |
| markdown-it-texmath | KaTeX math rendering |

Mermaid diagrams are rendered client-side via the Mermaid.js library.

## Frontend

### CSS (`public/css/style.css`)
- CSS custom properties for theming
- Light/dark mode via `[data-theme]` attribute
- GitLab-inspired markdown body styling
- Responsive layout

### JavaScript (`public/js/app.js`)
- Theme toggle (persists to localStorage)
- Mermaid diagram initialization
- Copy button for code blocks
- Live preview in editor (uses marked.js)

## Tech Choices

| Choice | Why |
|--------|-----|
| **Fastify** | Faster than Express, great plugin ecosystem |
| **SQLite** | Zero config, single file, perfect for small-medium apps |
| **better-sqlite3** | Synchronous API, faster than sqlite3 |
| **EJS** | Simple templating, JavaScript syntax |
| **markdown-it** | Extensible, CommonMark compliant |
| **Vanilla JS** | No build step, fast loading |
