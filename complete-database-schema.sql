-- Complete Database Schema for Carlsbad Manufacturing CRM
-- Includes all Acumatica integration fields and Salesforce-compatible structure
-- Run this in your Supabase SQL Editor

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS "Email" CASCADE;
DROP TABLE IF EXISTS "Invoice" CASCADE;
DROP TABLE IF EXISTS "Order" CASCADE;
DROP TABLE IF EXISTS "QuoteLine" CASCADE;
DROP TABLE IF EXISTS "Quote" CASCADE;
DROP TABLE IF EXISTS "Product" CASCADE;
DROP TABLE IF EXISTS "Opportunity" CASCADE;
DROP TABLE IF EXISTS "Contact" CASCADE;
DROP TABLE IF EXISTS "Account" CASCADE;
DROP TABLE IF EXISTS "Lead" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

-- Drop existing enums if they exist
DROP TYPE IF EXISTS "Brand" CASCADE;
DROP TYPE IF EXISTS "DataSource" CASCADE;
DROP TYPE IF EXISTS "ContactRole" CASCADE;
DROP TYPE IF EXISTS "MarketSegment" CASCADE;
DROP TYPE IF EXISTS "LeadStatus" CASCADE;
DROP TYPE IF EXISTS "AccountType" CASCADE;
DROP TYPE IF EXISTS "AcumaticaStatus" CASCADE;
DROP TYPE IF EXISTS "OpportunityStage" CASCADE;
DROP TYPE IF EXISTS "SyncStatus" CASCADE;
DROP TYPE IF EXISTS "InvoiceStatus" CASCADE;
DROP TYPE IF EXISTS "EmailDirection" CASCADE;
DROP TYPE IF EXISTS "EmailRelatedType" CASCADE;
DROP TYPE IF EXISTS "UserRole" CASCADE;

-- Create enums
CREATE TYPE "Brand" AS ENUM ('APU', 'PU', 'SBS', 'WB', 'SY', 'HL');
CREATE TYPE "DataSource" AS ENUM ('BIGCOMMERCE', 'META', 'GOOGLE', 'WEBSITE', 'REFERRAL', 'OTHER');
CREATE TYPE "ContactRole" AS ENUM ('ARCHITECT', 'CONTRACTOR', 'DESIGNER', 'HOMEOWNER', 'DISTRIBUTOR');
CREATE TYPE "MarketSegment" AS ENUM ('RESIDENTIAL', 'COMMERCIAL', 'HOSPITALITY', 'PUBLIC');
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'WORKING', 'NURTURE', 'QUALIFIED');
CREATE TYPE "AccountType" AS ENUM ('CUSTOMER', 'PROSPECT', 'PARTNER');
CREATE TYPE "AcumaticaStatus" AS ENUM ('PENDING', 'SYNCED', 'ERROR');
CREATE TYPE "OpportunityStage" AS ENUM ('PROSPECTING', 'QUALIFIED', 'QUOTE_IN_PROGRESS', 'QUOTE_SENT', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST');
CREATE TYPE "SyncStatus" AS ENUM ('PENDING', 'SUCCESS', 'ERROR');
CREATE TYPE "InvoiceStatus" AS ENUM ('PENDING', 'PAID', 'OVERDUE');
CREATE TYPE "EmailDirection" AS ENUM ('OUTBOUND', 'INBOUND');
CREATE TYPE "EmailRelatedType" AS ENUM ('LEAD', 'ACCOUNT', 'CONTACT', 'OPPORTUNITY', 'QUOTE', 'ORDER');
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'SALES', 'OPS', 'VIEWER');

