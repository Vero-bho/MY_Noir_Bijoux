-- Link application profiles to Supabase Auth users without storing passwords here.
-- Existing password values are preserved, but made nullable; new profiles store NULL.
ALTER TABLE "users"
  ALTER COLUMN "password" DROP NOT NULL;

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "supabaseUid" UUID;

CREATE UNIQUE INDEX IF NOT EXISTS "users_supabaseUid_key"
  ON "users"("supabaseUid");
