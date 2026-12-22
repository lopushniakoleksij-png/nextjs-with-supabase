-- Offqira production pre-backup metadata check. NO DML, NO DDL, NO row contents.
-- Run only with an authorised read-only SQL connection. Review output privately.
-- In CI this is also exercised against disposable synthetic recovery database.
BEGIN READ ONLY;
SELECT jsonb_build_object(
  'database', current_database(),
  'postgres_version', current_setting('server_version'),
  'tables', (
    SELECT coalesce(
      jsonb_agg(
        jsonb_build_object(
          'name', c.relname,
          'rls_enabled', c.relrowsecurity,
          'force_rls', c.relforcerowsecurity
        ) ORDER BY c.relname
      ), '[]'::jsonb
    )
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
      AND c.relname IN
        ('profiles', 'stores', 'promo_codes', 'promo_clicks', 'promo_votes')
  ),
  'policy_counts', (
    SELECT coalesce(
      jsonb_agg(
        jsonb_build_object('table',tablename,'policies',policies) ORDER BY tablename
      ), '[]'::jsonb
    )
    FROM (
      SELECT tablename,count(*) AS policies
      FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename IN
          ('profiles', 'stores', 'promo_codes', 'promo_clicks', 'promo_votes')
      GROUP BY tablename
    ) counts
  ),
  'record_counts', jsonb_build_object(
    'profiles', (SELECT count(*) FROM public.profiles),
    'stores', (SELECT count(*) FROM public.stores),
    'promo_codes', (SELECT count(*) FROM public.promo_codes),
    'promo_clicks', (SELECT count(*) FROM public.promo_clicks),
    'promo_votes', (SELECT count(*) FROM public.promo_votes)
  )
) AS backup_preflight_metadata;
ROLLBACK;
