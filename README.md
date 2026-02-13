# SaaSify – Multi-Tenant Business Platform

A complete, production-ready multi-tenant SaaS platform built with modern technologies and best practices.

## 🚀 Features

### Core Features
- **Multi-tenant Architecture**: Organization-based data isolation
- **Role-based Access Control**: Owner, Admin, Member roles
- **Subscription Management**: Stripe integration with multiple plans
- **Team Management**: Invite and manage team members
- **Project Management**: Full CRUD with progress tracking
- **Invoice System**: Create, send, and track invoices
- **Dashboard Analytics**: Real-time business insights
- **User Management**: Profile and preferences
- **Settings**: Organization and user preferences

### Technical Features
- **JWT Authentication**: Access + refresh token rotation
- **Secure APIs**: Rate limiting, CORS, Helmet
- **Input Validation**: Comprehensive validation middleware
- **Error Handling**: Centralized error management
- **Responsive Design**: Mobile-first UI with Material-UI
- **Dark Mode**: Theme switching support
- **Real-time Updates**: Redux state management

## 🛠 Tech Stack

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose** ODM
- **JWT** for authentication
- **Stripe** for payments
- **Cloudinary** for file storage
- **Nodemailer** for emails

### Frontend
- **React 18** + **TypeScript**
- **Vite** for build tooling
- **Material-UI (MUI)** for components
- **Redux Toolkit** for state management
- **React Router v6** for routing
- **Recharts** for analytics
- **Axios** for API calls

### Deployment
- **Backend**: Render
- **Frontend**: Netlify
- **Database**: MongoDB Atlas

## 📁 Project Structure

```
saasify/
├── backend/
│   ├── src/
│   │   ├── config/          # Database, Stripe, Cloudinary config
│   │   ├── controllers/      # Route controllers
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   └── utils/           # Helper functions
│   ├── server.js            # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── store/          # Redux store and slices
│   │   ├── services/       # API service layer
│   │   ├── types/          # TypeScript type definitions
│   │   ├── utils/          # Helper functions
│   │   └── hooks/          # Custom React hooks
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB instance (local or Atlas)
- Stripe account (test mode)
- Cloudinary account (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd saasify
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Configure environment variables
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Environment Variables

#### Backend (.env)
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/saasify

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 📊 Database Schema

### User Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String,
  password: String,
  avatar: String,
  role: ['owner', 'admin', 'member'],
  organization: ObjectId,
  isActive: Boolean,
  preferences: {
    theme: ['light', 'dark'],
    notifications: {
      email: Boolean,
      push: Boolean
    }
  }
}
```

### Organization Model
```javascript
{
  name: String,
  slug: String,
  logo: String,
  owner: ObjectId,
  subscription: {
    plan: ['free', 'starter', 'pro', 'enterprise'],
    status: ['active', 'cancelled', 'past_due', 'unpaid'],
    stripeCustomerId: String,
    stripeSubscriptionId: String
  },
  settings: {
    allowInvites: Boolean,
    requireApproval: Boolean,
    maxUsers: Number
  }
}
```

### Project Model
```javascript
{
  name: String,
  description: String,
  organization: ObjectId,
  owner: ObjectId,
  status: ['planning', 'active', 'on_hold', 'completed', 'cancelled'],
  priority: ['low', 'medium', 'high', 'urgent'],
  team: [{
    user: ObjectId,
    role: ['manager', 'developer', 'designer', 'tester', 'viewer']
  }],
  progress: Number,
  timeline: {
    startDate: Date,
    endDate: Date,
    estimatedHours: Number
  }
}
```

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **Rate Limiting**: Prevent API abuse
- **CORS**: Cross-origin resource sharing
- **Helmet**: Security headers
- **Input Validation**: Prevent injection attacks
- **Role-based Access**: Secure resource access

## 💳 Subscription Plans

| Plan | Price | Users | Features |
|------|-------|--------|----------|
| Free | $0 | 5 | Basic features |
| Starter | $29 | 20 | Advanced features |
| Pro | $99 | 100 | Full features |
| Enterprise | $299 | Unlimited | Custom features |

## 🚀 Deployment

### Backend (Render)
1. Connect your repository to Render
2. Set environment variables
3. Deploy automatically on push

### Frontend (Netlify)
1. Build the frontend: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Set environment variables

### Database (MongoDB Atlas)
1. Create a free cluster
2. Configure network access
3. Update connection string

## 🧪 Testing

### Stripe Test Cards
- **Visa**: 4242424242424242
- **Mastercard**: 5555555555554444
- **Amex**: 378282246310005

### Test Accounts
- **Owner**: owner@test.com / password123
- **Admin**: admin@test.com / password123
- **Member**: member@test.com / password123

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh-token` - Refresh access token
- `GET /api/auth/profile` - Get user profile

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Invoices
- `GET /api/invoices` - List invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices/:id` - Get invoice details
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

## 🔧 Development

### Scripts
```bash
# Backend
npm run dev          # Start development server
npm start            # Start production server
npm test             # Run tests

# Frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Email: support@saasify.com
- Documentation: [docs.saasify.com](https://docs.saasify.com)

## 🎯 Roadmap

- [ ] Real-time notifications
- [ ] Advanced reporting
- [ ] API documentation portal
- [ ] Mobile applications
- [ ] Advanced integrations
- [ ] Custom workflows
- [ ] Audit logs
- [ ] Data export/import

---

Built with ❤️ by the SaaSify team
