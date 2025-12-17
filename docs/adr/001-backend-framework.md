# ADR 001: Backend Framework - Node.js with Fastify

**Status:** Accepted
**Date:** 2024-12-17

## Context

We needed to choose a backend technology for a markdown sharing application. The requirements were:
- Self-hosted deployment
- GitLab-style markdown rendering
- Simple setup and maintenance
- Good performance for rendering markdown

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| **Laravel (PHP)** | Full-featured, user has Herd installed | Heavier for a simple app |
| **Node.js (Express/Fastify)** | Excellent markdown ecosystem, lightweight | Different from user's primary stack |
| **Python (FastAPI)** | Simple, good markdown support | Less mature web ecosystem |
| **Go (Hugo-style)** | Very fast, static generation | Less flexibility for dynamic features |

## Decision

We chose **Node.js with Fastify** because:

1. **Markdown ecosystem**: JavaScript has the best markdown libraries (markdown-it, remark, etc.) with extensive plugin support
2. **Fastify over Express**: Faster performance, better plugin architecture, built-in validation
3. **Lightweight**: Single process, low memory footprint (~50MB)
4. **Simple deployment**: Single `npm start` command

## Consequences

### Positive
- Access to markdown-it plugin ecosystem (syntax highlighting, mermaid, katex, etc.)
- Fast development with hot-reload (`--watch` flag)
- Easy Docker deployment with official Node.js images
- Large community for troubleshooting

### Negative
- User may need to learn Node.js patterns if unfamiliar
- Node.js version management (nvm) may be needed
- Native dependencies (better-sqlite3) require build tools in Docker
