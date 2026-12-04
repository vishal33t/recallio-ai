-- Recallio retention policy: allow user-configurable automatic deletion
-- of deadline memories after N days (3, 10, 20, or 30), defaulted OFF.

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "autoDeleteExpired" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "autoDeleteDays" INTEGER NOT NULL DEFAULT 30;
