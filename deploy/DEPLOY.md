# VPS Deployment Guide

## 1. Server Setup (Ubuntu/Debian)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx
```

## 2. Deploy Application

```bash
# Clone or copy your project
cd /var/www
git clone <your-repo> markdown-sharer
cd markdown-sharer

# Install dependencies
npm install --production

# Create data directory
mkdir -p data

# Start with PM2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup  # Follow the instructions to enable on boot
```

## 3. Configure Nginx

```bash
# Copy nginx config
sudo cp deploy/nginx.conf /etc/nginx/sites-available/markdown-sharer

# Edit and set your domain
sudo nano /etc/nginx/sites-available/markdown-sharer

# Enable site
sudo ln -s /etc/nginx/sites-available/markdown-sharer /etc/nginx/sites-enabled/

# Test and reload
sudo nginx -t
sudo systemctl reload nginx
```

## 4. SSL with Let's Encrypt (Optional)

```bash
# Install certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured automatically
```

## 5. Firewall

```bash
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 22
sudo ufw enable
```

## Management Commands

```bash
# View logs
pm2 logs markdown-sharer

# Restart app
pm2 restart markdown-sharer

# Stop app
pm2 stop markdown-sharer

# Monitor
pm2 monit
```

## Backup

The SQLite database is stored in `data/markdown.db`. Back it up regularly:

```bash
# Simple backup
cp data/markdown.db data/backup-$(date +%Y%m%d).db

# Or use cron for daily backups
0 2 * * * cp /var/www/markdown-sharer/data/markdown.db /backups/markdown-$(date +\%Y\%m\%d).db
```
