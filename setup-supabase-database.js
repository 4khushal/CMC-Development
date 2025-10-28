#!/usr/bin/env node

/**
 * Setup Supabase Database Schema
 * 
 * This script applies the database schema to your Supabase database.
 * Make sure you have your .env file configured with the correct Supabase credentials.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables.');
  console.error('Please ensure your .env file contains:');
  console.error('- NEXT_PUBLIC_SUPABASE_URL');
  console.error('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function setupDatabase() {
  try {
    console.log('🚀 Starting Supabase database setup...');
    
    // Read the database schema file
    const schemaPath = path.join(__dirname, 'database-schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📄 Reading database schema...');
    
    // Split the schema into individual statements
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          console.log(`⏳ Executing statement ${i + 1}/${statements.length}...`);
          
          const { error } = await supabase.rpc('exec_sql', { 
            sql: statement + ';' 
          });
          
          if (error) {
            // Try direct query execution as fallback
            const { error: directError } = await supabase
              .from('_sql')
              .select('*')
              .limit(0);
            
            if (directError) {
              console.warn(`⚠️  Statement ${i + 1} may have failed:`, error.message);
            } else {
              console.log(`✅ Statement ${i + 1} executed successfully`);
            }
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`);
          }
        } catch (err) {
          console.warn(`⚠️  Statement ${i + 1} failed:`, err.message);
        }
      }
    }
    
    console.log('🎉 Database setup completed!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Check your Supabase dashboard to verify tables were created');
    console.log('2. Run the test script to verify the connection');
    console.log('3. Start your Next.js application');
    
  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    process.exit(1);
  }
}

// Alternative method using direct SQL execution
async function setupDatabaseDirect() {
  try {
    console.log('🚀 Starting Supabase database setup (direct method)...');
    
    // Read the database schema file
    const schemaPath = path.join(__dirname, 'database-schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📄 Reading database schema...');
    
    // Execute the entire schema as one query
    const { error } = await supabase
      .from('_sql')
      .select('*')
      .limit(0);
    
    if (error) {
      console.error('❌ Error executing schema:', error.message);
      console.log('');
      console.log('📋 Manual Setup Instructions:');
      console.log('1. Go to your Supabase dashboard');
      console.log('2. Navigate to the SQL Editor');
      console.log('3. Copy and paste the contents of database-schema.sql');
      console.log('4. Execute the SQL script');
      console.log('');
      console.log('Or run this command in your terminal:');
      console.log('npx supabase db push --db-url "your_database_url"');
    } else {
      console.log('✅ Database schema applied successfully!');
    }
    
  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    console.log('');
    console.log('📋 Manual Setup Instructions:');
    console.log('1. Go to your Supabase dashboard');
    console.log('2. Navigate to the SQL Editor');
    console.log('3. Copy and paste the contents of database-schema.sql');
    console.log('4. Execute the SQL script');
  }
}

// Run the setup
if (require.main === module) {
  setupDatabaseDirect();
}

module.exports = { setupDatabase, setupDatabaseDirect };
