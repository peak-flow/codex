# Architecture Decision Records

This directory contains Architecture Decision Records (ADRs) for the Markdown Sharer project.

ADRs document the significant decisions made during development, including context, options considered, and rationale.

## Index

| ADR | Title | Status |
|-----|-------|--------|
| [001](001-backend-framework.md) | Backend Framework - Node.js with Fastify | Accepted |
| [002](002-database-choice.md) | Database - SQLite | Accepted |
| [003](003-markdown-renderer.md) | Markdown Renderer - markdown-it | Accepted |
| [004](004-authentication.md) | Authentication - None (Open Access) | Accepted |
| [005](005-storage-strategy.md) | Storage Strategy - Database with Pre-rendering | Accepted |
| [006](006-frontend-approach.md) | Frontend - Vanilla JS + CSS | Accepted |
| [007](007-deployment-strategy.md) | Deployment - Docker + VPS Options | Accepted |

## ADR Format

Each ADR follows this structure:
- **Status**: Proposed, Accepted, Deprecated, Superseded
- **Context**: The situation and problem
- **Decision**: What we decided
- **Consequences**: The results, both positive and negative
