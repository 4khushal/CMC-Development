-- Complete Database Schema for Carlsbad Manufacturing CRM
-- Run this in your Supabase SQL Editor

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

-- Create Lead table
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
    "acumaticaStatus" "AcumaticaStatus" NOT NULL DEFAULT 'PENDING',
    "acumaticaId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,
    "taxZone" TEXT,
    "taxRegistrationId" TEXT,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- Create Account table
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
    "acumaticaStatus" "AcumaticaStatus" NOT NULL DEFAULT 'PENDING',
    "acumaticaId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,
    "taxZone" TEXT,
    "taxRegistrationId" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- Create Contact table
CREATE TABLE "Contact" (
    "id" TEXT NOT NULL,
    "accountId" TEXT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "title" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "brand" "Brand",
    "dataSource" "DataSource",
    "jobTitle" TEXT,
    "role" "ContactRole",
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contact_pkey" PRIMARY KEY ("id")
);

-- Create Opportunity table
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
    "acumaticaStatus" "AcumaticaStatus" NOT NULL DEFAULT 'PENDING',
    "acumaticaId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,

    CONSTRAINT "Opportunity_pkey" PRIMARY KEY ("id")
);

-- Create Quote table with all Acumatica fields
CREATE TABLE "Quote" (
    "id" TEXT NOT NULL,
    "opportunityId" TEXT NOT NULL,
    "accountId" TEXT,
    "number" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "amount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "subTotal" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "expirationDate" TIMESTAMP(3),
    "date" TIMESTAMP(3),
    "requestedOn" TIMESTAMP(3),
    "closeDate" TIMESTAMP(3),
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
    
    -- Acumatica Integration Fields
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
    
    -- Additional Advanced Form Fields
    "leadTime" TEXT,
    "holdReason" TEXT,
    "customerOrder" TEXT,
    "customAttributes" JSONB,

    CONSTRAINT "Quote_pkey" PRIMARY KEY ("id")
);

-- Create QuoteLine table with all Acumatica fields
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
    
    -- Acumatica Integration Fields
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

    CONSTRAINT "QuoteLine_pkey" PRIMARY KEY ("id")
);

-- Create Product table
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
    "itemIdAcu" TEXT,
    "uom" TEXT DEFAULT 'EA',

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- Create Order table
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
    "acumaticaStatus" "AcumaticaStatus" NOT NULL DEFAULT 'PENDING',
    "acumaticaId" TEXT,
    "acumaticaSyncAt" TIMESTAMP(3),
    "acumaticaSyncError" TEXT,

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

-- Add foreign key constraints
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Opportunity" ADD CONSTRAINT "Opportunity_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Opportunity" ADD CONSTRAINT "Opportunity_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Quote" ADD CONSTRAINT "Quote_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "QuoteLine" ADD CONSTRAINT "QuoteLine_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Order" ADD CONSTRAINT "Order_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Create indexes for better performance
CREATE INDEX "Lead_email_idx" ON "Lead"("email");
CREATE INDEX "Lead_status_idx" ON "Lead"("status");
CREATE INDEX "Lead_brand_idx" ON "Lead"("brand");
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");

CREATE INDEX "Account_name_idx" ON "Account"("name");
CREATE INDEX "Account_type_idx" ON "Account"("type");
CREATE INDEX "Account_createdAt_idx" ON "Account"("createdAt");

CREATE INDEX "Contact_accountId_idx" ON "Contact"("accountId");
CREATE INDEX "Contact_email_idx" ON "Contact"("email");

CREATE INDEX "Opportunity_accountId_idx" ON "Opportunity"("accountId");
CREATE INDEX "Opportunity_stage_idx" ON "Opportunity"("stage");
CREATE INDEX "Opportunity_createdAt_idx" ON "Opportunity"("createdAt");

CREATE INDEX "Quote_opportunityId_idx" ON "Quote"("opportunityId");
CREATE INDEX "Quote_number_idx" ON "Quote"("number");
CREATE INDEX "Quote_status_idx" ON "Quote"("status");
CREATE INDEX "Quote_createdAt_idx" ON "Quote"("createdAt");

CREATE INDEX "QuoteLine_quoteId_idx" ON "QuoteLine"("quoteId");
CREATE INDEX "QuoteLine_productId_idx" ON "QuoteLine"("productId");

CREATE INDEX "Product_sku_idx" ON "Product"("sku");
CREATE INDEX "Product_brand_idx" ON "Product"("brand");
CREATE INDEX "Product_isActive_idx" ON "Product"("isActive");

CREATE INDEX "Order_quoteId_idx" ON "Order"("quoteId");
CREATE INDEX "Order_number_idx" ON "Order"("number");
CREATE INDEX "Order_status_idx" ON "Order"("status");

CREATE INDEX "Invoice_orderId_idx" ON "Invoice"("orderId");
CREATE INDEX "Invoice_number_idx" ON "Invoice"("number");
CREATE INDEX "Invoice_status_idx" ON "Invoice"("status");

CREATE INDEX "Email_relatedType_relatedId_idx" ON "Email"("relatedType", "relatedId");
CREATE INDEX "Email_sentAt_idx" ON "Email"("sentAt");

CREATE INDEX "User_email_idx" ON "User"("email");
CREATE INDEX "User_role_idx" ON "User"("role");

-- Create ErrorLog table
CREATE TABLE "ErrorLog" (
    "id" TEXT NOT NULL,
    "relatedType" TEXT,
    "relatedId" TEXT,
    "stage" TEXT NOT NULL,
    "userFriendly" TEXT NOT NULL,
    "raw" TEXT NOT NULL,
    "retryable" BOOLEAN NOT NULL DEFAULT false,
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ErrorLog_pkey" PRIMARY KEY ("id")
);

-- Create indexes for ErrorLog
CREATE INDEX "ErrorLog_relatedType_relatedId_idx" ON "ErrorLog"("relatedType", "relatedId");
CREATE INDEX "ErrorLog_retryable_idx" ON "ErrorLog"("retryable");
CREATE INDEX "ErrorLog_createdAt_idx" ON "ErrorLog"("createdAt");

-- Create unique constraints
CREATE UNIQUE INDEX "Lead_email_key" ON "Lead"("email");
CREATE UNIQUE INDEX "Account_name_key" ON "Account"("name");
CREATE UNIQUE INDEX "Quote_number_key" ON "Quote"("number");
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE UNIQUE INDEX "Order_number_key" ON "Order"("number");
CREATE UNIQUE INDEX "Invoice_number_key" ON "Invoice"("number");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
