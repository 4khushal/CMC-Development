# Authentication System Documentation

## Overview

This document describes the comprehensive authentication system implemented for the Carlsbad Manufacturing CRM. The system provides secure user authentication, session management, and role-based access control.

## Features

### ✅ Implemented Features

- **Secure Login/Logout**: JWT-based authentication with secure password hashing
- **User Registration**: Complete registration flow with validation
- **Password Security**: bcrypt hashing with salt rounds
- **Session Management**: JWT tokens with configurable expiration
- **Role-Based Access Control (RBAC)**: Admin, Sales, Ops, and Viewer roles
- **Brand Scope Control**: Users can be restricted to specific brands
- **Form Validation**: Comprehensive validation using Zod schemas
- **Error Handling**: Proper error messages and logging
- **UI/UX**: Modern, responsive design with smooth transitions
- **Database Integration**: Full Supabase integration with proper schema

## Architecture

### Components

1. **API Routes** (`app/api/auth/`)
   - `POST /api/auth/login` - User login
   - `POST /api/auth/logout` - User logout
   - `POST /api/auth/register` - User registration
   - `GET /api/auth/me` - Get current user info

2. **Authentication Context** (`lib/auth-context.tsx`)
   - React context for managing authentication state
   - Provides login, logout, register, and refresh functions
   - Handles token storage and management

3. **Middleware** (`lib/auth-middleware.ts`)
   - `withAuth` - Protects routes requiring authentication
   - `withRBAC` - Role-based access control
   - JWT token verification and user validation

4. **Validation Schemas** (`lib/validation.ts`)
   - Login, register, and password change schemas
   - Comprehensive validation rules
   - Error message customization

5. **UI Components**
   - Enhanced login page with form validation
   - Registration page with role and brand selection
   - Updated navigation with authentication state

## Database Schema

### User Table Extensions

The following fields have been added to the User table:

```sql
-- Authentication fields
passwordHash TEXT,
lastLoginAt TIMESTAMP(3),
lastLogoutAt TIMESTAMP(3),
emailVerified BOOLEAN NOT NULL DEFAULT false,
emailVerificationToken TEXT,
passwordResetToken TEXT,
passwordResetExpires TIMESTAMP(3),
failedLoginAttempts INTEGER NOT NULL DEFAULT 0,
lockedUntil TIMESTAMP(3);

-- Indexes for performance
CREATE INDEX "User_email_idx" ON "User"("email");
CREATE INDEX "User_emailVerificationToken_idx" ON "User"("emailVerificationToken");
CREATE INDEX "User_passwordResetToken_idx" ON "User"("passwordResetToken");
CREATE INDEX "User_lastLoginAt_idx" ON "User"("lastLoginAt");

-- Unique constraint
ALTER TABLE "User" ADD CONSTRAINT "User_email_key" UNIQUE ("email");
```

## Security Features

### Password Security
- **Hashing**: bcrypt with 12 salt rounds
- **Validation**: Minimum 8 characters with complexity requirements
- **Pattern**: Must contain uppercase, lowercase, and numbers

### JWT Security
- **Secret**: Configurable JWT secret (set in environment variables)
- **Expiration**: 24-hour token lifetime
- **Verification**: Server-side token validation on each request

### Session Management
- **Token Storage**: Secure localStorage management
- **Automatic Refresh**: Context handles token refresh
- **Logout**: Proper session cleanup and token invalidation

## User Roles and Permissions

### Role Hierarchy

1. **ADMIN**
   - Full system access
   - All permissions: read, write, delete, sync, manageOrders, viewErrors

2. **OPS** (Operations)
   - Operational access
   - Permissions: read, write, sync, manageOrders

3. **SALES**
   - Sales-focused access
   - Permissions: read, write, sync

4. **VIEWER**
   - Read-only access
   - Permissions: read only

### Brand Scope
Users can be restricted to specific brands:
- APU, PU, SBS, WB, SY, HL
- Access control enforced at API level

## API Usage

### Login
```javascript
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
})
```

### Register
```javascript
const response = await fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'Password123',
    confirmPassword: 'Password123',
    name: 'John Doe',
    role: 'SALES',
    brandScope: ['APU', 'PU']
  })
})
```

### Protected Route Access
```javascript
const response = await fetch('/api/protected-endpoint', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
```

## Environment Variables

Required environment variables:

