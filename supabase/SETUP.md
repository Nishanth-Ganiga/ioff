# IOFF – Supabase setup

1. **New project:** supabase.com → New project → name `ioff` (free plan). Save the database password.
2. **Run the schema:** SQL Editor → New query → paste all of `supabase/schema.sql` → Run.
   (Run it once. If it errors, send me the message.)
2b. **Second script:** New query → paste all of `supabase/migration_002.sql` → Run.
2c. **Third script:** paste all of `supabase/migration_003_grants.sql` → Run.
2d. **Fourth script (create logins by SQL):** paste all of `supabase/migration_004_create_users.sql` → Run.
2e. **Fifth script (admin screen for logins):** paste all of `supabase/migration_005_admin_logins.sql` → Run.
3. **First admin login:** Authentication → Users → Add user → *Create new user*
   (email + password, tick **Auto Confirm User**). Then in SQL Editor run:
   ```sql
   select public.ioff_make_profile('your-admin@email.com', 'admin', 'IOFF Administrator');
   ```
4. **Add the first clubs** (each gets 50,000 credits + an empty stadium automatically):
   ```sql
   insert into public.clubs (name) values ('Real Madrid'), ('FC Barcelona');
   select id, uid, name from public.clubs;   -- note each club's IOFF-C-xxx ID
   ```
5. **Manager logins:** for each club manager create a user in Authentication (Auto Confirm), then:
   ```sql
   select public.ioff_make_profile('manager@club.com', 'manager', 'Manager Name', 'IOFF-C-001');
   ```
   Referee: `select public.ioff_make_profile('ref@email.com', 'referee', 'Referee Name');`
6. **Keys:** Project Settings → API. Copy **Project URL** and the **anon public** key into `.env.local`:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
   Add the same two variables in Vercel → Project → Settings → Environment Variables.
   **Never** put the `service_role` key in the website or in chat.
