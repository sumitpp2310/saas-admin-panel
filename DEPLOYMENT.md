# Deployment Guide

This guide covers deploying SaaSify to production environments.

## 🚀 Backend Deployment (Render)

### Prerequisites
- Render account (free tier available)
- MongoDB Atlas cluster
- Stripe account (test or live mode)
- Cloudinary account (optional)

### Step 1: Prepare Backend
1. Ensure all environment variables are set
2. Test the application locally
3. Commit and push changes to Git

### Step 2: Deploy to Render
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New +" → "Web Service"
3. Connect your Git repository
4. Configure deployment settings:
   - **Name**: saasify-backend
   - **Root Directory**: backend
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free (to start)

### Step 3: Environment Variables
Add these environment variables in Render dashboard:
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_production_jwt_secret
JWT_REFRESH_SECRET=your_production_refresh_secret
STRIPE_SECRET_KEY=your_live_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_HOST=your_email_host
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
FRONTEND_URL=https://your-frontend-domain.com
```

### Step 4: Webhook Configuration
1. In your Stripe dashboard, create a webhook endpoint
2. Set endpoint URL: `https://your-backend-domain.onrender.com/api/webhooks/stripe`
3. Select events: `checkout.session.completed`, `invoice.payment_succeeded`
4. Use the webhook secret from your environment variables

## 🌐 Frontend Deployment (Netlify)

### Prerequisites
- Netlify account (free tier available)
- Built frontend application

### Step 1: Build Frontend
```bash
cd frontend
npm install
npm run build
```

### Step 2: Deploy to Netlify
1. Go to [Netlify Dashboard](https://app.netlify.com)
2. Click "Add new site" → "Deploy manually"
3. Upload the `dist` folder
4. Or connect Git repository for automatic deployments

### Step 3: Environment Variables
Add these environment variables in Netlify dashboard:
```env
VITE_API_URL=https://your-backend-domain.onrender.com/api
```

### Step 4: Custom Domain (Optional)
1. Go to Site settings → Domain management
2. Add your custom domain
3. Configure DNS records as instructed by Netlify

## 🗄️ Database Setup (MongoDB Atlas)

### Step 1: Create Cluster
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a free cluster (M0 Sandbox)
3. Choose a cloud provider and region

### Step 2: Database User
1. Go to Database Access → Add New User
2. Create a user with strong password
3. Note the username and password

### Step 3: Network Access
1. Go to Network Access → Add IP Address
2. Select "Allow Access from Anywhere" (0.0.0.0/0)
3. Click "Confirm"

### Step 4: Get Connection String
1. Go to Database → Connect
2. Select "Connect your application"
3. Copy the connection string
4. Replace `<password>` with your actual password
5. Use this in your backend environment variables

## 💳 Stripe Configuration

### Test Mode Setup
1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Ensure you're in test mode (toggle in top-left)
3. Get API keys from Developers → API keys

### Live Mode Setup
1. Toggle to live mode
2. Set up live payment methods
3. Configure webhook endpoints
4. Get live API keys

### Webhook Events
Configure these webhook endpoints:
- `checkout.session.completed` - Handle successful payments
- `invoice.payment_succeeded` - Handle subscription payments
- `customer.subscription.deleted` - Handle cancellations

## 📧 Environment Configuration

### Production Environment Variables Checklist
- [ ] Node environment set to production
- [ ] MongoDB Atlas connection string
- [ ] JWT secrets (strong, unique)
- [ ] Stripe keys (live mode)
- [ ] Stripe webhook secret
- [ ] Cloudinary credentials
- [ ] Email service credentials
- [ ] Frontend URL (HTTPS)
- [ ] CORS origins configured

### Security Best Practices
- Use strong, unique JWT secrets
- Enable HTTPS everywhere
- Configure rate limiting
- Set up monitoring and alerts
- Regular security updates
- Backup strategy for database

## 🔍 Monitoring and Debugging

### Render Monitoring
1. Go to your service dashboard
2. Check logs for errors
3. Monitor metrics and performance
4. Set up alerts for downtime

### Netlify Monitoring
1. Go to Site → Functions
2. Check function logs
3. Monitor build status
4. Set up form submissions

### Database Monitoring
1. MongoDB Atlas → Metrics
2. Monitor performance metrics
3. Check slow queries
4. Set up alerts for unusual activity

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy SaaSify

on:
  push:
    branches: [main]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Render
        run: |
          curl -X POST \
            -H "Authorization: Bearer ${{ secrets.RENDER_API_KEY }}" \
            -H "Content-Type: application/json" \
            -d '{"serviceId": "${{ secrets.RENDER_SERVICE_ID }}"}' \
            https://api.render.com/v1/services/${{ secrets.RENDER_SERVICE_ID }}/deploys

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install and Build
        run: |
          cd frontend
          npm install
          npm run build
      - name: Deploy to Netlify
        uses: netlify/actions/cli@master
        with:
          args: deploy --prod --dir=frontend/dist
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## 🚨 Troubleshooting

### Common Issues

#### Backend Deployment Issues
- **Port binding**: Ensure PORT environment variable is set
- **Database connection**: Check MongoDB connection string and IP whitelist
- **CORS errors**: Verify FRONTEND_URL is correct
- **Stripe errors**: Check webhook secret and API keys

#### Frontend Deployment Issues
- **Build failures**: Check for missing dependencies
- **API errors**: Verify VITE_API_URL is correct
- **Routing issues**: Ensure SPA fallback is configured
- **Asset loading**: Check build output paths

#### Database Issues
- **Connection refused**: Check IP whitelist in Atlas
- **Authentication failed**: Verify username/password
- **Performance issues**: Check indexes and query optimization

### Debug Commands
```bash
# Backend logs
render logs

# Frontend build debug
npm run build --debug

# Database connection test
mongosh "your_connection_string"
```

## 📈 Performance Optimization

### Backend Optimization
- Enable gzip compression
- Implement caching strategies
- Use CDN for static assets
- Optimize database queries
- Monitor memory usage

### Frontend Optimization
- Code splitting and lazy loading
- Image optimization
- Service worker for caching
- Minimize bundle size
- Use modern build targets

## 🔐 Security Checklist

### Production Security
- [ ] HTTPS enabled everywhere
- [ ] Strong passwords and secrets
- [ ] Rate limiting configured
- [ ] CORS properly configured
- [ ] Input validation enabled
- [ ] Security headers set
- [ ] Database access restricted
- [ ] API keys secured
- [ ] Regular security updates
- [ ] Backup strategy implemented
- [ ] Monitoring and alerting setup

## 📞 Support

For deployment issues:
1. Check logs first
2. Review this documentation
3. Search existing issues
4. Create a detailed issue with:
   - Environment details
   - Error messages
   - Steps to reproduce
   - Expected vs actual behavior

---

Happy deploying! 🚀
