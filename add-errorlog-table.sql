-- Add ErrorLog table to existing Supabase database
-- Run this in your Supabase SQL Editor

-- Create ErrorLog table
CREATE TABLE IF NOT EXISTS "ErrorLog" (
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
CREATE INDEX IF NOT EXISTS "ErrorLog_relatedType_relatedId_idx" ON "ErrorLog"("relatedType", "relatedId");
CREATE INDEX IF NOT EXISTS "ErrorLog_retryable_idx" ON "ErrorLog"("retryable");
CREATE INDEX IF NOT EXISTS "ErrorLog_createdAt_idx" ON "ErrorLog"("createdAt");
