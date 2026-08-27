# ⚡ Fermah Events: 1-Minute Supabase & Vercel Setup Guide

This guide will show you how to set up **Supabase** in **under 1 minute** and deploy to **Vercel**.

---

## 📌 Part 1: Supabase Setup (Fast & Simple)

### Step 1: Create a Free Project in Supabase
1. Go to **[supabase.com](https://supabase.com/)** and click **Start your project** (sign in with GitHub).
2. Click **New Project** ➔ Choose your organization.
3. Enter Project Details:
   - **Name**: `fermah-events`
   - **Database Password**: *(pick any password or click Generate)*
   - **Region**: Choose closest to you
4. Click **Create new project** (takes ~30 seconds to provision).

---

### Step 2: Run the SQL Schema (1-Click Table Setup)
1. In your Supabase project dashboard, click **SQL Editor** (icon with `>_` on the left sidebar).
2. Click **New query**.
3. Copy and paste the following SQL (also saved in [`supabase_schema.sql`](file:///c:/Users/pc/Desktop/Fermah%20noti/supabase_schema.sql)):

```sql
-- 1. Create the 'events' table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  event_time TIMESTAMPTZ NOT NULL,
  type TEXT DEFAULT 'global',
  status TEXT DEFAULT 'upcoming',
  host_name TEXT,
  banner_image TEXT,
  host_image TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create the 'host_requests' table
CREATE TABLE IF NOT EXISTS public.host_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  host_name TEXT NOT NULL,
  discord_name TEXT NOT NULL,
  event_time TIMESTAMPTZ,
  banner_image TEXT,
  host_image TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Enable RLS and allow public access
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view and manage events" ON public.events
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Public can view and manage host_requests" ON public.host_requests
  FOR ALL USING (true) WITH CHECK (true);
```
4. Click the green **Run** button at the bottom right. You'll see `Success. No rows returned`.

---

### Step 3: Copy Your 2 API Keys
1. In the left sidebar, click **Project Settings** (the ⚙️ gear icon) ➔ **API**.
2. Copy your **Project URL** and **anon public Key**:
   - **Project URL**: `https://xxxxxxxxxxxxxxxxxxxx.supabase.co`
   - **Project API keys (`anon` / `public`)**: `eyJhbGciOiJIUzI1NiIsInR...`

---

### Step 4: Add Keys to Your `.env` File
In your project root, create a file named **`.env`** (you can copy [`.env.example`](file:///c:/Users/pc/Desktop/Fermah%20noti/.env.example)):

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Admin Login (Credentials for /admin/login)
VITE_ADMIN_USER=admin
VITE_ADMIN_PASS=fermah2026
```

---

## 💻 Part 2: Run & Test Locally

In the terminal:
```bash
npm run dev
```
Open **[http://localhost:5173/](http://localhost:5173/)** in your browser.
In the browser console (`F12`), you will see:
```
[Fermah] Connected directly to Supabase Database.
```

---

## 🐙 Part 3: Push to GitHub

In your project root:
```bash
git init
git add .
git commit -m "feat: Fermah event platform powered by Supabase"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main
```

---

## ▲ Part 4: Deploying on Vercel

1. Go to **[vercel.com](https://vercel.com/)** and log in with GitHub.
2. Click **Add New... ➔ Project**.
3. Import your repository.
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL` = *(Your Supabase URL)*
   - `VITE_SUPABASE_ANON_KEY` = *(Your Supabase anon key)*
   - `VITE_ADMIN_USER` = `admin`
   - `VITE_ADMIN_PASS` = `fermah2026`
5. Click **Deploy**! 🚀
