# Radiant Youth International: website + Discover Me fellowship system

Next.js 15 (App Router) · Tailwind v4 · Firebase (Auth, Firestore, Storage)

## Run
```
npm install
cp .env.example .env.local   # fill in your Firebase web config
npm run dev
```

## Firebase setup (once)
1. Create a Firebase project and add a Web app. Copy its config into `.env.local`.
2. Enable **Authentication → Email/Password**, **Firestore** and **Storage**.
3. Deploy the rules and indexes: `firebase deploy --only firestore:rules,firestore:indexes,storage`
4. **First admin:** create a user (Authentication → Add user), copy its UID, then in Firestore create the document `admins/<UID>` (any field, e.g. `addedAt`). After that, more admins can be added from Admin → Settings.
5. Go to /admin → Settings to open applications and set the edition label.

## Fellowship flow
Apply (/apply) → account + application → Admin reviews (status, message, cohort) → **Enrol as fellow** → the student portal (/portal) shows sessions, attendance, assignments, announcements and their details form → staff mark attendance per module and review submissions → **Graduate** (6/8 attendance + workbook) → printable certificate (/portal/certificate).

## Photos
- The easiest way is Admin → Gallery: upload photos into the "SHINE Conference" album and they show on the home page and the SHINE page.
- Or drop files into `public/photos/` using the names in `lib/imagery.ts`. Until a file exists, a branded placeholder panel shows instead.
- To use the real logo, replace `components/Logo.tsx` with an `<img src="/logo.png">`.

## To confirm before launch (in `lib/content.ts`)
Email address, phone/WhatsApp, Instagram URL, the founder's title, the SHINE 2026 theme, and the SHINE 2027 date. Also check the workbook prices, the giving tiers and the bank details shown on the pledge reply.
# radiant
