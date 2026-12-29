# Namma Davangere — Local Event & Festival Information Portal

A complete, production-ready web portal for **Davangere District, Karnataka, India** where residents and visitors can discover local **Events**, **Public Festivals**, **Movie Theatre Details**, and **Sports Events** — with zero login required for visitors and a secure, Row-Level-Security (RLS) protected Admin Dashboard.

---

## Key Features

### Public Portal (No Login Required)
- **Category & Search Filtering**: Browse *Events*, *Festivals*, *Movies*, and *Sports* with live search by title, venue, or description.
- **Davangere Taluk & Locality Filter**: Filter by Davangere City, PJ Extension, Vidyanagar, MCC B Block, Shamanur, Kunduvada, Harihar, Channagiri, Honnali, Jagalur, Harapanahalli, and Nyamati.
- **Schedule & Entry Fee Filters**: Filter by *Today*, *Next 7 Days*, *Upcoming*, *Free Entry*, or *Paid Entry* (with exact ₹ amount).
- **Standout Extras**:
  - **English / ಕನ್ನಡ (Kannada)** instant UI language toggle
  - **Light & Dark Mode** toggle
  - **Saved Events** bookmarks stored locally in the visitor's browser
  - **One-Click Google Maps Directions** for any Davangere venue
  - **Add to Calendar (`.ics`)** download & **WhatsApp Share**
  - **Latest Updates** feed highlighting newly published listings
  - **About Us & Contact Page (`/about`)** explaining the portal, categories, and official contact details

### Protected Admin Dashboard (`/admin`)
- **Supabase Email & Password Authentication** (no public sign-up option)
- **Complete CRUD**: Add, edit, publish/unpublish drafts, and delete events
- **Supabase Storage Image Upload**: Upload event posters/photos with preview, size/type validation, and automatic cleanup on delete/replace
- **Analytics Overview**: Live counts of total listings, published vs. drafts, free-entry events, and category split

---

## Tech Stack
- **Frontend**: React 19 + Vite, React Router, Lucide Icons, Custom CSS
- **Backend / Database**: Supabase PostgreSQL + Row Level Security (RLS)
- **Media Storage**: Supabase Storage (`event-images` bucket)
- **Authentication**: Supabase Auth (Email & Password)
- **Deployment**: Vercel

---

## Step 1: Configure Supabase (Database, Storage, Auth & Security)

1. Go to [supabase.com](https://supabase.com) and create a new free project (for example, `davangere-events-portal`).
2. **Create Database Table, Bucket & RLS Policies**:
   - In your Supabase Dashboard, open **SQL Editor → New Query**.
   - Copy and paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and click **Run**.
   - This creates:
     - The `public.events` table with all required columns and constraints
     - Row Level Security (RLS) policies so **public visitors can only read `is_published = true` rows**, while only an **authenticated admin** can insert, update, delete, or view drafts
     - The `event-images` public Storage bucket with upload/delete restricted to authenticated admin
3. **Create Your Admin User & Disable Public Signups (Very Important for Security)**:
   - Open **Authentication → Sign In / Providers → Email** (or **Authentication → Settings**) and **turn OFF "Allow new users to sign up"** so strangers cannot create accounts.
   - Open **Authentication → Users → Add user → Create new user**, enter your admin email and password, and click **Create user**.
4. **Get Your Supabase Credentials**:
   - Open **Project Settings → API** (or **Data API** / **API Keys**).
   - Copy:
     - **Project URL** (looks like `https://abcdefghijklm.supabase.co`)
     - **anon / public key** (safe for frontend; **NEVER** use the `service_role` secret key in frontend code!)

---

## Step 2: Run the Project Locally

1. Open a terminal inside `davangere-events-portal`:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Open `.env` and paste your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173` in your browser. Visit `http://localhost:5173/admin` to log in as admin and add your first events!

---

## Step 3: Deploy to GitHub & Vercel

1. **Push to GitHub** (`.env` and `.env.local` are excluded in `.gitignore`, so your credentials stay private):
   Create a GitHub repository named **`namma-davangere`**, then run:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/namma-davangere.git
   git push -u origin main
   ```
2. **Deploy on Vercel**:
   - Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your `namma-davangere` GitHub repository.
   - Framework Preset will auto-detect **Vite** (`npm run build`, output folder `dist`).
   - Under **Environment Variables**, add:
     - `VITE_SUPABASE_URL` = your Supabase Project URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase `anon` / publishable key
   - Click **Deploy**. The included [`vercel.json`](./vercel.json) ensures `/about` and `/admin` routes work smoothly on page refresh.
