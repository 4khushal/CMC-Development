-- Add owner_code column to Lead table
ALTER TABLE "Lead" 
ADD COLUMN IF NOT EXISTS "owner_code" TEXT;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS "Lead_owner_code_idx" ON "Lead"("owner_code");

-- Add comment to document the field
COMMENT ON COLUMN "Lead"."owner_code" IS 'Salesperson ID for lead assignment';
