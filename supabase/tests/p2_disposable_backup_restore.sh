#!/usr/bin/env bash
# Disposable synthetic backup/restore rehearsal only. Never targets live Supabase.
set -euo pipefail
umask 077
source_db=offqira_recovery_source
restored_db=offqira_recovery_restored
if [[ "$PGHOST" != "127.0.0.1" || "$PGPORT" != "5432" || "$PGUSER" != "postgres" || "$PGDATABASE" != "$source_db" || "$OFFQIRA_CI_DISPOSABLE_ONLY" != "yes" ]]; then
  echo 'FAIL_CLOSED: expected synthetic CI database on 127.0.0.1:5432' >&2
  exit 1
fi
if [[ "$(psql -Atqc 'select current_database()')" != "$source_db" ]]; then
  echo 'FAIL_CLOSED: source database mismatch' >&2
  exit 1
fi
if psql -Atqc "select datname from pg_database where datname='$restored_db'" | grep -qx "$restored_db"; then
  echo 'FAIL_CLOSED: target database exists' >&2
  exit 1
fi
psql -v ON_ERROR_STOP=1 -f supabase/tests/p2_ci_schema.sql >/dev/null
psql -v ON_ERROR_STOP=1 -f supabase/migrations/20261012230000_p2_public_promos_require_active_store.sql >/dev/null
psql -v ON_ERROR_STOP=1 <<'SQL' >/dev/null
insert into public.profiles (id,role,email)
values ('00000000-0000-4000-8000-000000000301','admin','synthetic@example.invalid');
insert into public.stores (id,slug,name,is_active)
values ('00000000-0000-4000-8000-000000000101','restore-fixture','Synthetic QA Merchant',true);
insert into public.promo_codes
  (id,store_id,code,title,destination_url,approved,is_active,expires_at)
values (
 '00000000-0000-4000-8000-000000000201',
 '00000000-0000-4000-8000-000000000101',
 'RESTOREONLY','Synthetic restore evidence','https://example.invalid',
 true,true,now() + interval '1 year'
);
SQL
archive="$(mktemp /tmp/offqira-synthetic-backup.XXXXXX.dump)"
before="$(mktemp /tmp/offqira-recovery-before.XXXXXX)"
after="$(mktemp /tmp/offqira-recovery-after.XXXXXX)"
trap 'rm -f "$archive" "$before" "$after"' EXIT
pg_dump --format=custom --no-owner --schema=public --schema=auth \
 --file="$archive" --dbname="$source_db"
test -s "$archive"
createdb --template=template0 --maintenance-db=postgres "$restored_db"
pg_restore --clean --if-exists --no-owner --exit-on-error \
 --dbname="$restored_db" "$archive" >/dev/null

snapshot_sql="$(cat <<'SQL'
select jsonb_build_object(
 'profiles',(select count(*) from public.profiles),
 'stores',(select count(*) from public.stores),
 'promos',(select count(*) from public.promo_codes),
 'clicks',(select count(*) from public.promo_clicks),
 'votes',(select count(*) from public.promo_votes),
 'active',(select is_active from public.stores where slug='restore-fixture'),
 'promo_code',(select code from public.promo_codes where id='00000000-0000-4000-8000-000000000201'),
 'rls',(select jsonb_agg(jsonb_build_object('name',c.relname,'enabled',c.relrowsecurity) order by c.relname)
      from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='public' and c.relkind='r'
       and c.relname in ('profiles','stores','promo_codes','promo_clicks','promo_votes')),
 'policies',(select jsonb_agg(jsonb_build_object('table',tablename,'policy',policyname,
        'command',cmd,'roles',roles,'qual',qual,'check',with_check) order by tablename,policyname)
        from pg_policies where schemaname='public'),
 'functions',(select jsonb_agg(jsonb_build_object('name',p.proname,'definition',pg_get_functiondef(p.oid))
        order by p.proname) from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='public' and p.proname in ('record_promo_click','record_promo_vote'))
)::text;
SQL
)"
psql --dbname="$source_db" -Atqc "$snapshot_sql" > "$before"
psql --dbname="$restored_db" -Atqc "$snapshot_sql" > "$after"
cmp -s "$before" "$after" || { echo 'RESTORE_COMPARISON=FAIL' >&2; exit 1; }
# Exercise the reusable metadata-only, read-only pre-backup check on restored synthetic data.
psql -v ON_ERROR_STOP=1 --dbname="$restored_db" \
 -f supabase/tests/p0_readonly_backup_preflight.sql >/dev/null
echo 'READONLY_BACKUP_PREFLIGHT_SYNTHETIC=PASS'
psql -v ON_ERROR_STOP=1 --dbname="$restored_db" <<'SQL' >/dev/null
do $assert$
begin
 if not exists (
  select 1 from pg_policies
  where schemaname='public' and tablename='promo_codes'
    and policyname='Anonymous read live promos' and qual like '%stores%'
 ) then raise exception 'restored parent-store policy missing'; end if;
 if (select count(*) from public.stores) <> 1 or
    (select count(*) from public.promo_codes) <> 1 then
  raise exception 'restored synthetic data missing'; end if;
 if (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
     where n.nspname='public' and c.relname in
       ('profiles','stores','promo_codes','promo_clicks','promo_votes')
       and c.relrowsecurity) <> 5 then
  raise exception 'restored RLS disabled'; end if;
end
$assert$;
SQL
psql -v ON_ERROR_STOP=1 --dbname="$restored_db" -c "update public.stores set is_active=false where slug='restore-fixture'" >/dev/null
anon_count="$(psql -Atq --dbname="$restored_db" -c 'set role anon; select count(*) from public.promo_codes;')"
if [[ "$anon_count" != '0' ]]; then
 echo 'RESTORED_DISABLED_STORE_VISIBILITY=FAIL' >&2
 exit 1
fi
printf '%s\n' 'SYNTHETIC_RESTORE=PASS' 'POLICIES_AND_FUNCTIONS_MATCH=PASS' \
 'RESTORED_RLS=PASS' 'RESTORED_DISABLED_STORE_VISIBILITY=PASS' \
 'PRODUCTION_BACKUP_PROOF=NOT_TESTED' 'PRODUCTION_RELEASE=NO_GO'
