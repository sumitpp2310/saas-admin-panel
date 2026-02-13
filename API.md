# API Documentation

Complete API documentation for the SaaSify multi-tenant platform.

## Base URL
```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

All protected endpoints require a valid JWT token in the Authorization header:
```
Authorization: Bearer <access_token>
```

### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "organizationName": "Acme Corp"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "role": "owner",
      "organization": {
        "_id": "org_id",
        "name": "Acme Corp"
      }
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  }
}
```

### Login User
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { /* user object */ },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token",
    "organization": { /* organization object */ }
  }
}
```

### Refresh Token
```http
POST /auth/refresh-token
```

**Request Body:**
```json
{
  "refreshToken": "jwt_refresh_token"
}
```

### Get Profile
```http
GET /auth/profile
```

**Headers:**
```
Authorization: Bearer <access_token>
```

### Update Profile
```http
PUT /auth/profile
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "avatar": "https://example.com/avatar.jpg",
  "preferences": {
    "theme": "dark",
    "notifications": {
      "email": true,
      "push": false
    }
  }
}
```

### Change Password
```http
PUT /auth/change-password
```

**Request Body:**
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

## Organizations

### Get Organization
```http
GET /organizations
```

**Response:**
```json
{
  "success": true,
  "data": {
    "organization": {
      "_id": "org_id",
      "name": "Acme Corp",
      "slug": "acme-corp",
      "owner": { /* user object */ },
      "subscription": {
        "plan": "pro",
        "status": "active",
        "maxUsers": 100
      },
      "settings": {
        "allowInvites": true,
        "requireApproval": false,
        "maxUsers": 100
      }
    }
  }
}
```

### Update Organization
```http
PUT /organizations
```

**Request Body:**
```json
{
  "name": "New Corp Name",
  "logo": "https://example.com/logo.png",
  "domain": "newcorp.com"
}
```

## Users

### Get Users
```http
GET /users?page=1&limit=10&search=john&role=admin&status=active
```

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `search` (string): Search by name or email
- `role` (string): Filter by role
- `status` (string): Filter by status (active/inactive)

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [/* user objects */],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  }
}
```

### Get User by ID
```http
GET /users/:id
```

### Update User
```http
PUT /users/:id
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "role": "admin",
  "isActive": true
}
```

### Delete User
```http
DELETE /users/:id
```

