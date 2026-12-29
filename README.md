# Namma Davangere

Namma Davangere is the existing React/Vite event discovery portal for Davangere. Visitors can browse published event, festival, movie, and sports listings without signing in. The site also retains its About and Contact information, saved events, search and filters, Kannada/English toggle, and theme toggle. Administrators use the existing Supabase email/password sign-in at `/admin` to manage listings and upload event images.

## Supabase setup

The app uses the existing Supabase project URL configured as `VITE_SUPABASE_URL` and its public anon/publishable key configured as `VITE_SUPABASE_ANON_KEY`. The browser client must never use a `service_role` key.

The ignored local `.env` in this checkout currently points to a different Supabase project than the project URL above. Replace the local URL and anon key together with the matching credentials for the project you intend to use. The `.env` file is intentionally not changed or committed because its current public key may belong to that other project.

1. Open the existing Supabase project at `https://dbjisindempwgkggesqy.supabase.co`.
2. In **SQL Editor**, create a query, paste the complete contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it. This creates:
   - `public.events`, with the exact fields consumed by the event form, admin dashboard, and public pages.
   - `public.admin_users`, an administrator allowlist. RLS lets a signed-in user read only their own authorization row; only a project owner/editor can provision administrators.
   - RLS policies that allow visitors to read published events and allow only allowlisted administrators to read drafts, create, edit, and delete listings.
   - The public `event-images` Storage bucket. Anyone can view event photos; only allowlisted administrators can upload, replace, or delete them. The bucket accepts JPEG, PNG, and WebP files up to 5 MB.
   - Event indexes and an `updated_at` trigger.
3. Keep the existing Auth user; do not enable public sign-up. Authorize that account using its exact email in **SQL Editor**. Replace the email below with the email used by the existing admin login, then run:

   ```sql
   INSERT INTO public.admin_users (user_id)
   SELECT id
   FROM auth.users
   WHERE email = 'YOUR_EXISTING_ADMIN_EMAIL'
   ON CONFLICT (user_id) DO NOTHING;
   ```

   Confirm the email matched an account by checking that one row was inserted (or that the user ID already exists):

   ```sql
   SELECT u.email, a.user_id
   FROM public.admin_users AS a
   JOIN auth.users AS u ON u.id = a.user_id;
   ```

   Do not grant the allowlist table's write access to frontend users. To revoke admin access, delete that user's row from `public.admin_users`.
4. In Supabase **Project Settings → API** (or **API Keys**), verify the Project URL and copy the anon/public key. Use these two values only for the frontend environment variables. No manual bucket setup is needed; the migration creates/configures it.

The migration can be run again safely to recreate its indexes, trigger, bucket settings, and RLS policies. It does not insert, update, or delete event records or administrator assignments.

## Configure and run locally

Install dependencies and make a local environment file:

```powershell
npm install
Copy-Item .env.example .env
```

Set the project credentials in `.env`:

```env
VITE_SUPABASE_URL=https://dbjisindempwgkggesqy.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-public-anon-key
```

Start the app:

```powershell
npm run dev
```

Open the Vite URL shown in the terminal. The public listing is at `/`; the admin sign-in and dashboard are at `/admin`.

## Create, edit, publish, and delete listings

Sign in at `/admin` with the existing Supabase Auth account after adding it to `public.admin_users`. Use **Add New Event** to create a listing. The form saves all listing fields to `public.events`; selected photos upload to `event-images` and their public URL and storage path are saved with the event. The dashboard refreshes after saving, and reports database, upload, and image-cleanup errors. Drafts remain hidden from visitors until published.

## GitHub and Vercel deployment

1. Keep `.env` out of Git (it is ignored). Commit and push the source and migration to the existing GitHub repository using your normal workflow; do not add Supabase secrets to source files.
2. In the existing Vercel project, verify the GitHub repository and production branch are connected.
3. In **Vercel → Project → Settings → Environment Variables**, set `VITE_SUPABASE_URL` to the existing project URL and `VITE_SUPABASE_ANON_KEY` to its anon/public key for the environments you deploy. Do not set or expose a service-role key in the Vite app.
4. Trigger a deployment (or push a commit for the connected branch). Vercel builds with `npm run build`; `vercel.json` routes app paths such as `/about` and `/admin` to the Vite app.
5. After deployment, test the public page, sign in at `/admin`, create a draft listing and publish it, and verify an uploaded image is visible. If the admin dashboard reports that access is required, rerun the administrator allowlist SQL above with the exact existing account email.

## Checks

```powershell
npm run lint
npm run build
```
