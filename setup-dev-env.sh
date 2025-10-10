#!/bin/bash

# Development Environment Setup Script
# This script creates the necessary environment files for development

echo "🔧 Setting up development environment..."

# Create .env.local file
cat > .env.local << 'EOF'
# Development Environment Variables
# This file is for local development only

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://uwpwethtwjomxdquugha.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3cHdldGh0d2pvbXhkcXV1Z2hhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcwOTQ4NzQwMCwiZXhwIjoyMDI1MDYzNDAwfQ.placeholder

# Database Configuration (Local PostgreSQL)
DATABASE_URL=postgresql://postgres:password@localhost:5432/carlsbad_crm

# Email Services (Development Placeholders)
RESEND_API_KEY=re_placeholder_123456789
MAILGUN_SIGNING_KEY=placeholder-signing-key
MAILGUN_ROUTE_ALLOWED_FROM=localhost

# Acumatica Integration (Development Placeholders)
ACUMATICA_BASE_URL=https://placeholder.acumatica.com
ACUMATICA_API_KEY=placeholder-api-key

# Storage Configuration
PUBLIC_STORAGE_BUCKET=public

# App Configuration
NEXTAUTH_SECRET=development-secret-key-change-in-production
NEXTAUTH_URL=http://localhost:3000

# Base URL for API calls
NEXT_PUBLIC_BASE_URL=http://localhost:3000
EOF

echo "✅ Created .env.local file"

# Make the script executable
chmod +x setup-dev-env.sh

echo "🎉 Development environment setup complete!"
echo ""
echo "Next steps:"
echo "1. Install PostgreSQL if you haven't already"
echo "2. Create the database: createdb carlsbad_crm"
echo "3. Run database migrations: npx prisma migrate dev"
echo "4. Start the development server: npm run dev"
echo ""
echo "Note: The app will work with mock data even without a real database."









