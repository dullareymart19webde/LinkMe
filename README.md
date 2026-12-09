# LinkMe — Social Links & QR Code Profile

A Next.js app that lets users create a public profile page at `/[username]` with social media links and a downloadable QR code. Built with Firebase Auth + Firestore, designed for Vercel deployment.

## Quick start

### 1. Set up Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (skip Google Analytics)
3. **Authentication** → Sign-in method → Enable **Email/Password**
4. **Firestore Database** → Create database (start in test mode, then apply rules below)
5. Project settings → Register a web app → Copy the `firebaseConfig` values

### 2. Configure environment variables


```

### 3. Apply Firestore security rules

Paste the contents of `firestore-rules.txt` into **Firestore Database → Rules** in the Firebase console.

### 4. Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` — if Firebase isn't configured yet, you'll see a setup screen with a link to the Firebase console.

### 5. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Or connect the repo at [vercel.com](https://vercel.com) and add the `NEXT_PUBLIC_FIREBASE_*` environment variables in the Vercel dashboard.

## What you get

- **Sign up** with username + Gmail + strong password (real-time username availability, password strength indicator)
- **Dashboard** — edit display name, bio, click social icons to add links (Facebook, Instagram, TikTok, X, YouTube, LinkedIn, GitHub, Telegram, WhatsApp, Website)
- **QR code** — generated client-side for your profile URL, downloadable as PNG, copy link button
- **Public profile** at `/[username]` — shows name, bio, configured social icons, QR code, share link
- **404** for unregistered usernames with "Claim this username" CTA
- **Password reset** via email

## Project structure

```
social-profile/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with AuthProvider
│   │   ├── page.tsx            # Landing + auth (signup/login)
│   │   ├── dashboard/page.tsx  # Protected edit dashboard
│   │   ├── profile/[username]/ # Public profile (server-rendered, real 404s)
│   │   ├── not-found.tsx       # 404 page
│   │   ├── globals.css         # Tailwind v4 + LinkMe design tokens
│   │   └── proxy.ts            # Route guard for /dashboard
│   ├── components/
│   │   └── SocialIcon.tsx      # Brand icons + LinkMe mark
│   ├── context/
│   │   └── AuthContext.tsx     # Firebase auth state provider
│   └── lib/
│       ├── firebase.ts         # Firebase init
│       ├── auth.ts             # Auth + Firestore operations
│       ├── types.ts            # Shared profile/social types
│       └── utils.ts            # Validation helpers
├── .env.local                  # Firebase env vars (create from template)
├── firestore-rules.txt         # Firestore security rules
├── next.config.ts              # Next.js config (registers the Tailwind loader)
└── vercel.json                 # Vercel deployment config
```

## Notes

- **Tailwind** runs as a Turbopack CSS loader registered in `next.config.ts`. Without
  that rule `@import "tailwindcss"` emits no utilities and every layout class is dead.
- **Usernames are reserved atomically** in a Firestore transaction at signup, so a
  taken handle is rejected instead of silently overwriting the username→uid mapping.
- **`/dashboard`** is guarded client-side by `AuthContext`; Firebase persists its
  session in the browser, so there is no server-readable cookie to check in `proxy.ts`.
- **`vercel.json`** intentionally contains no catch-all rewrite — one would send every
  route to `/` and break public profiles on Vercel.

## Environment variables (Vercel)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Auth domain (e.g. `project.firebaseapp.com`) |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | App ID |

All are prefixed with `NEXT_PUBLIC_` so they're available in the browser bundle.
