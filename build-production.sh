#!/bin/bash

echo "🚀 Building SaaSify Platform for Production..."

# Build Frontend
echo "📦 Building frontend..."
cd frontend
npm ci
npm run build:prod

# Build Backend (if needed)
echo "🔧 Backend ready for deployment..."
cd ../backend

# Create deployment package
echo "📦 Creating deployment package..."
mkdir -p deployment
cp -r ../frontend/dist deployment/
cp -r src deployment/
cp package.json deployment/
cp package-lock.json deployment/
cp .env.production deployment/.env

# Create deployment scripts
echo "📜 Creating deployment scripts..."
cat > deployment/deploy.sh << 'EOF'
#!/bin/bash
echo "🚀 Deploying SaaSify Platform..."

# Install dependencies
npm ci --production

# Start application
npm start
EOF

chmod +x deployment/deploy.sh

echo "✅ Production build complete!"
echo "📁 Deployment package created in ./deployment/"
echo "🚀 Ready to deploy to your hosting provider!"
