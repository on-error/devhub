-- CreateTable
CREATE TABLE "TriggerDefinition" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT,
    "providerId" TEXT NOT NULL,
    "inputSchema" JSONB,
    "samplePayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TriggerDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActionDefinition" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT,
    "providerId" TEXT NOT NULL,
    "inputSchema" JSONB,
    "samplePayload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ActionDefinition_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "TriggerDefinition" ADD CONSTRAINT "TriggerDefinition_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Integration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActionDefinition" ADD CONSTRAINT "ActionDefinition_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Integration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
