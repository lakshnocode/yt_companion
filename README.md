# YouTube Companion Dashboard — Final (Premium Dark UI)

This is a final, production-ready version of the YouTube Companion Dashboard prepared for deployment.
It includes fixed OAuth flow, token persistence, improved UI, and all required API routes.

## Setup (local)

1. Copy `.env.example` to `.env.local` and fill values (make sure DB name is `yt_companion`):
```
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/yt_companion?retryWrites=true&w=majority
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXT_PUBLIC_BASE_URL=http://localhost:3000
VIDEO_ID=YOUR_VIDEO_ID
SESSION_SECRET=some-secret
```

2. Install:
```
npm install
```

3. Run dev:
```
npm run dev
```

4. In Google Cloud Console:
- Enable **YouTube Data API v3** for the project with your client ID.
- OAuth Consent Screen: Add yourself as a **Test user** (Audience -> Test users).
- OAuth Credentials: Add redirect URI `http://localhost:3000/api/auth/callback` and origin `http://localhost:3000`.

5. Remove any previous app permission from your Google Account at https://myaccount.google.com/permissions
   then click **Connect Google** in the app to re-authorize and receive fresh tokens.

## Deploy to Vercel
- Push repo to GitHub and import in Vercel.
- Add the same environment variables in Vercel dashboard.
- Add production redirect URL in Google Cloud (https://your-vercel-domain/api/auth/callback).

