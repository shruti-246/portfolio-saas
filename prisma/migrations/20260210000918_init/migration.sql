-- DropForeignKey
ALTER TABLE "Section" DROP CONSTRAINT "Section_portfolioId_fkey";

-- DropForeignKey
ALTER TABLE "SectionItem" DROP CONSTRAINT "SectionItem_sectionId_fkey";

-- AlterTable
ALTER TABLE "Section" ALTER COLUMN "order" SET DEFAULT 0;

-- AlterTable
ALTER TABLE "SectionItem" ALTER COLUMN "order" SET DEFAULT 0;

-- AddForeignKey
ALTER TABLE "Section" ADD CONSTRAINT "Section_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SectionItem" ADD CONSTRAINT "SectionItem_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE CASCADE ON UPDATE CASCADE;
