ALTER TABLE "listening_questions"
ADD COLUMN "durationSeconds" INTEGER,
ADD CONSTRAINT "listening_questions_duration_seconds_check"
CHECK ("durationSeconds" BETWEEN 1 AND 3600);