### Invite User
```http
POST /users
```

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "role": "member"
}
```

## Projects

### Get Projects
```http
GET /projects?page=1&limit=10&search=project&status=active&priority=high
```

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `search` (string): Search term
- `status` (string): Filter by status
- `priority` (string): Filter by priority
- `owner` (string): Filter by owner ID

**Response:**
```json
{
  "success": true,
  "data": {
    "projects": [/* project objects */],
    "pagination": { /* pagination info */ }
  }
}
```

### Get Project by ID
```http
GET /projects/:id
```

### Create Project
```http
POST /projects
```

**Request Body:**
```json
{
  "name": "New Project",
  "description": "Project description",
  "status": "planning",
  "priority": "medium",
  "budget": {
    "amount": 5000,
    "currency": "USD"
  },
  "timeline": {
    "startDate": "2024-01-01",
    "endDate": "2024-06-01",
    "estimatedHours": 200
  },
  "tags": ["web", "mobile"]
}
```

### Update Project
```http
PUT /projects/:id
```

### Delete Project
```http
DELETE /projects/:id
```

### Add Team Member
```http
POST /projects/:id/team
```

**Request Body:**
```json
{
  "userId": "user_id",
  "role": "developer"
}
```

### Remove Team Member
```http
DELETE /projects/:id/team/:userId
```

## Invoices

### Get Invoices
```http
GET /invoices?page=1&limit=10&search=INV&status=paid&customer=Acme
```

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `search` (string): Search term
- `status` (string): Filter by status
- `customer` (string): Filter by customer name

### Get Invoice by ID
```http
GET /invoices/:id
```

### Create Invoice
```http
POST /invoices
```

**Request Body:**
```json
{
  "customer": {
    "name": "Acme Corp",
    "email": "billing@acme.com",
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "zipCode": "10001"
    }
  },
  "items": [
    {
      "description": "Web Development",
      "quantity": 40,
      "unitPrice": 100,
      "total": 4000
    }
  ],
  "tax": {
    "rate": 10
  },
  "currency": "USD",
  "dueDate": "2024-02-01",
  "notes": "Payment terms: Net 30"
}
```

### Update Invoice
```http
PUT /invoices/:id
```

### Delete Invoice
```http
DELETE /invoices/:id
```

### Send Invoice
```http
POST /invoices/:id/send
```

### Create Payment Intent
```http
POST /invoices/:id/payment-intent
```

**Response:**
```json
{
  "success": true,
  "data": {
    "clientSecret": "pi_123_secret",
    "paymentIntentId": "pi_123"
  }
}
```

## Subscriptions

### Get Plans
```http
GET /subscriptions/plans
```

**Response:**
```json
{
  "success": true,
  "data": {
    "plans": [
      {
        "id": "free",
        "name": "Free",
        "price": 0,
        "features": ["Up to 5 users", "Basic analytics"],
        "maxUsers": 5
      },
      {
        "id": "starter",
        "name": "Starter",
        "price": 29,
        "features": ["Up to 20 users", "Advanced analytics"],
        "maxUsers": 20,
        "stripePriceId": "price_starter_monthly"
      }
    ]
  }
}
```

### Create Checkout Session
```http
POST /subscriptions/checkout
```

**Request Body:**
```json
{
  "planId": "pro"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "cs_123"
  }
}
```

### Create Portal Session
```http
POST /subscriptions/portal
```

**Response:**
```json
{
  "success": true,
  "data": {
    "url": "https://billing.stripe.com/portal/session"
  }
}
```

### Get Subscription
```http
GET /subscriptions
```

### Cancel Subscription
```http
POST /subscriptions/cancel
```

### Resume Subscription
```http
POST /subscriptions/resume
```

## Dashboard

### Get Dashboard Stats
```http
GET /dashboard/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "users": {
        "total": 15,
        "active": 12,
        "newThisMonth": 3,
        "inactive": 3
      },
      "projects": {
        "total": 25,
        "active": 8,
        "completed": 15,
        "pending": 2
      },
      "invoices": {
        "total": 50,
        "paid": 40,
        "unpaid": 10,
        "revenueThisMonth": 5000
      },
      "subscription": {
        "plan": "pro",
        "status": "active",
        "maxUsers": 100,
        "userUsage": 12
      }
    }
  }
}
```

### Get Revenue Chart
```http
GET /dashboard/revenue-chart?period=6months
```

**Query Parameters:**
- `period` (string): `1month`, `3months`, `6months`, `1year`

### Get Recent Activities
```http
GET /dashboard/recent-activities?limit=10
```

## Settings

### Get Settings
```http
GET /settings
```

**Response:**
```json
{
  "success": true,
  "data": {
    "organization": {
      "settings": {
        "allowInvites": true,
        "requireApproval": false,
        "maxUsers": 100
      },
      "metadata": {
        "industry": "Technology",
        "size": "11-50",
        "website": "https://acme.com"
      }
    },
    "user": {
      "preferences": {
        "theme": "dark",
        "notifications": {
          "email": true,
          "push": false
        }
      }
    }
  }
}
```

### Update Organization Settings
```http
PUT /settings/organization
```

**Request Body:**
```json
{
  "allowInvites": true,
  "requireApproval": false,
  "maxUsers": 100
}
```

### Update Organization Metadata
```http
PUT /settings/metadata
```

**Request Body:**
```json
{
  "industry": "Technology",
  "size": "11-50",
  "website": "https://acme.com",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA"
  }
}
```

### Update User Preferences
```http
PUT /settings/user
```

**Request Body:**
```json
{
  "theme": "dark",
  "notifications": {
    "email": true,
    "push": false
  }
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate-limited to prevent abuse:
- **Window**: 15 minutes
- **Max Requests**: 100 per window per IP
- **Headers**: Rate limit info in response headers

## Webhooks

### Stripe Webhooks
```http
POST /webhooks/stripe
```

**Headers:**
```
Stripe-Signature: <signature>
```

**Events Handled:**
- `checkout.session.completed`
- `invoice.payment_succeeded`
- `customer.subscription.deleted`

## SDK Examples

### JavaScript/TypeScript
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://your-domain.com/api',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Get projects
const projects = await api.get('/projects');

// Create project
const project = await api.post('/projects', {
  name: 'New Project',
  description: 'Description'
});
```

### cURL
```bash
# Get projects
curl -X GET "https://your-domain.com/api/projects" \
  -H "Authorization: Bearer <token>"

# Create project
curl -X POST "https://your-domain.com/api/projects" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"New Project","description":"Description"}'
```

---

For more information, visit [docs.saasify.com](https://docs.saasify.com)
