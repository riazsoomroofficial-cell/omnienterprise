# OmniEnterprise Deployment Guide

## Production Deployment Options

### Option 1: Docker Compose (Single Server)
```bash
# Clone repository
git clone https://github.com/omnienterprise/omnienterprise.git
cd omnienterprise

# Configure environment
cp .env.example .env
nano .env  # Edit with production values

# Deploy
docker-compose -f docker-compose.prod.yml up -d

# Verify
curl http://localhost:3000/api/health