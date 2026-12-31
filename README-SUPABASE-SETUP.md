# CareerAI — Supabase Authentication

## Included
- Email/password sign-up and sign-in
- Google OAuth sign-in
- Demo login removed
- Dashboard pages check the Supabase session
- Sign out uses Supabase Auth

## 1. Add your browser key
Open `supabase-config.js` and replace `PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY_HERE` with the project's **Publishable key** (or legacy `anon` key) from Supabase Project Settings → API Keys.

Never use a `service_role` or secret key in frontend code.

## 2. Supabase URL Configuration
In Authentication → URL Configuration:
- Site URL: `https://career-ai-jobs.vercel.app`
- Add Redirect URL: `https://career-ai-jobs.vercel.app/**`
For local testing, add your local dev origin too (for example `http://localhost:5500/**`).

## 3. Enable Google
In Authentication → Sign In / Providers → Google, enable Google and enter the OAuth Client ID and Client Secret from Google Cloud.
Set the authorized redirect URI in Google Cloud to:
`https://ppbuwaarpeqiolqtwzlr.supabase.co/auth/v1/callback`

## 4. Deploy
Upload all files in this folder to the same Vercel project and redeploy. Keep `supabase-config.js` alongside the HTML files.

## Notes
- Email confirmation may be enabled in Supabase. If enabled, a new user must confirm their email before signing in.
- This change implements authentication only. Existing profile, resume, and application data remain browser-local (`localStorage`) and are not yet synced to Supabase.