-- Create User table
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'SALES',
    "brandScope" "Brand"[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- Create Lead table (Salesforce Lead equivalent)
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "company" TEXT,
    "jobTitle" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zipCode" TEXT,
    "country" TEXT,
    "source" "DataSource" NOT NULL DEFAULT 'WEBSITE',
    "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "marketSegment" "MarketSegment",
    "contactRole" "ContactRole",
    "brand" "Brand" NOT NULL DEFAULT 'APU',
    "notes" TEXT,
    "assignedTo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "convertedAt" TIMESTAMP(3),
    "convertedToAccountId" TEXT,
    "convertedToContactId" TEXT,
    "convertedToOpportunityId" TEXT,
    
    -- Acumatica Integration Fields
    "acumaticaStatus" "AcumaticaStatus" NOT NULL DEFAULT 'PENDING',
    "acumaticaId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,
    "taxZone" TEXT,
    "taxRegistrationId" TEXT,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- Create Account table (Salesforce Account equivalent)
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "AccountType" NOT NULL DEFAULT 'PROSPECT',
    "email" TEXT,
    "phone" TEXT,
    "website" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zipCode" TEXT,
    "country" TEXT,
    "industry" TEXT,
    "annualRevenue" DECIMAL(65,30),
    "employeeCount" INTEGER,
    "description" TEXT,
    "assignedTo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    
    -- Acumatica Integration Fields
    "acumaticaStatus" "AcumaticaStatus" NOT NULL DEFAULT 'PENDING',
    "acumaticaId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,
    "taxZone" TEXT,
    "taxRegistrationId" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- Create Contact table (Salesforce Contact equivalent)
CREATE TABLE "Contact" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "jobTitle" TEXT,
    "role" "ContactRole",
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contact_pkey" PRIMARY KEY ("id")
);

-- Create Opportunity table (Salesforce Opportunity equivalent)
CREATE TABLE "Opportunity" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "contactId" TEXT,
    "name" TEXT NOT NULL,
    "stage" "OpportunityStage" NOT NULL DEFAULT 'PROSPECTING',
    "amount" DECIMAL(65,30),
    "probability" INTEGER,
    "closeDate" TIMESTAMP(3),
    "description" TEXT,
    "assignedTo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    
    -- Acumatica Integration Fields
    "acumaticaStatus" "AcumaticaStatus" NOT NULL DEFAULT 'PENDING',
    "acumaticaId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,

    CONSTRAINT "Opportunity_pkey" PRIMARY KEY ("id")
);

-- Create Product table (Salesforce Product2 equivalent)
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sku" TEXT,
    "price" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "cost" DECIMAL(65,30),
    "brand" "Brand" NOT NULL DEFAULT 'APU',
    "category" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    
    -- Acumatica Integration Fields
    "itemIdAcu" TEXT,
    "uom" TEXT DEFAULT 'EA',
    "inventoryId" TEXT,
    "warehouseId" TEXT,
    "taxCategory" TEXT,
    "unitCost" DECIMAL(65,30),
    "averageCost" DECIMAL(65,30),

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- Create Quote table (Salesforce Sales_Quote__c equivalent with full Acumatica integration)
CREATE TABLE "Quote" (
    "id" TEXT NOT NULL,
    "opportunityId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "amount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "expirationDate" TIMESTAMP(3),
    "terms" TEXT,
    "billTo" JSONB,
    "shipTo" JSONB,
    "headerDiscountPct" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "tax" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "taxZone" TEXT,
    "taxRate" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "shipping" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "syncStatus" "SyncStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    
    -- Acumatica Integration Fields (from real Acumatica quote structure)
    "orderType" TEXT DEFAULT 'QT',
    "customerIdAcu" TEXT,
    "externalRef" TEXT,
    "description" TEXT,
    "shipVia" TEXT,
    "locationId" TEXT,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "hold" BOOLEAN NOT NULL DEFAULT false,
    "orderTotal" DECIMAL(65,30),
    "taxTotal" DECIMAL(65,30),
    "controlTotal" DECIMAL(65,30),
    "orderedQty" INTEGER,
    "currencyId" TEXT DEFAULT 'USD',
    "branch" TEXT,
    "salespersonId" TEXT,
    "acumaticaQuoteId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,
    
    -- Additional Salesforce-compatible fields
    "accountId" TEXT,
    "contactId" TEXT,
    "leadTime" TEXT,
    "holdReason" TEXT,
    "customerOrder" TEXT,
    "requestedOn" TIMESTAMP(3),
    "premiumFreightAmt" DECIMAL(65,30),
    "marginAmt" DECIMAL(65,30),
    "lineTotal" DECIMAL(65,30),

    CONSTRAINT "Quote_pkey" PRIMARY KEY ("id")
);

