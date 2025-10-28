# Supabase Database Setup Guide

This guide will help you connect your Carlsbad Manufacturing CRM to Supabase database.

## Prerequisites

1. A Supabase account and project
2. Your Supabase project URL and API keys
3. Node.js and npm installed

## Step 1: Create Environment File

Create a `.env` file in your project root with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Database URL (for Prisma compatibility)
DATABASE_URL=postgresql://postgres:your_password@db.your_project_ref.supabase.co:5432/postgres

# Other environment variables...
# (Copy from env.example and update with your actual values)
```

### How to get your Supabase credentials:

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Settings** → **API**
4. Copy the following:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`
5. Go to **Settings** → **Database**
6. Copy the **Connection string** → `DATABASE_URL`

## Step 2: Install Dependencies

```bash
npm install
```

## Step 3: Set Up Database Schema

You have two options to set up the database schema:

### Option A: Using the Setup Script (Recommended)

```bash
npm run db:setup
```

### Option B: Manual Setup via Supabase Dashboard

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `database-schema.sql`
4. Paste and execute the SQL script

## Step 4: Test the Connection

```bash
npm run db:test
```

This will verify that:
- ✅ Database connection is working
- ✅ All required tables are created
- ✅ Data operations are functional

## Step 5: Start the Application

```bash
npm run dev
```

Your application should now be connected to Supabase!

## Database Schema

The database includes the following tables:

- **Lead** - Lead management
- **Account** - Customer accounts
- **Contact** - Contact information
- **Opportunity** - Sales opportunities
- **Quote** - Sales quotes
- **QuoteLine** - Quote line items
- **Product** - Product catalog
- **Order** - Sales orders
- **Invoice** - Invoicing
- **Email** - Email tracking
- **User** - User management

## Troubleshooting

### Connection Issues

1. **Missing environment variables**: Ensure your `.env` file is properly configured
2. **Invalid credentials**: Double-check your Supabase URL and keys
3. **Network issues**: Verify your internet connection

### Schema Issues

1. **Tables not created**: Run the setup script again or manually execute the SQL
2. **Permission errors**: Ensure you're using the service role key for admin operations
3. **Constraint errors**: Check if tables already exist and drop them if needed

### Common Errors

- `Missing Supabase environment variables`: Check your `.env` file
- `Connection failed`: Verify your Supabase URL and keys
- `Table doesn't exist`: Run the database setup script

## Next Steps

1. **Configure Authentication**: Set up Supabase Auth for user management
2. **Set up Row Level Security (RLS)**: Configure security policies
3. **Configure Storage**: Set up file storage buckets if needed
4. **Set up Real-time**: Enable real-time subscriptions if needed

## Support

If you encounter issues:

1. Check the [Supabase Documentation](https://supabase.com/docs)
2. Review the error messages in the console
3. Verify your environment variables
4. Check the Supabase dashboard for any errors

## Security Notes

- Never commit your `.env` file to version control
- Keep your service role key secure
- Use environment variables for all sensitive data
- Regularly rotate your API keys
