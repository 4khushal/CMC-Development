// Development-friendly environment configuration
const getEnvVar = (key: string, defaultValue: string = '') => {
  return process.env[key] || defaultValue
}

export const env = {
  // Supabase (with fallbacks for development)
  NEXT_PUBLIC_SUPABASE_URL: getEnvVar('NEXT_PUBLIC_SUPABASE_URL', 'https://uwpwethtwjomxdquugha.supabase.co'),
  SUPABASE_SERVICE_ROLE_KEY: getEnvVar('SUPABASE_SERVICE_ROLE_KEY', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3cHdldGh0d2pvbXhkcXV1Z2hhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcwOTQ4NzQwMCwiZXhwIjoyMDI1MDYzNDAwfQ.placeholder'),
  
  // Database (local PostgreSQL for development)
  DATABASE_URL: getEnvVar('DATABASE_URL', 'postgresql://postgres:password@localhost:5432/carlsbad_crm'),
  
  // Email Services (placeholders for development)
  RESEND_API_KEY: getEnvVar('RESEND_API_KEY', 're_placeholder_123456789'),
  MAILGUN_SIGNING_KEY: getEnvVar('MAILGUN_SIGNING_KEY', 'placeholder-signing-key'),
  MAILGUN_ROUTE_ALLOWED_FROM: getEnvVar('MAILGUN_ROUTE_ALLOWED_FROM', 'localhost'),
  
  // Acumatica Integration (Sandbox) - Updated with correct credentials
  ACUMATICA_BASE_URL: getEnvVar('ACUMATICA_BASE_URL', 'https://carlsbadmfg-sandbox.acumatica.com'),
  ACUMATICA_USERNAME: getEnvVar('ACUMATICA_USERNAME', 'sureshd'),
  ACUMATICA_PASSWORD: getEnvVar('ACUMATICA_PASSWORD', 'Gr33nGr@ss'),
  ACUMATICA_CLIENT_ID: getEnvVar('ACUMATICA_CLIENT_ID', '76C59F86-2F24-70FE-F2EF-748DD9B1E3AA@CMC Production'),
  ACUMATICA_CLIENT_SECRET: getEnvVar('ACUMATICA_CLIENT_SECRET', 'ID57faF6sSke9BiSgZwMgA'),
  ACUMATICA_SCOPE: getEnvVar('ACUMATICA_SCOPE', 'api'),
  ACUMATICA_GRANT_TYPE: getEnvVar('ACUMATICA_GRANT_TYPE', 'password'),
  ACUMATICA_TENANT: getEnvVar('ACUMATICA_TENANT', 'CMC Production'),
  
  // Acumatica Endpoints - Updated with correct endpoints
  ACUMATICA_LOGIN_ENDPOINT: getEnvVar('ACUMATICA_LOGIN_ENDPOINT', '/entity/auth/login'),
  ACUMATICA_LOGOUT_ENDPOINT: getEnvVar('ACUMATICA_LOGOUT_ENDPOINT', '/entity/auth/logout'),
  ACUMATICA_CUSTOMER_CLASS_ENDPOINT: getEnvVar('ACUMATICA_CUSTOMER_CLASS_ENDPOINT', '/entity/Default/20.200.001/CustomerClass'),
  ACUMATICA_CUSTOMER_ENDPOINT_1: getEnvVar('ACUMATICA_CUSTOMER_ENDPOINT_1', '/entity/CBEndpoint/20.200.001/Customer'),
  ACUMATICA_CUSTOMER_ENDPOINT_2: getEnvVar('ACUMATICA_CUSTOMER_ENDPOINT_2', '$expand=BillingContact,BillingContact/Address,Contacts,Contacts/Contact,Contacts/Contact/Address,MainContact,MainContact/Address,PrimaryContact,PrimaryContact/Address,ShippingContact,ShippingContact/Address,Location'),
  
  // Acumatica Authentication Credentials - Updated with correct credentials
  ACUMATICA_AUTH_USERNAME: getEnvVar('ACUMATICA_AUTH_USERNAME', 'sureshd'),
  ACUMATICA_AUTH_PASSWORD: getEnvVar('ACUMATICA_AUTH_PASSWORD', 'Gr33nGr@ss'),
  
  // Storage (placeholder for development)
  PUBLIC_STORAGE_BUCKET: getEnvVar('PUBLIC_STORAGE_BUCKET', 'public'),
  
  // App Configuration
  NEXTAUTH_SECRET: getEnvVar('NEXTAUTH_SECRET', 'development-secret-key-change-in-production'),
  NEXTAUTH_URL: getEnvVar('NEXTAUTH_URL', 'http://localhost:3000'),
  
  // JWT Configuration
  JWT_SECRET: getEnvVar('JWT_SECRET', 'um4LwO/QE+w1czUALCKjKECQJehHJiezOJhUotEm3ruC4rI8M9S1932jDhoR+zCZ1nuAncRTBIaJnRDFGewQ0Q=='),
}
