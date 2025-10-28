# Quote Creation and Acumatica Sync

This document describes the quote creation and synchronization functionality between the CRM system and Acumatica ERP.

## Overview

The system provides a comprehensive solution for creating quotes in the CRM and automatically syncing them with Acumatica ERP. The integration handles quote data mapping, validation, and error handling.

## API Endpoints

### 1. Simple Quote Creation and Sync
**Endpoint:** `POST /api/quotes/create-and-sync-simple`

This is the recommended endpoint for creating quotes from CRM and syncing with Acumatica.

#### Request Body
```json
{
  "quoteName": "Test Quote from CRM",
  "customerId": "1000093",
  "customerName": "RTMEX INC",
  "description": "Test quote created from CRM system",
  "totalAmount": 500,
  "terms": "PREPAY",
  "opportunityId": "test-opp-123",
  "accountId": "test-account-123",
  "contactId": "test-contact-123",
  "salespersonId": "200105",
  "externalRef": "CRM-TEST-12345",
  "shipVia": "GROUND",
  "billToAddress": {
    "street": "123 Main Street",
    "city": "Carlsbad",
    "state": "CA",
    "postalCode": "92008",
    "country": "US"
  },
  "shipToAddress": {
    "street": "456 Delivery Street",
    "city": "Carlsbad",
    "state": "CA",
    "postalCode": "92008",
    "country": "US"
  },
  "billToContact": {
    "businessName": "RTMEX INC",
    "attention": "Accounts Payable",
    "email": "billing@rtmex.com",
    "phone": "(555) 123-4567"
  },
  "shipToContact": {
    "businessName": "RTMEX INC",
    "attention": "Receiving Department",
    "email": "receiving@rtmex.com",
    "phone": "(555) 123-4567"
  },
  "lineItems": [
    {
      "inventoryId": "301-20-5.25-5.5RD",
      "description": "ONE-WAY SCROLL ARM LAMP POST BRACKET",
      "quantity": 2,
      "unitPrice": 150,
      "lineTotal": 300,
      "discountPct": 0,
      "unitCost": 75
    }
  ]
}
```

#### Response (Success)
```json
{
  "success": true,
  "message": "Quote QT694624 created and synced successfully with Acumatica!",
  "crmQuoteId": "quote-1760351694624-429",
  "acumaticaQuoteId": "db835e3f-20a8-f011-837b-0afe3c86f029",
  "quoteNumber": "QT694624",
  "orderNumber": "QT694624",
  "externalRef": "CRM-TEST-12345",
  "status": "On Hold",
  "totalAmount": 500,
  "customerName": "RTMEX INC",
  "customerId": "1000093",
  "linesCount": 2,
  "note": "Quote created but on hold pending approval",
  "acumaticaResponse": {
    "success": true,
    "id": "db835e3f-20a8-f011-837b-0afe3c86f029",
    "quoteNumber": "QT694624",
    "orderNumber": "QT694624",
    "status": "On Hold",
    "externalRef": "RTMEX INC"
  },
  "syncDetails": {
    "crmOrderNumber": "QT694624",
    "acumaticaOrderNumber": "QT694624",
    "customerId": "1000093",
    "syncStatus": "SUCCESS",
    "syncedAt": "2025-10-13T10:35:03.483Z"
  }
}
```

#### Response (Error)
```json
{
  "success": false,
  "message": "Failed to create quote QT694624 in Acumatica",
  "error": "Validation error message",
  "fullError": "Detailed error information",
  "crmQuoteId": "quote-1760351694624-429",
  "externalRef": "CRM-TEST-12345",
  "syncDetails": {
    "crmOrderNumber": "QT694624",
    "customerId": "1000093",
    "syncStatus": "FAILED",
    "attemptedAt": "2025-10-13T10:35:03.483Z"
  }
}
```

### 2. Other Available Endpoints

- `POST /api/quotes/create-and-sync` - Comprehensive quote creation with detailed mapping
- `POST /api/quotes/create-comprehensive` - Salesforce-style comprehensive quote creation
- `POST /api/quotes/create-ultimate-quote` - Ultimate quote with all possible Acumatica fields
- `POST /api/quotes-supabase` - Create quote in Supabase database
- `POST /api/quotes-database` - Create quote in Prisma database

