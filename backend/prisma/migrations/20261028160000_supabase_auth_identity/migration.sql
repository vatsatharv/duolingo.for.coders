ALTER TABLE "User" RENAME COLUMN "clerkId" TO "authUserId";

CREATE UNIQUE INDEX "XpTransaction_userId_reference_key" ON "XpTransaction"("userId", "reference");
