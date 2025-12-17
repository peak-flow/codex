# Markdown Sharer - Architecture

## Overview

A self-hosted markdown sharing and rendering system with GitLab-style features. Designed for personal/team notes and blog publishing.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Fastify (fast, low overhead)
- **Database**: SQLite with better-sqlite3
- **Markdown**: markdown-it with plugins
- **Frontend**: Vanilla JS + CSS (GitLab-inspired styling)

## Features

### Markdown Rendering (GitLab-style)
- GitHub Flavored Markdown (GFM)
- Syntax highlighting (highlight.js)
- Mermaid diagrams
- LaTeX math (KaTeX)
- Auto-generated Table of Contents
- Heading anchors
- Task lists
- Tables
- Emoji support
- Footnotes

### Core Functionality
- Create/Read/Update/Delete documents
- Unique shareable URLs (slug or UUID)
- Raw markdown download
- Full-text search
- Document listing with metadata

## Directory Structure

```
markdown-sharer/
├── src/
│   ├── server.js          # Fastify server entry
│   ├── routes/
│   │   ├── api.js         # REST API routes
│   │   └── views.js       # HTML view routes
│   ├── services/
│   │   ├── database.js    # SQLite operations
│   │   └── markdown.js    # Markdown rendering pipeline
│   └── utils/
│       └── slug.js        # URL slug generation
├── public/
│   ├── css/
│   │   └── style.css      # GitLab-inspired styling
│   └── js/
│       └── app.js         # Frontend interactions
├── views/
│   ├── layout.html        # Base template
│   ├── document.html      # Single doc view
│   ├── list.html          # Document listing
│   └── editor.html        # Create/edit view
├── data/
│   └── markdown.db        # SQLite database
├── package.json
└── README.md
```

## Database Schema

```sql
CREATE TABLE documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    rendered_html TEXT,
    is_public BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_slug ON documents(slug);
CREATE VIRTUAL TABLE documents_fts USING fts5(title, content);
```

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Document listing |
| GET | `/new` | Editor for new document |
| GET | `/:slug` | View rendered document |
| GET | `/:slug/edit` | Edit existing document |
| GET | `/:slug/raw` | Raw markdown content |
| POST | `/api/documents` | Create document |
| PUT | `/api/documents/:slug` | Update document |
| DELETE | `/api/documents/:slug` | Delete document |
| GET | `/api/search?q=` | Full-text search |

## Markdown Pipeline

Using `markdown-it` with extensions:
1. `markdown-it-anchor` - Heading anchors
2. `markdown-it-toc-done-right` - Table of contents
3. `markdown-it-highlightjs` - Syntax highlighting
4. `markdown-it-task-lists` - Task checkboxes
5. `markdown-it-footnote` - Footnotes
6. `markdown-it-emoji` - Emoji shortcodes
7. `markdown-it-texmath` - LaTeX math (KaTeX)
8. `markdown-it-mermaid` - Mermaid diagrams

## Styling

CSS inspired by GitLab's markdown rendering:
- Clean typography (system fonts)
- Syntax highlighting theme
- Responsive layout
- Dark/light mode support