## Testing

### 1. Test Script
Run the provided test script:
```bash
node test-quote-creation.js
```

### 2. Web UI
Visit `/test-quote-creation` in your browser to use the interactive test form.

### 3. Manual API Testing
Use curl or any HTTP client:
```bash
curl -X POST http://localhost:3000/api/quotes/create-and-sync-simple \
  -H "Content-Type: application/json" \
  -d '{
    "quoteName": "Test Quote",
    "customerId": "1000093",
    "totalAmount": 500,
    "lineItems": [
      {
        "inventoryId": "301-20-5.25-5.5RD",
        "description": "Test Product",
        "quantity": 1,
        "unitPrice": 500,
        "lineTotal": 500
      }
    ]
  }'
```

## Key Features

### 1. Automatic Quote Number Generation
- Generates unique quote numbers if not provided
- Format: `QT{timestamp}` (e.g., QT694624)

### 2. Comprehensive Data Mapping
- Maps CRM quote data to Acumatica format
- Handles addresses, contacts, and line items
- Includes all required Acumatica fields

### 3. Error Handling
- Comprehensive error logging
- Detailed error responses
- Retry mechanisms for network issues

### 4. Validation
- Validates required fields
- Ensures proper data types
- Checks Acumatica field requirements

### 5. Status Tracking
- Tracks sync status (PENDING, SUCCESS, ERROR)
- Provides detailed sync information
- Handles "On Hold" status for approval workflows

## Configuration

### Environment Variables
Ensure these environment variables are set:
```env
ACUMATICA_BASE_URL=https://your-acumatica-instance.com
ACUMATICA_USERNAME=your-username
ACUMATICA_PASSWORD=your-password
ACUMATICA_CLIENT_ID=your-client-id
ACUMATICA_CLIENT_SECRET=your-client-secret
ACUMATICA_SCOPE=your-scope
ACUMATICA_TENANT=your-tenant
```

### Default Values
- **Customer ID:** 1000093 (RTMEX INC)
- **Salesperson ID:** 200105
- **Branch:** PU
- **Warehouse:** LOSOLIVOS
- **Location:** MAIN
- **Currency:** USD
- **Tax Zone:** AVALARA

## Quote Statuses

- **Open:** Quote is active and ready for processing
- **On Hold:** Quote created but requires approval
- **Draft:** Quote is being prepared
- **Closed Won:** Quote has been accepted
- **Closed Lost:** Quote has been rejected

## Line Item Requirements

Each line item should include:
- `inventoryId`: Acumatica inventory item ID
- `description`: Product description
- `quantity`: Number of items
- `unitPrice`: Price per unit
- `lineTotal`: Total line amount
- `unitCost`: Cost per unit (for margin calculations)

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Check Acumatica credentials
   - Verify API endpoint URLs
   - Ensure proper permissions

2. **Address Validation Errors**
   - **FIXED**: RevisionID and IsValidated fields are now automatically included
   - All address objects now include required Acumatica fields
   - No manual intervention needed for address validation

3. **Validation Errors**
   - Verify required fields are provided
   - Check data types and formats
   - Ensure inventory items exist in Acumatica

4. **Network Errors**
   - Check internet connectivity
   - Verify Acumatica server availability
   - Review firewall settings

5. **Quote on Hold**
   - This is normal for new quotes
   - Requires approval in Acumatica
   - Check approval workflows

### Recent Fixes

**Address Validation Issue (RESOLVED)**
- **Problem**: Acumatica API error "RevisionID cannot be empty" and "IsValidated" validation errors
- **Solution**: Updated all quote creation endpoints to include:
  - `RevisionID: { value: "1" }` for all address objects
  - `IsValidated: { value: false/true }` for proper address validation
- **Status**: ✅ Fixed and tested successfully

### Logs
Check the application logs for detailed error information:
- Authentication issues
- API request/response details
- Validation errors
- Sync status updates

## Support

For issues or questions:
1. Check the logs for detailed error information
2. Verify environment configuration
3. Test with the provided test scripts
4. Review Acumatica documentation for field requirements
