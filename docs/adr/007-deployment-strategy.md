# ADR 007: Deployment Strategy - Docker + VPS Options

**Status:** Accepted
**Date:** 2024-12-17

## Context

We needed to provide deployment options for self-hosted scenarios:
- Local development
- Personal VPS
- Team server
- Home lab

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| **Docker only** | Portable, consistent | Requires Docker knowledge |
| **VPS direct only** | Simple, no container overhead | OS-specific setup |
| **Both Docker + VPS** | Flexibility for users | More documentation |
| **Serverless (Vercel/Netlify)** | Easy deployment | SQLite doesn't work well |
| **PaaS (Heroku/Railway)** | Simple deployment | Cost, less control |

## Decision

We provide **both Docker and VPS deployment options** because:

1. **Docker**: Best for most users, consistent across environments
2. **VPS Direct**: For users who prefer no containers or have constraints
3. **User choice**: Different users have different preferences and constraints

## Docker Strategy

### Why Alpine-based Image
- Small image size (~150MB vs ~900MB for Debian)
- Faster builds and pulls
- Sufficient for Node.js applications

### Volume for Data Persistence
```yaml
volumes:
  - ./data:/app/data
```
Database survives container rebuilds.

### Single Container Design
No need for multi-container setup (no separate database container) because SQLite is embedded.

## VPS Strategy

### PM2 for Process Management
- Automatic restart on crash
- Log management
- Startup script generation
- Memory limit enforcement

### Nginx as Reverse Proxy
- SSL termination with Let's Encrypt
- Static file caching (optional)
- Standard port 80/443 access
- Future load balancing capability

## Consequences

### Positive
- Users can choose their preferred method
- Docker provides consistency across environments
- VPS option works on minimal servers
- Both methods are well-documented

### Negative
- Two deployment paths to maintain
- Users must choose (decision fatigue)
- Docker adds ~50MB memory overhead

## File Structure

```
├── Dockerfile           # Container build
├── docker-compose.yml   # Container orchestration
├── .dockerignore        # Build exclusions
├── ecosystem.config.cjs # PM2 configuration
└── deploy/
    └── nginx.conf       # Nginx reverse proxy
```

## Recommended Path

| Scenario | Recommendation |
|----------|----------------|
| Quick test | `npm run dev` locally |
| Personal server | Docker Compose |
| Production with SSL | Docker + host Nginx + Certbot |
| Minimal VPS (512MB RAM) | VPS direct with PM2 |
| Team/organization | Docker with proper backup strategy |
