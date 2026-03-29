-- CreateTable
CREATE TABLE "HealthRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "severity" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "symptoms" TEXT NOT NULL,
    "analysis" TEXT NOT NULL,
    "agentLog" TEXT,
    "carePlan" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
