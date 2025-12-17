# Markdown Sharer

A self-hosted markdown sharing and rendering system with GitLab-style features.

## Features

- **GitLab-style Markdown Rendering**
  - Syntax highlighting (highlight.js)
  - Mermaid diagrams
  - KaTeX math expressions
  - Auto-generated Table of Contents
  - Heading anchors
  - Task lists
  - Tables
  - Emoji shortcodes
  - Footnotes

- **Document Management**
  - Create, read, update, delete documents
  - Unique shareable URLs
  - Full-text search
  - Raw markdown download

- **Clean UI**
  - GitLab-inspired styling
  - Dark/light mode toggle
  - Live preview in editor
  - Responsive design

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

The server runs at http://localhost:3000 by default.

## Usage

### Web Interface

- **Home** (`/`) - List all documents
- **New Document** (`/new`) - Create a new document with live preview
- **View Document** (`/:slug`) - View rendered document
- **Edit Document** (`/:slug/edit`) - Edit existing document
- **Raw Markdown** (`/:slug/raw`) - Get raw markdown content

### API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/documents` | List all documents |
| POST | `/api/documents` | Create document |
| GET | `/api/documents/:slug` | Get document |
| PUT | `/api/documents/:slug` | Update document |
| DELETE | `/api/documents/:slug` | Delete document |
| GET | `/api/search?q=query` | Full-text search |

### Create Document via API

```bash
curl -X POST http://localhost:3000/api/documents \
  -H "Content-Type: application/json" \
  -d '{"content": "# Hello World\n\nThis is **markdown**."}'
```

## Markdown Features

### Code Highlighting

    ```javascript
    function hello() {
      console.log("Hello!");
    }
    ```

### Mermaid Diagrams

    ```mermaid
    graph TD
        A[Start] --> B[End]
    ```

### Math (KaTeX)

Inline: `$E = mc^2$`

Block:
```
$$
\int_0^\infty e^{-x^2} dx = \frac{\sqrt{\pi}}{2}
$$
```

### Task Lists

```markdown
- [x] Completed task
- [ ] Incomplete task
```

### Emoji

```markdown
:rocket: :star: :heart:
```

## Configuration

Set the `PORT` environment variable to change the port:

```bash
PORT=8000 npm start
```

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Fastify
- **Database**: SQLite (better-sqlite3)
- **Markdown**: markdown-it + plugins
- **Frontend**: Vanilla JS + CSS

## License

MIT
