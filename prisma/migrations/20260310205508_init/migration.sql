-- CreateTable
CREATE TABLE "Guild" (
    "communityId" TEXT NOT NULL PRIMARY KEY,
    "pronouns" BOOLEAN NOT NULL DEFAULT false,
    "gender" BOOLEAN NOT NULL DEFAULT false,
    "sexuality" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "GuildRole" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "communityId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    CONSTRAINT "GuildRole_communityId_fkey" FOREIGN KEY ("communityId") REFERENCES "Guild" ("communityId") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserRole" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" TEXT NOT NULL,
    "communityId" TEXT NOT NULL,
    "roleName" TEXT NOT NULL,
    "category" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "UserGlobal" (
    "userId" TEXT NOT NULL PRIMARY KEY,
    "enabled" BOOLEAN NOT NULL DEFAULT false
);

-- CreateIndex
CREATE UNIQUE INDEX "GuildRole_communityId_roleId_key" ON "GuildRole"("communityId", "roleId");

-- CreateIndex
CREATE UNIQUE INDEX "UserRole_userId_communityId_roleName_key" ON "UserRole"("userId", "communityId", "roleName");
