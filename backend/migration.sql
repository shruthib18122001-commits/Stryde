-- Enums
CREATE TYPE "TaskCategory" AS ENUM ('HEALTH', 'WORK', 'STUDY', 'OTHER');
CREATE TYPE "Mood" AS ENUM ('LOW', 'MEDIUM', 'HIGH');
CREATE TYPE "TaskStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'DONE', 'SKIPPED');
CREATE TYPE "NotificationType" AS ENUM ('REMINDER', 'DEADLINE', 'NUDGE');

-- Users Table (UPDATED for your backend)
CREATE TABLE "users" (
    "id" BIGSERIAL PRIMARY KEY,
    "email" TEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "age" INTEGER NOT NULL DEFAULT 0,
    "gender" TEXT,
    "goal" TEXT,
    "productive_times" JSONB,
    "habits" JSONB,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "xp" INTEGER NOT NULL DEFAULT 0,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Levels Table
CREATE TABLE "levels" (
    "id" BIGSERIAL PRIMARY KEY,
    "levelNo" INTEGER NOT NULL UNIQUE,
    "levelName" TEXT NOT NULL,
    "low" INTEGER NOT NULL,
    "high" INTEGER NOT NULL,
    "reward" INTEGER NOT NULL,
    "bonus" INTEGER NOT NULL DEFAULT 0
);

-- Tasks
CREATE TABLE "tasks" (
    "id" BIGSERIAL PRIMARY KEY,
    "userId" BIGINT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "TaskStatus" NOT NULL,
    "defaultPriority" INTEGER NOT NULL DEFAULT 2,
    "category" "TaskCategory" NOT NULL DEFAULT 'OTHER'
);

-- Daily Logs
CREATE TABLE "daily_logs" (
    "id" BIGSERIAL PRIMARY KEY,
    "userId" BIGINT NOT NULL,
    "date" DATE NOT NULL,
    "tasksCompleted" INTEGER NOT NULL DEFAULT 0,
    "tasksPending" INTEGER NOT NULL DEFAULT 0,
    "focusHours" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "distractionCount" INTEGER NOT NULL DEFAULT 0,
    "mood" "Mood",
    "sleepHours" DOUBLE PRECISION,
    "performanceScore" DOUBLE PRECISION,
    UNIQUE ("userId", "date")
);

-- Daily Plans
CREATE TABLE "daily_plans" (
    "id" BIGSERIAL PRIMARY KEY,
    "userId" BIGINT NOT NULL,
    "date" DATE NOT NULL,
    "mood" INTEGER,
    "morningMessage" TEXT,
    "reasoning" TEXT,
    "tasks" JSONB,
    "chatHistory" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE ("userId", "date")
);

-- Task Status History
CREATE TABLE "task_status_history" (
    "id" BIGSERIAL PRIMARY KEY,
    "taskId" BIGINT NOT NULL,
    "date" DATE NOT NULL,
    "status" "TaskStatus" NOT NULL,
    "timeSpent" DOUBLE PRECISION,
    UNIQUE ("taskId", "date")
);

-- AI Recommendations
CREATE TABLE "ai_recommendations" (
    "id" BIGSERIAL PRIMARY KEY,
    "userId" BIGINT NOT NULL,
    "date" DATE NOT NULL,
    "recommendedTasks" JSONB NOT NULL,
    "highPriorityTasks" JSONB NOT NULL,
    "lowPriorityTasks" JSONB NOT NULL,
    "reasoning" TEXT NOT NULL,
    "accepted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE ("userId", "date")
);

-- Notifications
CREATE TABLE "notifications" (
    "id" BIGSERIAL PRIMARY KEY,
    "userId" BIGINT NOT NULL,
    "taskId" BIGINT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "message" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "openedAt" TIMESTAMP(3)
);

-- User Settings
CREATE TABLE "core_user_settings" (
    "id" BIGSERIAL PRIMARY KEY,
    "userId" BIGINT UNIQUE NOT NULL,
    "preferredStartTime" TIME,
    "preferredEndTime" TIME,
    "notificationRules" JSONB,
    "focusGoalHours" DOUBLE PRECISION,
    "sleepGoalHours" DOUBLE PRECISION
);

-- Weekly Trends
CREATE TABLE "weekly_trends" (
    "id" BIGSERIAL PRIMARY KEY,
    "userId" BIGINT NOT NULL,
    "weekStart" DATE NOT NULL,
    "avgFocusHours" DOUBLE PRECISION,
    "avgPerformanceScore" DOUBLE PRECISION,
    "mostSkippedTasks" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE ("userId", "weekStart")
);

-- Indexes
CREATE INDEX ON "tasks"("userId");
CREATE INDEX ON "daily_logs"("userId");
CREATE INDEX ON "daily_plans"("userId");
CREATE INDEX ON "task_status_history"("taskId");
CREATE INDEX ON "ai_recommendations"("userId");
CREATE INDEX ON "notifications"("userId");
CREATE INDEX ON "notifications"("taskId");
CREATE INDEX ON "weekly_trends"("userId");

-- Foreign Keys
ALTER TABLE "tasks"
ADD FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;

ALTER TABLE "daily_logs"
ADD FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;

ALTER TABLE "daily_plans"
ADD FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;

ALTER TABLE "task_status_history"
ADD FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE;

ALTER TABLE "ai_recommendations"
ADD FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;

ALTER TABLE "notifications"
ADD FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;

ALTER TABLE "notifications"
ADD FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE;

ALTER TABLE "core_user_settings"
ADD FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;

ALTER TABLE "weekly_trends"
ADD FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;