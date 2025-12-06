/*
  Warnings:

  - Added the required column `idName` to the `Integration` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Integration" ADD COLUMN     "idName" TEXT NOT NULL;