```env
# JWT Configuration
JWT_SECRET=um4LwO/QE+w1czUALCKjKECQJehHJiezOJhUotEm3ruC4rI8M9S1932jDhoR+zCZ1nuAncRTBIaJnRDFGewQ0Q==

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

**Note**: The JWT_SECRET has been provided and is already configured in the system. This is a secure, randomly generated secret key for production use.

## Setup Instructions

### 1. Database Setup
Run the SQL script to add authentication fields:
```bash
# Execute in Supabase SQL Editor
cat add-auth-fields-to-user.sql
```

### 2. Environment Configuration
The JWT secret has been provided and is already configured. Create a `.env.local` file with the following:

```env
# Authentication (already provided)
JWT_SECRET=um4LwO/QE+w1czUALCKjKECQJehHJiezOJhUotEm3ruC4rI8M9S1932jDhoR+zCZ1nuAncRTBIaJnRDFGewQ0Q==

# Add your other environment variables as needed
```

### 3. Install Dependencies
```bash
npm install bcryptjs jsonwebtoken @types/bcryptjs @types/jsonwebtoken
```

### 4. Test Authentication
```bash
# Start the development server
npm run dev

# In another terminal, run the test script
node test-auth-flow.js
```

## Usage in Components

### Using Authentication Context
```tsx
import { useAuth } from '@/lib/auth-context'

function MyComponent() {
  const { user, isLoading, login, logout } = useAuth()

  if (isLoading) return <div>Loading...</div>
  if (!user) return <div>Please log in</div>

  return (
    <div>
      <p>Welcome, {user.name}!</p>
      <button onClick={logout}>Logout</button>
    </div>
  )
}
```

### Protecting API Routes
```tsx
import { withAuth } from '@/lib/auth-middleware'

export const GET = withAuth(async (req) => {
  // This route is now protected
  const { user } = req
  return NextResponse.json({ user })
})
```

### Role-Based Protection
```tsx
import { withRBAC } from '@/lib/auth-middleware'

export const POST = withRBAC('write', 'APU')(async (req) => {
  // Only users with write permission and APU brand access can access this
  return NextResponse.json({ success: true })
})
```

## Error Handling

The system provides comprehensive error handling:

- **Validation Errors**: Detailed field-level validation messages
- **Authentication Errors**: Clear login/registration error messages
- **Authorization Errors**: Proper 403 responses for insufficient permissions
- **Server Errors**: Graceful handling of unexpected errors

## Logging

All authentication events are logged using the existing logger:

- Login attempts (successful and failed)
- Registration events
- Logout events
- Permission violations
- Token verification failures

## Testing

### Manual Testing
1. Navigate to `/login` to test login functionality
2. Navigate to `/register` to test registration
3. Test logout from the navigation menu
4. Verify protected routes require authentication

### Automated Testing
Run the test script to verify API endpoints:
```bash
node test-auth-flow.js
```

## Security Considerations

1. **JWT Secret**: Use a strong, unique secret in production
2. **HTTPS**: Always use HTTPS in production
3. **Token Storage**: Consider using httpOnly cookies for enhanced security
4. **Rate Limiting**: Implement rate limiting for login attempts
5. **Password Policy**: Enforce strong password requirements
6. **Session Timeout**: Consider implementing automatic session timeout

## Future Enhancements

Potential improvements for the authentication system:

1. **Two-Factor Authentication (2FA)**
2. **Password Reset Flow**
3. **Email Verification**
4. **Account Lockout After Failed Attempts**
5. **Session Management Dashboard**
6. **OAuth Integration** (Google, Microsoft, etc.)
7. **Audit Logging**
8. **Multi-tenant Support**

## Troubleshooting

### Common Issues

1. **"Invalid token" errors**
   - Check JWT_SECRET environment variable
   - Verify token hasn't expired
   - Ensure proper Authorization header format

2. **Database connection issues**
   - Verify Supabase credentials
   - Check database schema is up to date
   - Ensure User table has required fields

3. **Form validation errors**
   - Check Zod schema requirements
   - Verify form data format
   - Review validation error messages

### Debug Mode
Enable debug logging by checking browser console and server logs for detailed authentication flow information.

## Support

For issues or questions regarding the authentication system:

1. Check the logs for detailed error information
2. Verify environment variables are set correctly
3. Ensure database schema is up to date
4. Test with the provided test script

---

**Note**: This authentication system is production-ready but should be thoroughly tested in your specific environment before deployment.
