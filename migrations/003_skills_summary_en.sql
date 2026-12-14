-- Optional English overview for the /en/ detail page.
-- Empty values fall back to summary. Run ONCE (ADD COLUMN is not idempotent).
--
-- Local:  npx wrangler d1 execute cow-skill-hub --local --file=migrations/003_skills_summary_en.sql
-- Remote: npx wrangler d1 execute cow-skill-hub --remote --file=migrations/003_skills_summary_en.sql
--
-- MySQL (self-hosted):
--   ALTER TABLE skills ADD COLUMN summary_en TEXT NULL;

ALTER TABLE skills ADD COLUMN summary_en TEXT NOT NULL DEFAULT '';
