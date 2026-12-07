-- 00006_tag_type_update.sql
-- Hoi An Heritage Hub: expand tag types to include 'neighborhood'
--
-- The 3 original tag types (theme, era, feature) could not express
-- *where* a place is inside Hoi An. The `locations` table models the
-- town itself; neighborhood tags model intra-town geography
-- (Old Town, An Hoi, Cam Thanh, An Bang…), which is the filter axis
-- travelers actually use to "discover the town".
--
-- Kept in sync with TAG_TYPES in src/domain/vocabulary.ts
-- (asserted by tests/db/vocabulary.test.ts).

-- ============================================================================
-- 1. Expand the tags.type CHECK constraint
-- ============================================================================

ALTER TABLE tags DROP CONSTRAINT tags_type_check;

ALTER TABLE tags ADD CONSTRAINT tags_type_check
  CHECK (type IN ('theme', 'era', 'feature', 'neighborhood'));

-- ============================================================================
-- 2. Seed neighborhood tags
-- ============================================================================

INSERT INTO tags (id, name, slug, type) VALUES
  ('old-town',   'Old Town',        'old-town',   'neighborhood'),
  ('an-hoi',     'An Hoi',          'an-hoi',     'neighborhood'),
  ('cam-thanh',  'Cam Thanh',       'cam-thanh',  'neighborhood'),
  ('an-bang',    'An Bang Beach',   'an-bang',    'neighborhood'),
  ('tra-que',    'Tra Que Village', 'tra-que',    'neighborhood'),
  ('cam-kim',    'Cam Kim Island',  'cam-kim',    'neighborhood');