-- Create QuoteLine table (Salesforce Quote Line Items with full Acumatica integration)
CREATE TABLE "QuoteLine" (
    "id" TEXT NOT NULL,
    "quoteId" TEXT NOT NULL,
    "productId" TEXT,
    "productName" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPrice" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "lineTotal" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "discountPct" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "brand" "Brand" NOT NULL DEFAULT 'APU',
    "finish" TEXT,
    "color" TEXT,
    "dimensions" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    
    -- Acumatica Integration Fields (from real Acumatica line structure)
    "inventoryId" TEXT,
    "lineDescription" TEXT,
    "orderQty" INTEGER,
    "extendedPrice" DECIMAL(65,30),
    "taxCategory" TEXT,
    "taxZone" TEXT,
    "uom" TEXT DEFAULT 'EA',
    "warehouseId" TEXT,
    "branch" TEXT,
    "salespersonId" TEXT,
    "lineNbr" INTEGER,
    "lineType" TEXT,
    "account" TEXT,
    "unitCost" DECIMAL(65,30),
    "averageCost" DECIMAL(65,30),
    "discountAmount" DECIMAL(65,30),
    "discountedUnitPrice" DECIMAL(65,30),
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "commissionable" BOOLEAN NOT NULL DEFAULT true,
    "freeItem" BOOLEAN NOT NULL DEFAULT false,
    "markForPO" BOOLEAN NOT NULL DEFAULT false,
    "openQty" INTEGER,
    "qtyOnShipments" INTEGER,
    "requestedOn" TIMESTAMP(3),
    "schedOrderDate" TIMESTAMP(3),
    "shipOn" TIMESTAMP(3),
    "shippingRule" TEXT,
    "shipToLocation" TEXT,
    "unbilledAmount" DECIMAL(65,30),
    "overshipThreshold" DECIMAL(65,30),
    "undershipThreshold" DECIMAL(65,30),
    "marginAmt" DECIMAL(65,30),

    CONSTRAINT "QuoteLine_pkey" PRIMARY KEY ("id")
);

-- Create Order table (Salesforce Sales_Order__c equivalent)
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "quoteId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "amount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "orderDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expectedDeliveryDate" TIMESTAMP(3),
    "actualDeliveryDate" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    
    -- Acumatica Integration Fields
    "acumaticaStatus" "AcumaticaStatus" NOT NULL DEFAULT 'PENDING',
    "acumaticaId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,
    
    -- Additional Salesforce-compatible fields
    "orderType" TEXT,
    "customerId" TEXT,
    "branchName" TEXT,
    "salespersonId" TEXT,
    "quoteToOrderDays" INTEGER,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- Create Invoice table
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "status" "InvoiceStatus" NOT NULL DEFAULT 'PENDING',
    "amount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "dueDate" TIMESTAMP(3),
    "paidDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- Create Email table
CREATE TABLE "Email" (
    "id" TEXT NOT NULL,
    "direction" "EmailDirection" NOT NULL,
    "relatedType" "EmailRelatedType" NOT NULL,
    "relatedId" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "from" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),
    "repliedAt" TIMESTAMP(3),

    CONSTRAINT "Email_pkey" PRIMARY KEY ("id")
);

-- Add foreign key constraints
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Opportunity" ADD CONSTRAINT "Opportunity_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Opportunity" ADD CONSTRAINT "Opportunity_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Quote" ADD CONSTRAINT "Quote_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "QuoteLine" ADD CONSTRAINT "QuoteLine_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "QuoteLine" ADD CONSTRAINT "QuoteLine_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Order" ADD CONSTRAINT "Order_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Create indexes for better performance
CREATE INDEX "Lead_email_idx" ON "Lead"("email");
CREATE INDEX "Lead_status_idx" ON "Lead"("status");
CREATE INDEX "Lead_brand_idx" ON "Lead"("brand");
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");
CREATE INDEX "Lead_acumaticaStatus_idx" ON "Lead"("acumaticaStatus");

