-- AlterTable
ALTER TABLE "lesson_progress" ADD COLUMN     "lastViewedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "lesson_progress_userId_lastViewedAt_idx" ON "lesson_progress"("userId", "lastViewedAt");
