-- Enable Row Level Security on all tables and grant full access to the
-- "postgres" role (used by Supabase connection pooler / Prisma backend).
-- This blocks Supabase's auto-exposed REST API roles (anon, authenticated)
-- from directly reading, inserting, updating, or deleting data.

-- ============================================================
-- 1. Enable RLS on every application table
-- ============================================================

ALTER TABLE "User"                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserSession"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CareProfile"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "HairProfile"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "HairAssessment"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "HairAssessmentSession"  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "HairAssessmentTurn"     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Brand"                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProductCategory"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product"                ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Cart"                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CartItem"               ENABLE ROW LEVEL SECURITY;
ALTER TABLE "HairRoutine"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "HairRoutineItem"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProductImage"           ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProductPriceSnapshot"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "_prisma_migrations" ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 2. Create permissive policies for the "postgres" role
--    (the role that Prisma connects through via Supabase pooler)
-- ============================================================

CREATE POLICY "allow_postgres_all" ON "User"                   FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "UserSession"            FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "CareProfile"            FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "HairProfile"            FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "HairAssessment"         FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "HairAssessmentSession"  FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "HairAssessmentTurn"     FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "Brand"                  FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "ProductCategory"        FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "Product"                FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "Cart"                   FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "CartItem"               FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "HairRoutine"            FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "HairRoutineItem"        FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "ProductImage"           FOR ALL TO postgres USING (true) WITH CHECK (true);
CREATE POLICY "allow_postgres_all" ON "ProductPriceSnapshot"   FOR ALL TO postgres USING (true) WITH CHECK (true);
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = '_prisma_migrations') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = '_prisma_migrations' AND policyname = 'allow_postgres_all') THEN
      CREATE POLICY "allow_postgres_all" ON "_prisma_migrations" FOR ALL TO postgres USING (true) WITH CHECK (true);
    END IF;
  END IF;
END $$;

-- ============================================================
-- 3. Revoke default privileges from anon and authenticated roles
--    on all application tables (defense in depth)
-- ============================================================

REVOKE ALL ON "User"                   FROM anon, authenticated;
REVOKE ALL ON "UserSession"            FROM anon, authenticated;
REVOKE ALL ON "CareProfile"            FROM anon, authenticated;
REVOKE ALL ON "HairProfile"            FROM anon, authenticated;
REVOKE ALL ON "HairAssessment"         FROM anon, authenticated;
REVOKE ALL ON "HairAssessmentSession"  FROM anon, authenticated;
REVOKE ALL ON "HairAssessmentTurn"     FROM anon, authenticated;
REVOKE ALL ON "Brand"                  FROM anon, authenticated;
REVOKE ALL ON "ProductCategory"        FROM anon, authenticated;
REVOKE ALL ON "Product"                FROM anon, authenticated;
REVOKE ALL ON "Cart"                   FROM anon, authenticated;
REVOKE ALL ON "CartItem"               FROM anon, authenticated;
REVOKE ALL ON "HairRoutine"            FROM anon, authenticated;
REVOKE ALL ON "HairRoutineItem"        FROM anon, authenticated;
REVOKE ALL ON "ProductImage"           FROM anon, authenticated;
REVOKE ALL ON "ProductPriceSnapshot"   FROM anon, authenticated;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = '_prisma_migrations') THEN
    REVOKE ALL ON "_prisma_migrations" FROM anon, authenticated;
  END IF;
END $$;

-- ============================================================
-- 4. Revoke default privileges for future tables too
-- ============================================================

ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM authenticated;

