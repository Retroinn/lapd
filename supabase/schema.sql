-- Public Discord sign-in may create Supabase Auth users, but only user IDs explicitly
-- listed in site_admins can access the CMS or write site content.

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.site_admins enable row level security;
grant select on public.site_admins to authenticated;

drop policy if exists "Admins can read own admin access" on public.site_admins;
create policy "Admins can read own admin access"
  on public.site_admins
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create table if not exists public.site_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  email text,
  avatar_url text,
  last_seen_at timestamptz not null default now()
);

alter table public.site_users enable row level security;
revoke all on public.site_users from anon, authenticated;
grant select, insert, update on public.site_users to authenticated;

drop policy if exists "Users and admins can read registered users" on public.site_users;
create policy "Users and admins can read registered users"
  on public.site_users
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Users can register their own profile" on public.site_users;
create policy "Users can register their own profile"
  on public.site_users
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can update their own profile" on public.site_users;
create policy "Users can update their own profile"
  on public.site_users
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.personnel_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.personnel_access enable row level security;
revoke all on public.personnel_access from anon, authenticated;
grant select, insert, delete on public.personnel_access to authenticated;

drop policy if exists "Personnel and admins can read access list" on public.personnel_access;
create policy "Personnel and admins can read access list"
  on public.personnel_access
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can grant personnel access" on public.personnel_access;
create policy "Admins can grant personnel access"
  on public.personnel_access
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can revoke personnel access" on public.personnel_access;
create policy "Admins can revoke personnel access"
  on public.personnel_access
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

create table if not exists public.personnel_reports (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  report_type text not null,
  title text not null check (char_length(title) between 1 and 160),
  details text not null,
  form_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.personnel_reports
  add column if not exists form_data jsonb not null default '{}'::jsonb;

alter table public.personnel_reports
  drop constraint if exists personnel_reports_report_type_check;
alter table public.personnel_reports
  add constraint personnel_reports_report_type_check
  check (report_type in (
    'use_of_force',
    'investigation',
    'collision',
    'arrest',
    'incident',
    'death',
    'statement',
    'activity',
    'shift'
  ));

alter table public.personnel_reports
  drop constraint if exists personnel_reports_details_check;
alter table public.personnel_reports
  add constraint personnel_reports_details_check
  check (char_length(details) between 1 and 32000);

create index if not exists personnel_reports_author_created_idx
  on public.personnel_reports (author_id, created_at desc);

alter table public.personnel_reports enable row level security;
revoke all on public.personnel_reports from anon, authenticated;
grant select, insert on public.personnel_reports to authenticated;

drop policy if exists "Personnel can read own reports and admins can read all" on public.personnel_reports;
create policy "Personnel can read own reports and admins can read all"
  on public.personnel_reports
  for select
  to authenticated
  using (
    author_id = (select auth.uid())
    or exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Authorized personnel can submit own reports" on public.personnel_reports;
create policy "Authorized personnel can submit own reports"
  on public.personnel_reports
  for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1
      from public.personnel_access
      where user_id = (select auth.uid())
    )
  );

create table if not exists public.personnel_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_display_name text not null check (char_length(sender_display_name) between 1 and 100),
  sender_avatar_url text,
  subject text not null check (char_length(subject) between 1 and 160),
  body text not null check (char_length(body) between 1 and 8000),
  created_at timestamptz not null default now()
);

alter table public.personnel_messages
  add column if not exists is_announcement boolean not null default false;

create index if not exists personnel_messages_created_idx
  on public.personnel_messages (created_at desc);

alter table public.personnel_messages enable row level security;
revoke all on public.personnel_messages from anon, authenticated;
grant select, insert, delete on public.personnel_messages to authenticated;

drop policy if exists "Authorized personnel can read internal messages" on public.personnel_messages;
drop policy if exists "Personnel and admins can read chat messages" on public.personnel_messages;
create policy "Personnel and admins can read chat messages"
  on public.personnel_messages
  for select
  to authenticated
  using (
    (
      exists (
        select 1
        from public.personnel_access
        where user_id = (select auth.uid())
      )
      or (
        is_announcement
        and exists (
          select 1
          from public.site_admins
          where user_id = (select auth.uid())
        )
      )
    )
  );

