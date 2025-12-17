# Deployment Guide

This guide covers how to deploy Markdown Sharer to production.

## Deployment Options

| Method | Best For | Complexity |
|--------|----------|------------|
| [Docker](#docker-deployment) | Most users, easy portability | Easy |
| [VPS Direct](#vps-deployment) | Full control, no Docker overhead | Medium |
| [Docker + Nginx](#docker-with-nginx-ssl) | Production with SSL | Medium |

---

## Docker Deployment

The simplest way to deploy. Requires only Docker installed on your server.

### Files Involved

```
Dockerfile          # Defines how to build the container image
docker-compose.yml  # Defines how to run the container
.dockerignore       # Files to exclude from the image
```

### Quick Start

```bash
# Clone your repo on the server
git clone <your-repo> markdown-sharer
cd markdown-sharer

# Build and start
docker compose up -d

# Check it's running
docker compose ps
docker compose logs -f
```

Your app is now running at `http://your-server:3000`

### What Each File Does

**Dockerfile** - Recipe for building the container:
```dockerfile
FROM node:20-alpine       # Start with Node.js 20 on Alpine Linux (small)
WORKDIR /app              # Set working directory
RUN apk add...            # Install build tools for better-sqlite3
COPY package*.json ./     # Copy dependency list
RUN npm ci --production   # Install dependencies
COPY src/ views/ public/  # Copy application code
EXPOSE 3000               # Document the port
CMD ["node", "src/server.js"]  # Start command
```

**docker-compose.yml** - How to run the container:
```yaml
services:
  markdown-sharer:
    build: .              # Build from Dockerfile in current dir
    ports:
      - "3000:3000"       # Map host:container ports
    volumes:
      - ./data:/app/data  # Persist database on host
    restart: unless-stopped  # Auto-restart on crash
```

**Key concept: Volumes**
The `volumes` line mounts `./data` from your host into the container. This means:
- Your SQLite database persists even if you rebuild the container
- You can back up the database from the host
- Data survives `docker compose down`

### Docker Commands

```bash
# Start in background
docker compose up -d

# View logs
docker compose logs -f

# Stop
docker compose down

# Rebuild after code changes
docker compose up -d --build

# Shell into container
docker compose exec markdown-sharer sh
```

---

## VPS Deployment

Direct deployment without Docker. More control, slightly more setup.

### Prerequisites

Install on Ubuntu/Debian:

```bash
# Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# PM2 (process manager)
sudo npm install -g pm2

# Nginx (reverse proxy)
sudo apt install -y nginx
```

### What Each Tool Does

| Tool | Purpose |
|------|---------|
| **Node.js** | Runs your JavaScript application |
| **PM2** | Keeps your app running, restarts on crash, starts on boot |
| **Nginx** | Reverse proxy, handles SSL, serves on port 80/443 |

### Deploy Steps

```bash
# 1. Copy project to server
cd /var/www
git clone <your-repo> markdown-sharer
cd markdown-sharer

# 2. Install dependencies
npm ci --production

# 3. Start with PM2
pm2 start ecosystem.config.cjs

# 4. Save PM2 config and enable startup
pm2 save
pm2 startup   # Run the command it outputs
```

### Files Involved

**ecosystem.config.cjs** - PM2 configuration:
```javascript
module.exports = {
  apps: [{
    name: 'markdown-sharer',  // Process name in PM2
    script: 'src/server.js',  // Entry point
    instances: 1,             // Number of processes
    autorestart: true,        // Restart on crash
    max_memory_restart: '500M'  // Restart if memory exceeds
  }]
};
```

### PM2 Commands

```bash
pm2 list                    # Show running apps
pm2 logs markdown-sharer    # View logs
pm2 restart markdown-sharer # Restart app
pm2 stop markdown-sharer    # Stop app
pm2 monit                   # Live monitoring dashboard
```

---

## Docker with Nginx + SSL

For production with HTTPS. Run Docker behind Nginx on the host.

### Architecture

```
Internet → Nginx (port 443/SSL) → Docker container (port 3000)
```

### Setup

1. **Run Docker container** (modify port to avoid conflict):
```bash
# In docker-compose.yml, change ports to:
ports:
  - "127.0.0.1:3000:3000"  # Only accessible from localhost
```

2. **Install Nginx on host**:
```bash
sudo apt install nginx
```

3. **Configure Nginx** (`/etc/nginx/sites-available/markdown-sharer`):
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

4. **Enable site**:
```bash
sudo ln -s /etc/nginx/sites-available/markdown-sharer /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

5. **Add SSL with Let's Encrypt**:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

Certbot automatically:
- Obtains SSL certificate
- Modifies Nginx config for HTTPS
- Sets up auto-renewal

---

## Backup

### SQLite Database

Your data lives in `data/markdown.db`. Back it up regularly:

```bash
# Manual backup
cp data/markdown.db backups/markdown-$(date +%Y%m%d).db

# Automated daily backup (add to crontab)
crontab -e
# Add this line:
0 2 * * * cp /path/to/data/markdown.db /backups/markdown-$(date +\%Y\%m\%d).db
```

### Full Application Backup

```bash
# Exclude node_modules (can be reinstalled)
tar -czvf markdown-sharer-backup.tar.gz \
  --exclude='node_modules' \
  --exclude='*.db-wal' \
  --exclude='*.db-shm' \
  /path/to/markdown-sharer
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `NODE_ENV` | development | Set to `production` in prod |

Set in docker-compose.yml or with PM2:
```bash
PORT=8080 pm2 start ecosystem.config.cjs
```

---

## Troubleshooting

### App won't start
```bash
# Check logs
docker compose logs -f
# or
pm2 logs markdown-sharer
```

### Port already in use
```bash
# Find what's using the port
lsof -i :3000
# Kill it or change PORT
```

### Database locked
```bash
# Only one process should access SQLite
# Check for multiple instances
pm2 list
docker ps
```

### Permission denied on data/
```bash
# Fix ownership
sudo chown -R $USER:$USER data/
# Or in Docker, ensure volume is writable
```
