#!/bin/bash
set -e

echo "🚀 Deploying OmniEnterprise to Kubernetes"
echo "=========================================="

# Check kubectl
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl not found. Please install Kubernetes CLI."
    exit 1
fi

# Check namespace
kubectl get namespace omnienterprise &> /dev/null || kubectl create namespace omnienterprise

# Apply configurations
echo "📦 Applying ConfigMaps and Secrets..."
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml

# Deploy databases
echo "🗄️ Deploying PostgreSQL..."
kubectl apply -f k8s/postgres.yaml

echo "🗄️ Deploying Redis..."
kubectl apply -f k8s/redis.yaml

# Wait for databases
echo "⏳ Waiting for PostgreSQL to be ready..."
kubectl wait --for=condition=ready pod -l app=postgres -n omnienterprise --timeout=120s

echo "⏳ Waiting for Redis to be ready..."
kubectl wait --for=condition=ready pod -l app=redis -n omnienterprise --timeout=120s

# Build and push Docker image
echo "🐳 Building Docker image..."
docker build -t omnienterprise-server:${TAG:-latest} -f docker/Dockerfile.server .

echo "📤 Pushing to registry..."
docker push registry.omnienterprise.com/omnienterprise-server:${TAG:-latest}

# Deploy application
echo "🚀 Deploying OmniEnterprise Server..."
kubectl apply -f k8s/server-deployment.yaml

# Deploy ingress
echo "🌐 Configuring Ingress..."
kubectl apply -f k8s/ingress.yaml

# Deploy autoscaler
echo "📊 Configuring Auto-scaler..."
kubectl apply -f k8s/hpa.yaml

# Wait for deployment
echo "⏳ Waiting for deployment to complete..."
kubectl rollout status deployment/omni-server -n omnienterprise --timeout=300s

# Health check
echo "🏥 Running health check..."
sleep 10
HEALTH_URL="https://api.omnienterprise.com/api/health"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Deployment successful!"
    echo "📊 Dashboard: https://admin.omnienterprise.com"
    echo "📚 API Docs: https://api.omnienterprise.com/api/docs"
else
    echo "❌ Health check failed with code: $HTTP_CODE"
    exit 1
fi

echo ""
echo "=== OmniEnterprise is Live! ==="
echo "🌐 API: https://api.omnienterprise.com"
echo "🏢 Admin: https://admin.omnienterprise.com"
echo "📊 Status: kubectl get pods -n omnienterprise"