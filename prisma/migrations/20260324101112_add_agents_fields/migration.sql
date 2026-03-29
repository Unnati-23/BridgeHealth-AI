-- AlterTable
ALTER TABLE "UserProfile" ADD COLUMN "name" TEXT;
ALTER TABLE "UserProfile" ADD COLUMN "zipCode" TEXT;

-- CreateTable
CREATE TABLE "FollowUp" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "recordId" TEXT NOT NULL,
    "dueAt" DATETIME NOT NULL,
    "sent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_HealthRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "severity" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "symptoms" TEXT NOT NULL,
    "analysis" TEXT NOT NULL,
    "agentLog" TEXT,
    "carePlan" TEXT,
    "medications" TEXT,
    "trendAnalysis" TEXT,
    "nearbyClinics" TEXT,
    "appointmentPrep" TEXT,
    "followupScheduled" BOOLEAN NOT NULL DEFAULT false,
    "followupSent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_HealthRecord" ("agentLog", "analysis", "carePlan", "createdAt", "id", "severity", "summary", "symptoms") SELECT "agentLog", "analysis", "carePlan", "createdAt", "id", "severity", "summary", "symptoms" FROM "HealthRecord";
DROP TABLE "HealthRecord";
ALTER TABLE "new_HealthRecord" RENAME TO "HealthRecord";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
