# ☁️ Deploy OmniEnterprise to Cloud

## Option 1: Railway (Easiest - Free Tier)
1. Go to https://railway.app
2. Connect GitHub repo
3. Railway auto-detects Node.js
4. Add environment variables from .env.production
5. Deploy! Gets a free URL

## Option 2: Render (Free Tier)
1. Go to https://render.com
2. New Web Service
3. Connect repository
4. Build Command: `npm install && npm run build`
5. Start Command: `node packages/server/dist/src/index.js`
6. Add environment variables

## Option 3: Fly.io (Free Tier)
1. Install: `winget install Fly.io.Flyctl`
2. Run: `fly launch`
3. Fly auto-deploys

## Option 4: DigitalOcean (from $6/month)
1. Create Droplet (Ubuntu 22.04)
2. SSH in and run:
```bash
curl -fsSL https://get.docker.com | bash
git clone <your-repo>
cd omnienterprise
docker-compose -f docker-compose.prod.yml up -d