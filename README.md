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

## Live classes and assignments
- **Admin → Live classes:** schedule a class (or create all 8 from a cohort's session dates), then press **Start class** to open the video room as host. Fellows see it in their portal under **Live classes** and join from 15 minutes before the start, or as soon as you start it.
- The room is built into the site (/live/…). Facilitators join as moderators: mute, remove, breakout rooms, screen share, end the class for everyone. Fellows join with their microphone off and a reduced toolbar.
- Time in the room is recorded per fellow. In **Attendance**, set the minimum minutes and press **Save to fellows' attendance** to mark that module present/absent.
- **Admin → Assignments:** set work for a cohort (title, instructions, due date, optional worksheet). Fellows hand it in under **Assignments**; you review it in **Submissions**.
- After a class, paste the recording link on the class so fellows can rewatch it.

### Video service
The room uses Jitsi Meet. Pick one before launch (see `.env.example`):
1. **Testing:** nothing to set. Uses meet.jit.si, where embedded calls stop after 5 minutes and the first person must sign in to start the room.
2. **Own Jitsi server (recommended, free, no limits):** install Jitsi Meet on a small cloud server (about 4 GB RAM), set `NEXT_PUBLIC_JITSI_DOMAIN`, turn on token authentication and set `JITSI_APP_ID` / `JITSI_APP_SECRET`.
3. **8x8 JaaS (hosted):** create an app at jaas.8x8.vc, add an API key, and set `NEXT_PUBLIC_JAAS_APP_ID`, `JAAS_KID`, `JAAS_PRIVATE_KEY`.

With 2 or 3, `/api/live/token` gives each person a short pass for that one class. It checks with Firestore (using the person's own sign-in) that they are staff or a fellow of that cohort, so a shared link is useless to anyone else.

Deploy the updated rules: `firebase deploy --only firestore:rules,storage`.

## Photos
- The easiest way is Admin → Gallery: upload photos into the "SHINE Conference" album and they show on the home page and the SHINE page.
- Or drop files into `public/photos/` using the names in `lib/imagery.ts`. Until a file exists, a branded placeholder panel shows instead.
- To use the real logo, replace `components/Logo.tsx` with an `<img src="/logo.png">`.

## To confirm before launch (in `lib/content.ts`)
Email address, phone/WhatsApp, Instagram URL, the founder's title, the SHINE 2026 theme, and the SHINE 2027 date. Also check the workbook prices, the giving tiers and the bank details shown on the pledge reply.
