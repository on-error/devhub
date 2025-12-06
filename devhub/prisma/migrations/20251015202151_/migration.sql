/*
  Warnings:

  - You are about to drop the column `idName` on the `Integration` table. All the data in the column will be lost.
  - Added the required column `providerName` to the `Integration` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Integration" DROP COLUMN "idName",
ADD COLUMN     "providerName" TEXT NOT NULL;
