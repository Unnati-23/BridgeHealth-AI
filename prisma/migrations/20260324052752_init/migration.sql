-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "userEmail" TEXT,
    "caregiverEmail" TEXT,
    "caregiverPhone" TEXT,
    "updatedAt" DATETIME NOT NULL
);
