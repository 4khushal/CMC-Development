#!/usr/bin/env node

/**
 * Test Supabase Database Connection
 * 
 * This script tests the connection to your Supabase database and verifies
 * that the tables were created successfully.
 */

const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables.');
  console.error('Please ensure your .env file contains:');
  console.error('- NEXT_PUBLIC_SUPABASE_URL');
  console.error('- NEXT_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

// Create Supabase clients
const supabase = createClient(supabaseUrl, supabaseAnonKey);
const supabaseAdmin = supabaseServiceKey ? 
  createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }) : null;

async function testConnection() {
  try {
    console.log('🔍 Testing Supabase database connection...');
    console.log(`📍 Supabase URL: ${supabaseUrl}`);
    console.log('');
    
    // Test basic connection
    console.log('1️⃣ Testing basic connection...');
    const { data: healthCheck, error: healthError } = await supabase
      .from('_sql')
      .select('*')
      .limit(1);
    
    if (healthError) {
      console.log('⚠️  Basic connection test failed, trying alternative method...');
      
      // Try a simple query to test connection
      const { data, error } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .limit(1);
      
      if (error) {
        console.error('❌ Connection failed:', error.message);
        return false;
      }
    }
    
    console.log('✅ Basic connection successful');
    
    // Test table existence
    console.log('');
    console.log('2️⃣ Checking if tables exist...');
    
    const expectedTables = [
      'Lead', 'Account', 'Contact', 'Opportunity', 'Quote', 
      'QuoteLine', 'Product', 'Order', 'Invoice', 'Email', 'User'
    ];
    
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');
    
    if (tablesError) {
      console.error('❌ Error checking tables:', tablesError.message);
      return false;
    }
    
    const existingTables = tables.map(t => t.table_name);
    console.log(`📊 Found ${existingTables.length} tables in database`);
    
    const missingTables = expectedTables.filter(table => !existingTables.includes(table));
    const foundTables = expectedTables.filter(table => existingTables.includes(table));
    
    if (foundTables.length > 0) {
      console.log('✅ Found tables:', foundTables.join(', '));
    }
    
    if (missingTables.length > 0) {
      console.log('⚠️  Missing tables:', missingTables.join(', '));
      console.log('');
      console.log('📋 To create missing tables:');
      console.log('1. Go to your Supabase dashboard');
      console.log('2. Navigate to the SQL Editor');
      console.log('3. Copy and paste the contents of database-schema.sql');
      console.log('4. Execute the SQL script');
    } else {
      console.log('✅ All expected tables found!');
    }
    
    // Test data insertion (if service key is available)
    if (supabaseAdmin) {
      console.log('');
      console.log('3️⃣ Testing data operations...');
      
      try {
        // Try to insert a test record
        const { data: testData, error: insertError } = await supabaseAdmin
          .from('Lead')
          .insert({
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            brand: 'APU',
            dataSource: 'WEBSITE'
          })
          .select();
        
        if (insertError) {
          console.log('⚠️  Data insertion test failed:', insertError.message);
        } else {
          console.log('✅ Data insertion successful');
          
          // Clean up test data
          await supabaseAdmin
            .from('Lead')
            .delete()
            .eq('id', testData[0].id);
          
          console.log('✅ Test data cleaned up');
        }
      } catch (err) {
        console.log('⚠️  Data operations test failed:', err.message);
      }
    } else {
      console.log('');
      console.log('⚠️  Service role key not provided, skipping data operations test');
    }
    
    console.log('');
    console.log('🎉 Database connection test completed!');
    return true;
    
  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    return false;
  }
}

// Run the test
if (require.main === module) {
  testConnection().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { testConnection };
