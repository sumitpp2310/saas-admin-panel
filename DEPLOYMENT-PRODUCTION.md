# 🚀 SaaSify Platform Production Deployment Guide

## 📋 Table of Contents
- [Backend Deployment](#backend-deployment)
- [Frontend Deployment](#frontend-deployment)
- [Database Setup](#database-setup)
- [Environment Variables](#environment-variables)
- [Post-Deployment Checklist](#post-deployment-checklist)

---

## 🔧 Backend Deployment

### Option 1: Render (Recommended)
```bash
# 1. Install Render CLI
npm install -g render-cli

# 2. Login to Render
render login

# 3. Deploy backend
cd backend
render deploy --service-type web --service-name saasify-api --start-command "node server-production.js" --env-file .env.production
```

### Option 2: Railway
```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login to Railway
railway login

# 3. Deploy backend
cd backend
railway up --service-name saasify-api
```

### Option 3: VPS/Dedicated Server
```bash
# 1. Clone repository
git clone your-repo
cd saasify-platform/backend

# 2. Install dependencies
npm ci --production

# 3. Set environment variables
cp .env.production .env
# Edit .env with your production values

# 4. Install PM2 for process management
npm install -g pm2

# 5. Start application
pm2 start server-production.js --name "saasify-api"

# 6. Setup reverse proxy (Nginx example)
sudo nano /etc/nginx/sites-available/saasify-api
```

Nginx Configuration:
```nginx
server {
    listen 80;
    server_name your-api-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 🎨 Frontend Deployment

### Option 1: Vercel (Recommended)
```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy frontend
cd frontend
vercel --prod

# 3. Configure environment variables in Vercel dashboard
# VITE_API_BASE_URL=https://your-api-domain.com/api
# VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### Option 2: Netlify
```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Build for production
cd frontend
npm run build

# 3. Deploy
netlify deploy --prod --dir=dist

# 4. Configure environment variables in Netlify dashboard
```

### Option 3: AWS S3 + CloudFront
```bash
# 1. Build for production
cd frontend
npm run build

# 2. Upload to S3
aws s3 sync dist/ s3://your-bucket-name --delete

# 3. Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

---

## 🗄️ Database Setup (MongoDB Atlas)

### 1. Create Production Cluster
1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create new cluster (M0+ recommended for production)
3. Configure network access:
   - Add your server IP addresses
   - Enable access from anywhere (if needed)
4. Create database user:
   - Username: `saasify_user`
   - Password: Generate strong password
5. Get connection string

### 2. Configure Connection
```env
# Production MongoDB URI
MONGODB_URI=mongodb+srv://saasify_user:PASSWORD@cluster.mongodb.net/saasify-prod?retryWrites=true&w=majority
```

### 3. Index Optimization
```javascript
// Create indexes for performance
db.users.createIndex({ email: 1 }, { unique: true });
db.organizations.createIndex({ slug: 1 }, { unique: true });
db.projects.createIndex({ organization: 1, createdAt: -1 });
db.invoices.createIndex({ organization: 1, createdAt: -1 });
```

---

## 🔐 Environment Variables Configuration

### Backend Production Variables
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/saasify-prod
JWT_SECRET=your-super-secure-jwt-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-key-min-32-chars
STRIPE_SECRET_KEY=sk_live_your_production_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_production_stripe_publishable_key
CLOUDINARY_CLOUD_NAME=your_production_cloud_name
CLOUDINARY_API_KEY=your_production_api_key
CLOUDINARY_API_SECRET=your_production_api_secret
FRONTEND_URL=https://your-domain.com
```

### Frontend Production Variables
```env
VITE_API_BASE_URL=https://your-api-domain.com/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_production_stripe_publishable_key
VITE_APP_NAME=SaaSify Platform
```

---

## 🔒 Security Configuration

### 1. SSL/TLS Setup
```bash
# Let's Encrypt for free SSL
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 2. Firewall Configuration
```bash
# UFW (Ubuntu)
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### 3. Security Headers
```javascript
// Already configured in server-production.js
app.use(helmet({
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

---

## 📊 Monitoring & Logging

### 1. Application Monitoring
```bash
# PM2 Monitoring
pm2 monit

# PM2 Logs
pm2 logs saasify-api

# PM2 Restart
pm2 restart saasify-api
```

### 2. Error Tracking (Optional)
```javascript
// Add to error handler
const Sentry = require('@sentry/node');
Sentry.init({ dsn: 'YOUR_SENTRY_DSN' });
```

---

## ✅ Post-Deployment Checklist

### Backend Checklist
- [ ] Environment variables configured
- [ ] Database connection tested
- [ ] SSL certificate installed
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Process manager (PM2) setup
- [ ] Health endpoint accessible
- [ ] Stripe webhooks configured

### Frontend Checklist
- [ ] Production build successful
- [ ] Environment variables set
- [ ] API base URL configured
- [ ] Stripe keys configured
- [ ] Custom domain connected
- [ ] SSL certificate active
- [ ] Build optimized (minified, chunked)

### Database Checklist
- [ ] Production cluster created
- [ ] Indexes created
- [ ] Backup strategy configured
- [ ] Connection string secured
- [ ] Performance optimized

### Testing Checklist
- [ ] User registration works
- [ ] User login works
- [ ] Dashboard loads correctly
- [ ] API endpoints respond
- [ ] Stripe payments process
- [ ] Email notifications send
- [ ] File uploads work
- [ ] Mobile responsive

---

## 🚨 Troubleshooting

### Common Issues

#### CORS Errors
```javascript
// Ensure production CORS origins
const allowedOrigins = process.env.ALLOWED_ORIGINS.split(',');
```

#### Database Connection
```bash
# Check MongoDB URI format
# Ensure IP whitelist includes server IP
# Verify user credentials
```

#### Build Failures
```bash
# Clear node_modules
rm -rf node_modules package-lock.json
npm install

# Check for missing dependencies
npm audit fix
```

---

## 📈 Scaling Considerations

### Horizontal Scaling
- Load balancer configuration
- Multiple backend instances
- Database read replicas
- CDN for static assets

### Performance Optimization
- Implement Redis for caching
- Database query optimization
- Image compression and CDN
- Code splitting and lazy loading

---

## 🎉 Deployment Complete!

Once deployed, your SaaSify platform will be available at:
- **Frontend**: `https://your-domain.com`
- **Backend API**: `https://your-api-domain.com/api`
- **Health Check**: `https://your-api-domain.com/api/health`

For support and questions, refer to the troubleshooting section or check the application logs.