drop policy if exists "Authorized personnel can send internal messages" on public.personnel_messages;
drop policy if exists "Personnel and admins can send chat messages" on public.personnel_messages;
create policy "Personnel and admins can send chat messages"
  on public.personnel_messages
  for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1
      from public.site_users
      where user_id = (select auth.uid())
        and display_name = sender_display_name
        and avatar_url is not distinct from sender_avatar_url
    )
    and (
      (
        not is_announcement
        and exists (
          select 1
          from public.personnel_access
          where user_id = (select auth.uid())
        )
      )
      or (
        is_announcement
        and exists (
          select 1
          from public.site_admins
          where user_id = (select auth.uid())
        )
      )
    )
  );

drop policy if exists "Admins can remove announcements" on public.personnel_messages;
create policy "Admins can remove announcements"
  on public.personnel_messages
  for delete
  to authenticated
  using (
    is_announcement
    and exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'personnel_messages'
    )
  then
    execute 'alter publication supabase_realtime add table public.personnel_messages';
  end if;
end
$$;

create table if not exists public.site_content (
  id text primary key check (id = 'main'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;

drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
  on public.site_content
  for select
  to anon, authenticated
  using (id = 'main');

drop policy if exists "Authenticated admins can insert site content" on public.site_content;
create policy "Authenticated admins can insert site content"
  on public.site_content
  for insert
  to authenticated
  with check (
    id = 'main'
    and exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Authenticated admins can update site content" on public.site_content;
create policy "Authenticated admins can update site content"
  on public.site_content
  for update
  to authenticated
  using (
    id = 'main'
    and exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    id = 'main'
    and exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

create table if not exists public.site_applications (
  id uuid primary key default gen_random_uuid(),
  category_key text not null check (char_length(category_key) between 1 and 80),
  category_label text not null check (char_length(category_label) between 1 and 120),
  applicant_name text not null check (char_length(applicant_name) between 1 and 120),
  discord_name text not null check (char_length(discord_name) between 1 and 100),
  discord_id text not null check (char_length(discord_id) between 1 and 32),
  application_data jsonb not null
    check (
      jsonb_typeof(application_data) = 'object'
      and coalesce(jsonb_typeof(application_data -> 'personal') = 'array', false)
      and coalesce(jsonb_typeof(application_data -> 'answers') = 'array', false)
      and char_length(application_data::text) <= 32000
    ),
  status text not null default 'pending'
    check (status in ('pending', 'reviewing', 'accepted', 'rejected')),
  admin_note text not null default '' check (char_length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists site_applications_created_idx
  on public.site_applications (created_at desc);
create index if not exists site_applications_status_created_idx
  on public.site_applications (status, created_at desc);

alter table public.site_applications enable row level security;
revoke all on public.site_applications from anon, authenticated;
grant insert on public.site_applications to anon, authenticated;
grant select, update on public.site_applications to authenticated;

drop policy if exists "Public can submit applications" on public.site_applications;
create policy "Public can submit applications"
  on public.site_applications
  for insert
  to anon, authenticated
  with check (
    char_length(category_key) between 1 and 80
    and char_length(category_label) between 1 and 120
    and char_length(applicant_name) between 1 and 120
    and char_length(discord_name) between 1 and 100
    and char_length(discord_id) between 1 and 32
    and jsonb_typeof(application_data) = 'object'
    and coalesce(jsonb_typeof(application_data -> 'personal') = 'array', false)
    and coalesce(jsonb_typeof(application_data -> 'answers') = 'array', false)
  );

drop policy if exists "Admins can read applications" on public.site_applications;
create policy "Admins can read applications"
  on public.site_applications
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can update applications" on public.site_applications;
create policy "Admins can update applications"
  on public.site_applications
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.site_admins
      where user_id = (select auth.uid())
    )
  );