CREATE INDEX "Account_name_idx" ON "Account"("name");
CREATE INDEX "Account_type_idx" ON "Account"("type");
CREATE INDEX "Account_createdAt_idx" ON "Account"("createdAt");
CREATE INDEX "Account_acumaticaStatus_idx" ON "Account"("acumaticaStatus");

CREATE INDEX "Contact_accountId_idx" ON "Contact"("accountId");
CREATE INDEX "Contact_email_idx" ON "Contact"("email");

CREATE INDEX "Opportunity_accountId_idx" ON "Opportunity"("accountId");
CREATE INDEX "Opportunity_stage_idx" ON "Opportunity"("stage");
CREATE INDEX "Opportunity_createdAt_idx" ON "Opportunity"("createdAt");
CREATE INDEX "Opportunity_acumaticaStatus_idx" ON "Opportunity"("acumaticaStatus");

CREATE INDEX "Product_sku_idx" ON "Product"("sku");
CREATE INDEX "Product_brand_idx" ON "Product"("brand");
CREATE INDEX "Product_isActive_idx" ON "Product"("isActive");
CREATE INDEX "Product_itemIdAcu_idx" ON "Product"("itemIdAcu");

CREATE INDEX "Quote_opportunityId_idx" ON "Quote"("opportunityId");
CREATE INDEX "Quote_accountId_idx" ON "Quote"("accountId");
CREATE INDEX "Quote_number_idx" ON "Quote"("number");
CREATE INDEX "Quote_status_idx" ON "Quote"("status");
CREATE INDEX "Quote_createdAt_idx" ON "Quote"("createdAt");
CREATE INDEX "Quote_acumaticaQuoteId_idx" ON "Quote"("acumaticaQuoteId");
CREATE INDEX "Quote_customerIdAcu_idx" ON "Quote"("customerIdAcu");

CREATE INDEX "QuoteLine_quoteId_idx" ON "QuoteLine"("quoteId");
CREATE INDEX "QuoteLine_productId_idx" ON "QuoteLine"("productId");
CREATE INDEX "QuoteLine_inventoryId_idx" ON "QuoteLine"("inventoryId");

CREATE INDEX "Order_quoteId_idx" ON "Order"("quoteId");
CREATE INDEX "Order_number_idx" ON "Order"("number");
CREATE INDEX "Order_status_idx" ON "Order"("status");
CREATE INDEX "Order_acumaticaId_idx" ON "Order"("acumaticaId");

CREATE INDEX "Invoice_orderId_idx" ON "Invoice"("orderId");
CREATE INDEX "Invoice_number_idx" ON "Invoice"("number");
CREATE INDEX "Invoice_status_idx" ON "Invoice"("status");

CREATE INDEX "Email_relatedType_relatedId_idx" ON "Email"("relatedType", "relatedId");
CREATE INDEX "Email_sentAt_idx" ON "Email"("sentAt");

CREATE INDEX "User_email_idx" ON "User"("email");
CREATE INDEX "User_role_idx" ON "User"("role");

-- Create unique constraints
CREATE UNIQUE INDEX "Lead_email_key" ON "Lead"("email");
CREATE UNIQUE INDEX "Account_name_key" ON "Account"("name");
CREATE UNIQUE INDEX "Quote_number_key" ON "Quote"("number");
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE UNIQUE INDEX "Order_number_key" ON "Order"("number");
CREATE UNIQUE INDEX "Invoice_number_key" ON "Invoice"("number");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- Insert sample data
INSERT INTO "User" ("id", "email", "name", "role", "brandScope") VALUES 
('user-1', 'admin@carlsbadmfg.com', 'Admin User', 'ADMIN', ARRAY['APU', 'PU', 'SBS', 'WB', 'SY', 'HL']),
('user-2', 'sales@carlsbadmfg.com', 'Sales User', 'SALES', ARRAY['APU', 'PU']),
('user-3', 'ops@carlsbadmfg.com', 'Operations User', 'OPS', ARRAY['SBS', 'WB']);

