# API Reference

Base URL: `http://localhost:3000`

## Endpoints

### List Documents

```http
GET /api/documents
```

**Response:**
```json
[
  {
    "id": 1,
    "slug": "welcome-to-markdown-sharer",
    "title": "Welcome to Markdown Sharer",
    "created_at": "2024-01-15 10:30:00",
    "updated_at": "2024-01-15 10:30:00"
  }
]
```

---

### Create Document

```http
POST /api/documents
Content-Type: application/json
```

**Request Body:**
```json
{
  "content": "# My Document\n\nHello world!",
  "title": "Optional Title",
  "slug": "optional-custom-slug"
}
```

| Field | Required | Description |
|-------|----------|-------------|
| content | Yes | Markdown content |
| title | No | Document title (extracted from first H1 if not provided) |
| slug | No | Custom URL slug (auto-generated from title if not provided) |

**Response:** `201 Created`
```json
{
  "id": 1,
  "slug": "my-document",
  "title": "My Document",
  "content": "# My Document\n\nHello world!",
  "rendered_html": "<h1>My Document</h1>\n<p>Hello world!</p>",
  "is_public": 1,
  "created_at": "2024-01-15 10:30:00",
  "updated_at": "2024-01-15 10:30:00"
}
```

**Errors:**
- `400` - Content is required
- `409` - Slug already exists

**Example:**
```bash
curl -X POST http://localhost:3000/api/documents \
  -H "Content-Type: application/json" \
  -d '{"content": "# Hello\n\nThis is **bold**."}'
```

---

### Get Document

```http
GET /api/documents/:slug
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "slug": "my-document",
  "title": "My Document",
  "content": "# My Document\n\nHello world!",
  "rendered_html": "<h1>My Document</h1>\n<p>Hello world!</p>",
  "is_public": 1,
  "created_at": "2024-01-15 10:30:00",
  "updated_at": "2024-01-15 10:30:00"
}
```

**Errors:**
- `404` - Document not found

**Example:**
```bash
curl http://localhost:3000/api/documents/my-document
```

---

### Update Document

```http
PUT /api/documents/:slug
Content-Type: application/json
```

**Request Body:**
```json
{
  "content": "# Updated Title\n\nNew content here.",
  "title": "Optional New Title"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "slug": "my-document",
  "title": "Updated Title",
  "content": "# Updated Title\n\nNew content here.",
  "rendered_html": "<h1>Updated Title</h1>\n<p>New content here.</p>",
  "is_public": 1,
  "created_at": "2024-01-15 10:30:00",
  "updated_at": "2024-01-15 11:00:00"
}
```

**Errors:**
- `400` - Content is required
- `404` - Document not found

**Example:**
```bash
curl -X PUT http://localhost:3000/api/documents/my-document \
  -H "Content-Type: application/json" \
  -d '{"content": "# New Content\n\nUpdated!"}'
```

---

### Delete Document

```http
DELETE /api/documents/:slug
```

**Response:** `200 OK`
```json
{
  "success": true
}
```

**Errors:**
- `404` - Document not found

**Example:**
```bash
curl -X DELETE http://localhost:3000/api/documents/my-document
```

---

### Search Documents

```http
GET /api/search?q=search+terms
```

**Query Parameters:**
| Param | Required | Description |
|-------|----------|-------------|
| q | Yes | Search query |

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "slug": "my-document",
    "title": "My Document",
    "created_at": "2024-01-15 10:30:00",
    "updated_at": "2024-01-15 10:30:00",
    "snippet": "...matching <mark>search</mark> terms in content..."
  }
]
```

Results include a `snippet` field with highlighted matches.

**Example:**
```bash
curl "http://localhost:3000/api/search?q=hello"
```

---

## Web Routes

These return HTML pages, not JSON.

| Route | Description |
|-------|-------------|
| `GET /` | Document listing page |
| `GET /new` | New document editor |
| `GET /:slug` | View rendered document |
| `GET /:slug/edit` | Edit document |
| `GET /:slug/raw` | Raw markdown (text/plain) |

---

## Error Responses

All errors return JSON:

```json
{
  "error": "Error message here"
}
```

| Status | Meaning |
|--------|---------|
| 400 | Bad request (missing/invalid data) |
| 404 | Document not found |
| 409 | Conflict (slug already exists) |
| 500 | Server error |
