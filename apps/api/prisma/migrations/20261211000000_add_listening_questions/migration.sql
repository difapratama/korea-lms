-- CreateEnum
CREATE TYPE "ListeningQuestionStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "listening_questions" (
    "id" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "audioUrl" TEXT NOT NULL,
    "options" TEXT[] NOT NULL,
    "correctIndex" INTEGER NOT NULL,
    "transcript" TEXT,
    "explanation" TEXT NOT NULL,
    "status" "ListeningQuestionStatus" NOT NULL DEFAULT 'DRAFT',
    "revision" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "listening_questions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listening_questions_options_check" CHECK (cardinality("options") = 4),
    CONSTRAINT "listening_questions_correctIndex_check" CHECK ("correctIndex" BETWEEN 0 AND 3)
);

-- CreateIndex
CREATE INDEX "listening_questions_status_createdAt_idx" ON "listening_questions"("status", "createdAt");
