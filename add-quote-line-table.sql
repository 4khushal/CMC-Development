-- Create QuoteLine table for storing quote line items in Supabase
-- Note: No foreign key constraint to allow storing line items independently
CREATE TABLE IF NOT EXISTS "QuoteLine" (
    "id" TEXT NOT NULL,
    "quoteId" TEXT NOT NULL,
    "productId" TEXT,
    "productName" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPrice" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "lineTotal" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "discountPct" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "brand" TEXT NOT NULL DEFAULT 'APU',
    "finish" TEXT,
    "color" TEXT,
    "dimensions" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    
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
    "requestedOn" TIMESTAMP,
    "schedOrderDate" TIMESTAMP,
    "shipOn" TIMESTAMP,
    "shippingRule" TEXT,
    "shipToLocation" TEXT,
    "unbilledAmount" DECIMAL(65,30),
    "overshipThreshold" DECIMAL(65,30),
    "undershipThreshold" DECIMAL(65,30),
    "marginAmt" DECIMAL(65,30),
    
    CONSTRAINT "QuoteLine_pkey" PRIMARY KEY ("id")
    -- NO FOREIGN KEY CONSTRAINT to allow storing line items independently
);

-- Drop the foreign key constraint if it exists
ALTER TABLE "QuoteLine" DROP CONSTRAINT IF EXISTS "QuoteLine_quoteId_fkey";

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS "QuoteLine_quoteId_idx" ON "QuoteLine"("quoteId");
CREATE INDEX IF NOT EXISTS "QuoteLine_productId_idx" ON "QuoteLine"("productId");

