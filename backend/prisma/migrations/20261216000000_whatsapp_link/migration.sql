CREATE TABLE "consumer_whatsapp_links" (
  "userId" TEXT PRIMARY KEY REFERENCES "consumer_plans" ("userId") ON DELETE CASCADE ON UPDATE CASCADE,
  "challenge" TEXT UNIQUE,
  "expiresAt" TIMESTAMP(3),
  "senderHash" TEXT UNIQUE,
  "linkedAt" TIMESTAMP(3),
  "lastReplyAt" TIMESTAMP(3),
  CHECK (("challenge" IS NOT NULL AND "expiresAt" IS NOT NULL AND "senderHash" IS NULL AND "linkedAt" IS NULL)
      OR ("challenge" IS NULL AND "expiresAt" IS NULL AND "senderHash" IS NOT NULL AND "linkedAt" IS NOT NULL))
);

-- SR
