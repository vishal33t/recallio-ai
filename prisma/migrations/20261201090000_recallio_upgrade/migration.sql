-- Recallio upgrade: additive, non-destructive changes only.
-- No existing column is altered or dropped, so existing rows are untouched.

-- AlterTable
ALTER TABLE "Screenshot"
  ADD COLUMN "contentHash" TEXT,
  ADD COLUMN "processingError" TEXT,
  ADD COLUMN "processedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "ExtractedInformation"
  ADD COLUMN "details" JSONB;

-- CreateIndex
CREATE INDEX "Screenshot_userId_createdAt_idx" ON "Screenshot"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Screenshot_userId_category_idx" ON "Screenshot"("userId", "category");

-- CreateIndex
CREATE INDEX "Screenshot_userId_contentHash_idx" ON "Screenshot"("userId", "contentHash");

-- CreateIndex
CREATE INDEX "Reminder_userId_remindAt_idx" ON "Reminder"("userId", "remindAt");

-- CreateIndex
CREATE INDEX "Reminder_completed_remindAt_idx" ON "Reminder"("completed", "remindAt");
