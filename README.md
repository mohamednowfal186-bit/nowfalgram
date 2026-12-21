# Nowfalgram

A responsive Instagram-inspired social app built with React, Vite, Tailwind CSS, and Supabase. Accounts, posts, photo uploads, stories, profiles, likes, comments, saved posts, direct messages, and notifications are backed by Supabase; the app does not load sample data or simulate a backend.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A Supabase project

## Run locally

From the project directory:

```powershell
npm install
Copy-Item .env.example .env
```

Open `.env` and set the project URL and **anon/publishable** key from **Supabase Dashboard → Project Settings → API**:

```dotenv
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

These are browser-safe Supabase credentials. **Never place a service-role or secret key in a `VITE_` variable.** Database row-level security and storage policies protect user data and uploads.

1. In Supabase, open **SQL Editor**, paste in [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql), and run it. This creates the tables, indexes, profile and notification triggers, conversation RPC, private `media` bucket, storage policies, and Realtime publication entries.
2. In **Authentication → URL Configuration**, allow your local URL (for example `http://localhost:5173`) for site and redirect URLs. Configure email confirmation/delivery for your project if you want confirmation emails.
3. Start the Vite development server:

   ```powershell
   npm run dev
   ```

4. Open the local URL printed by Vite, usually `http://localhost:5173`.

The app intentionally shows a setup guide until both environment variables are present. Copy `.env.example` to `.env`, fill in your project values, and restart Vite after changing environment variables.

The setup screen includes a small, static preview using stock photos from Unsplash in `public/demo`. The `/demo` feed includes the six user-provided images, 40 additional images used under the [Unsplash License](https://unsplash.com/license), five unofficial actor mock profiles, and a vertically scroll-snapping Reels feed with 50 cinema-themed Reel entries for each of its five demo accounts. The Reels use ten cinema and filmmaking clips under the [Mixkit Stock Video Free License](https://mixkit.co/license/modal/videoFree/), with original captions and in-feed source and license links. The Brad Pitt, Zendaya, and Robert Downey Jr. portraits are from Wikimedia Commons under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); in-feed credits link to each source and license. The Edward Norton and Timothée Chalamet images are user-provided demo assets.

Open `/demo` or select **Open the app preview** on the setup screen to explore a clearly labeled local demo of the feed, explore, profile, messages, notifications, and settings. Messages includes a local Nowfalgram Helper FAQ bot that responds to common feature questions using built-in rules; it does not call an AI provider, and its chat history is temporary. Actor profiles are unofficial mock profiles and are not affiliated with or endorsed by the people shown. Demo likes, comments, posts, and messages exist only in page state and are not sent to Supabase.

## Useful commands

```powershell
npm run dev       # Start the local development server
npm run build     # Build the production bundle
npm run preview   # Preview the production build
npm run lint      # Run Oxlint
```

## Features

- Email/password sign-up and sign-in, persistent Supabase sessions, and password reset
- Responsive sidebar/mobile navigation, saved light/dark theme, profile editing, and privacy controls
- Feed pagination, post creation and caption editing, private image uploads, likes, double-click-to-like, comments, comment reactions, and saved posts
- 24-hour stories with image upload, viewer progress, and automatic story advance
- Profiles, public follows and private-account follow requests, profile post grids, saved posts, and people/hashtag discovery
- Direct conversations, real-time message updates, read receipts, and unread navigation badges
- Like, comment, follow, and message notifications with real-time updates
- PostgreSQL row-level security and private Supabase Storage access with short-lived signed image URLs

## Backend verification

The interface and Supabase integration are implemented, but no project credentials were present when this app was generated. Supabase authentication, database queries, Realtime delivery, and uploads have therefore **not** been exercised against a live backend. Configure a Supabase project using the steps above to test those operations.