INSERT INTO "Account" ("id", "name", "type", "email", "phone", "address", "city", "state", "zipCode", "country", "industry", "annualRevenue", "employeeCount", "description", "assignedTo", "taxZone", "taxRegistrationId") VALUES 
('acc-1', 'Charleston Place Hotel', 'CUSTOMER', 'info@charlestonplace.com', '843-804-8088', '205 Meeting Street', 'Charleston', 'SC', '29401', 'US', 'Hospitality', 50000000, 500, 'Luxury hotel in downtown Charleston', 'user-2', 'AVALARA', 'TAX-REG-001'),
('acc-2', 'The Cardy Group', 'CUSTOMER', 'info@cardygroup.com', '416-355-3532', 'Suite 300', 'Toronto', 'ON', 'M4T 1W1', 'CA', 'Real Estate', 25000000, 100, 'Real estate development company', 'user-2', 'AVALARA', 'TAX-REG-002'),
('acc-3', 'Smith Dray Line', 'PARTNER', 'info@smithdray.com', '843-555-0123', '1234 Industrial Blvd', 'North Charleston', 'SC', '29418', 'US', 'Logistics', 10000000, 50, 'Transportation and logistics partner', 'user-3', 'AVALARA', 'TAX-REG-003');

INSERT INTO "Contact" ("id", "accountId", "firstName", "lastName", "email", "phone", "jobTitle", "role", "isPrimary") VALUES 
('cont-1', 'acc-1', 'Melody', 'Palmer', 'melody.palmer@charlestonplace.com', '843-804-8088', 'Facilities Manager', 'CONTRACTOR', true),
('cont-2', 'acc-2', 'Caitlin', 'Lemesurier', 'caitlin.lemesurier@thecardygroup.com', '416-355-3532', 'Project Manager', 'ARCHITECT', true),
('cont-3', 'acc-3', 'John', 'Smith', 'john.smith@smithdray.com', '843-555-0123', 'Operations Manager', 'CONTRACTOR', true);

INSERT INTO "Opportunity" ("id", "accountId", "contactId", "name", "stage", "amount", "probability", "closeDate", "description", "assignedTo") VALUES 
('opp-1', 'acc-1', 'cont-1', 'Charleston Place Renovation', 'QUOTE_SENT', 145520.00, 75, '2024-12-31', 'Complete renovation of hotel outdoor spaces with custom planters', 'user-2'),
('opp-2', 'acc-2', 'cont-2', 'Toronto Office Complex', 'NEGOTIATION', 250000.00, 60, '2025-03-31', 'Modern office complex with integrated landscape design', 'user-2'),
('opp-3', 'acc-3', 'cont-3', 'Logistics Facility Upgrade', 'PROSPECTING', 75000.00, 25, '2025-06-30', 'Upgrade to logistics facility with new planters and landscaping', 'user-3');

INSERT INTO "Product" ("id", "name", "description", "sku", "price", "cost", "brand", "category", "itemIdAcu", "uom", "inventoryId", "warehouseId", "taxCategory", "unitCost", "averageCost") VALUES 
('prod-1', 'Xander Planter 1.5x Standard', 'Premium concrete planter with standard finish', 'XANDER-1.5-STD', 1250.00, 750.00, 'APU', 'Planters', 'ABRANCH', 'EA', 'ABRANCH', 'LOSOLIVOS', 'TAXABLE', 750.00, 750.00),
('prod-2', 'Modern Rectangular Planter', 'Contemporary rectangular concrete planter', 'MOD-RECT-24', 850.00, 500.00, 'PU', 'Planters', 'MODRECT24', 'EA', 'MODRECT24', 'LOSOLIVOS', 'TAXABLE', 500.00, 500.00),
('prod-3', 'Garden Bench with Planter', 'Combined bench and planter unit', 'BENCH-PLANTER-COMBO', 1800.00, 1100.00, 'SBS', 'Furniture', 'BENCHPLANTER', 'EA', 'BENCHPLANTER', 'LOSOLIVOS', 'TAXABLE', 1100.00, 1100.00);

