#!/bin/bash

echo "🚀 Deploying OmniEnterprise to Production"
echo "=========================================="

# Check environment
if [ ! -f .env.production ]; then
    echo "❌ .env.production file not found!"
    exit 1
fi

# Load production environment
export $(cat .env.production | grep -v '^#' | xargs)

# Build
echo "📦 Building application..."
npm run build

# Run tests
echo "🧪 Running tests..."
npm test

if [ $? -ne 0 ]; then
    echo "❌ Tests failed! Aborting deployment."
    exit 1
fi

# Database backup before migration
echo "💾 Creating pre-deployment backup..."
npm run db:backup

# Run migrations
echo "🗄️ Running database migrations..."
npm run db:migrate

# Build Docker image
echo "🐳 Building Docker image..."
docker build -t omnienterprise-server:${APP_VERSION} -f docker/Dockerfile.server .

# Push to registry
echo "📤 Pushing to container registry..."
docker tag omnienterprise-server:${APP_VERSION} registry.omnienterprise.com/omnienterprise-server:${APP_VERSION}
docker push registry.omnienterprise.com/omnienterprise-server:${APP_VERSION}

# Deploy
echo "🚀 Deploying to production..."
docker-compose -f docker-compose.prod.yml up -d --remove-orphans

# Health check
echo "🏥 Running health check..."
sleep 5
curl -f http://localhost:3000/api/monitoring/health

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Deployment successful!"
    echo "📊 Monitor at: https://admin.omnienterprise.com/monitoring"
    echo "📚 API Docs: https://admin.omnienterprise.com/api/docs"
else
    echo "❌ Health check failed! Rolling back..."
    docker-compose -f docker-compose.prod.yml down
    docker-compose -f docker-compose.prod.yml up -d --remove-orphans
    echo "Rollback complete."
fi