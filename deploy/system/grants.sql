-- Least-privilege grants for the API role. Re-run after adding routes/tables.
GRANT USAGE ON SCHEMA public TO hoian_app;

GRANT SELECT ON
  locations,
  categories,
  tags,
  places,
  place_contents,
  place_media,
  place_tags,
  place_media_assignments,
  contributors,
  local_voices
TO hoian_app;