INSERT INTO "Quote" ("id", "opportunityId", "accountId", "contactId", "number", "status", "amount", "expirationDate", "terms", "billTo", "shipTo", "headerDiscountPct", "tax", "taxZone", "taxRate", "shipping", "orderType", "customerIdAcu", "externalRef", "description", "shipVia", "locationId", "approved", "hold", "orderTotal", "taxTotal", "controlTotal", "orderedQty", "currencyId", "branch", "salespersonId", "leadTime", "holdReason", "customerOrder", "requestedOn", "premiumFreightAmt", "marginAmt", "lineTotal") VALUES 
('quote-1', 'opp-1', 'acc-1', 'cont-1', 'QT1042884', 'DRAFT', 145520.00, '2025-08-23', '5050', '{"company": "CHARLESTON PLACE PROPCO LLC C/O THE CARDY GROUP", "address": "Suite 300, Toronto, ON, M4T 1W1, CA", "contact": "CAITLIN LEMESURIER | 416.355.3532 | caitlin.lemesurier@thecardygroup.com"}', '{"company": "CHARLESTON PLACE HOTEL C/O: SMITH DRAY LINE", "address": "8350 Patriot Boulevard, North Charleston, SC, 29418, US", "contact": "MELODY PALMER | 843-804-8088 | caitlin.lemesurier@thecardygroup.com"}', 0, 0, 'AVALARA', 0, 2314.54, 'QT', '1000093', 'PO 1217-0134', '1.5 x standard Xander pricing, per LD', 'CCWOLWDA', 'LOSOLIVOS', false, false, 145520.00, 0, 145520.00, 1, 'USD', 'PU', 'CMC-MF', '8-9 Weeks', 'Ready to Convert', 'PO 1217-0134', '2024-08-26', 2314.54, 0, 145520.00);

INSERT INTO "QuoteLine" ("id", "quoteId", "productId", "productName", "quantity", "unitPrice", "lineTotal", "discountPct", "brand", "finish", "color", "dimensions", "inventoryId", "lineDescription", "orderQty", "extendedPrice", "taxCategory", "taxZone", "uom", "warehouseId", "branch", "salespersonId", "lineNbr", "lineType", "account", "unitCost", "averageCost", "discountAmount", "discountedUnitPrice", "completed", "commissionable", "freeItem", "markForPO", "openQty", "qtyOnShipments", "requestedOn", "schedOrderDate", "shipOn", "shippingRule", "shipToLocation", "unbilledAmount", "overshipThreshold", "undershipThreshold", "marginAmt") VALUES 
('line-1', 'quote-1', 'prod-1', 'Xander Planter 1.5x Standard', 100, 1250.00, 125000.00, 0, 'APU', 'Standard', 'Natural', '1.5x Standard', 'ABRANCH', 'Xander Planter 1.5x Standard with premium finish', 100, 125000.00, 'TAXABLE', 'AVALARA', 'EA', 'LOSOLIVOS', 'PU', 'CMC-MF', 1, 'Goods for Inventory', '40017', 750.00, 750.00, 0, 1250.00, false, true, false, false, 100, 0, '2024-08-26', '2024-10-26', '2024-11-26', 'Standard', 'North Charleston', 125000.00, 0, 0, 50000.00),
('line-2', 'quote-1', 'prod-2', 'Modern Rectangular Planter', 25, 850.00, 21250.00, 0, 'PU', 'Matte', 'White', '24x12x8', 'MODRECT24', 'Modern Rectangular Planter with matte finish', 25, 21250.00, 'TAXABLE', 'AVALARA', 'EA', 'LOSOLIVOS', 'PU', 'CMC-MF', 2, 'Goods for Inventory', '40017', 500.00, 500.00, 0, 850.00, false, true, false, false, 25, 0, '2024-08-26', '2024-10-26', '2024-11-26', 'Standard', 'North Charleston', 21250.00, 0, 0, 8750.00);

-- Create Row Level Security (RLS) policies
ALTER TABLE "Lead" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Contact" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Opportunity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Quote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuoteLine" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Invoice" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Email" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (basic - allow all for now, customize as needed)
CREATE POLICY "Enable all access for authenticated users" ON "Lead" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "Account" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "Contact" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "Opportunity" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "Quote" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "QuoteLine" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "Product" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "Order" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "Invoice" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "Email" FOR ALL USING (true);
CREATE POLICY "Enable all access for authenticated users" ON "User" FOR ALL USING (true);

-- Grant necessary permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres;
