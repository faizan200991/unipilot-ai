-- ==============================================================================
-- UniPilot AI - Supabase PostgreSQL Database Schema & Security Policies
-- ==============================================================================
-- This script provisions the relational schema for UniPilot AI.
-- Features:
-- 1. Tables for profiles, tasks, study_sessions, course_documents, and deadline_alerts.
-- 2. Strict Row Level Security (RLS) on all user-owned tables.
-- 3. Automatic updated_at triggers and foreign keys to auth.users.
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. PROFILES TABLE (User Academic Preferences & Daily Target)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    university TEXT DEFAULT 'University Campus',
    major TEXT DEFAULT 'Computer Science',
    academic_year TEXT DEFAULT 'Year 2',
    target_study_hours_per_day NUMERIC(3, 1) DEFAULT 3.5 CHECK (target_study_hours_per_day >= 0.5 AND target_study_hours_per_day <= 16.0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 4. COURSE_DOCUMENTS TABLE (Uploaded Syllabi & Assignment Briefs)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    course_code TEXT NOT NULL,
    document_title TEXT NOT NULL,
    file_name TEXT,
    raw_text TEXT,
    extracted_metadata JSONB DEFAULT '{}'::jsonb,
    is_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_course_documents_user ON public.course_documents(user_id);

ALTER TABLE public.course_documents ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. TASKS TABLE (Assignments, Problem Sets, Projects, Exams)
-- -----------------------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE task_priority AS ENUM ('High', 'Medium', 'Low');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
    CREATE TYPE task_status AS ENUM ('pending', 'completed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL CHECK (char_length(title) > 0 AND char_length(title) <= 200),
    subject TEXT NOT NULL CHECK (char_length(subject) > 0 AND char_length(subject) <= 50),
    task_type TEXT NOT NULL DEFAULT 'assignment' CHECK (task_type IN ('assignment', 'exam', 'project', 'reading', 'other')),
    deadline TIMESTAMPTZ, -- Nullable to honestly represent unspecified/unconfirmed deadlines
    estimated_hours NUMERIC(4, 1) NOT NULL DEFAULT 2.0 CHECK (estimated_hours >= 0.25 AND estimated_hours <= 120.0),
    priority task_priority NOT NULL DEFAULT 'Medium',
    status task_status NOT NULL DEFAULT 'pending',
    notes TEXT DEFAULT '',
    source_document_id UUID REFERENCES public.course_documents(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_deadline ON public.tasks(user_id, deadline ASC);
CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON public.tasks(user_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_source_doc ON public.tasks(source_document_id);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. STUDY_SESSIONS TABLE (Generated & Manual Study Blocks)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.study_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
    session_title TEXT NOT NULL,
    task_title TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    session_date DATE NOT NULL,
    duration_hours NUMERIC(3, 1) NOT NULL DEFAULT 1.5 CHECK (duration_hours >= 0.25 AND duration_hours <= 8.0),
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_study_sessions_user_date ON public.study_sessions(user_id, session_date ASC);

ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 5. DEADLINE_ALERTS TABLE (Notifications & Automation Audit Trail)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.deadline_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    alert_type TEXT NOT NULL CHECK (alert_type IN ('overdue', 'critical_24h', 'warning_48h', 'upcoming_7d')),
    message TEXT NOT NULL,
    task_title TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL DEFAULT '',
    deadline TIMESTAMPTZ,
    hours_left NUMERIC NOT NULL DEFAULT 0,
    recommended_action TEXT NOT NULL DEFAULT '',
    channel TEXT NOT NULL DEFAULT 'in_app',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    dispatched_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_deadline_alerts_user ON public.deadline_alerts(user_id, dispatched_at DESC);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_dedup ON public.deadline_alerts(user_id, task_id, alert_type, dispatched_at DESC);

ALTER TABLE public.deadline_alerts ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- Zero cross-tenant data leaks. Users only ever query/write their own data.
-- -----------------------------------------------------------------------------

-- Profiles Policies
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Tasks Policies
CREATE POLICY "Users can view their own tasks"
    ON public.tasks FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tasks"
    ON public.tasks FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks"
    ON public.tasks FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks"
    ON public.tasks FOR DELETE
    USING (auth.uid() = user_id);

-- Study Sessions Policies
CREATE POLICY "Users can view their own study sessions"
    ON public.study_sessions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own study sessions"
    ON public.study_sessions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own study sessions"
    ON public.study_sessions FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own study sessions"
    ON public.study_sessions FOR DELETE
    USING (auth.uid() = user_id);

-- Course Documents Policies
CREATE POLICY "Users can view their own documents"
    ON public.course_documents FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own documents"
    ON public.course_documents FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own documents"
    ON public.course_documents FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own documents"
    ON public.course_documents FOR DELETE
    USING (auth.uid() = user_id);

-- Deadline Alerts Policies
CREATE POLICY "Users can view their own deadline alerts"
    ON public.deadline_alerts FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own alerts"
    ON public.deadline_alerts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own alerts"
    ON public.deadline_alerts FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own alerts"
    ON public.deadline_alerts FOR DELETE
    USING (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 7. AUTOMATIC USER PROFILE CREATION TRIGGER
-- When a user registers via Supabase Auth, securely initialize their profile.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, university, major, academic_year, target_study_hours_per_day)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'university', 'University Campus'),
        COALESCE(NEW.raw_user_meta_data->>'major', 'General Studies'),
        COALESCE(NEW.raw_user_meta_data->>'academic_year', 'Year 1'),
        3.5
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 8. AUTOMATIC TIMESTAMP TRIGGER
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_profiles_updated_at ON public.profiles;
CREATE TRIGGER tr_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at_column();

DROP TRIGGER IF EXISTS tr_tasks_updated_at ON public.tasks;
CREATE TRIGGER tr_tasks_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at_column();

DROP TRIGGER IF EXISTS tr_study_sessions_updated_at ON public.study_sessions;
CREATE TRIGGER tr_study_sessions_updated_at
    BEFORE UPDATE ON public.study_sessions
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at_column();

