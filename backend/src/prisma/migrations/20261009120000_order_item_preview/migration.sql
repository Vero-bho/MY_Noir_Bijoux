-- Keep a display snapshot for order items so custom designs can be previewed
-- even if the underlying cart or saved build changes later.
ALTER TABLE "order_items"
ADD COLUMN IF NOT EXISTS "preview" JSONB;
