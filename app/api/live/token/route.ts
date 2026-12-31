import { createHmac, createSign } from "node:crypto";
import { NextResponse } from "next/server";

/**
 * Issues a short-lived Jitsi token for one class, so only enrolled fellows and staff
 * can enter, and staff join as moderators (mute, remove, breakout rooms, end class).
 *
 * Who may join is decided by the Firestore security rules: we read the class and the
 * caller's admin record with the caller's own Firebase ID token. If the rules let them
 * read the class, they may join it. No service-account key is needed.
 *
 * Configure ONE of:
 *  - 8x8 JaaS:            NEXT_PUBLIC_JAAS_APP_ID, JAAS_KID, JAAS_PRIVATE_KEY
 *  - Your Jitsi server:   NEXT_PUBLIC_JITSI_DOMAIN, JITSI_APP_ID, JITSI_APP_SECRET (prosody token auth)
 * With neither set, no token is issued and rooms run open (fine for testing on meet.jit.si).
 */
export const runtime = "nodejs";

const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const fsDoc = (path: string) => `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${path}`;

const b64url = (v: Buffer | string) => Buffer.from(v).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

function decodeUid(idToken: string): { uid: string; email?: string; name?: string } | null {
  try {
    const p = JSON.parse(Buffer.from(idToken.split(".")[1], "base64").toString("utf8"));
    return p.user_id ? { uid: p.user_id, email: p.email, name: p.name } : null;
  } catch { return null; }
}

async function readDoc(path: string, idToken: string) {
  const r = await fetch(fsDoc(path), { headers: { Authorization: `Bearer ${idToken}` }, cache: "no-store" });
  if (r.status === 401) throw Object.assign(new Error("Your sign-in has expired. Please log in again."), { status: 401 });
  if (r.status === 404) return null;
  if (r.status === 403) return undefined; // rules said no
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
  return (await r.json()) as { fields?: Record<string, { stringValue?: string }> };
}

export async function POST(req: Request) {
  const jaasApp = process.env.NEXT_PUBLIC_JAAS_APP_ID;
  const jaasKid = process.env.JAAS_KID;
  const jaasKey = process.env.JAAS_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const selfApp = process.env.JITSI_APP_ID;
  const selfSecret = process.env.JITSI_APP_SECRET;
  const mode = jaasApp && jaasKid && jaasKey ? "jaas" : selfApp && selfSecret ? "self" : null;
  if (!mode) return NextResponse.json({ jwt: null });
  if (!project) return NextResponse.json({ error: "Firebase project is not configured." }, { status: 500 });

  const idToken = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const who = idToken ? decodeUid(idToken) : null;
  const { classId, displayName } = (await req.json().catch(() => ({}))) as { classId?: string; displayName?: string };
  if (!who || !classId || !/^[\w-]{1,80}$/.test(classId)) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    const [cls, admin] = await Promise.all([readDoc(`liveClasses/${classId}`, idToken), readDoc(`admins/${who.uid}`, idToken)]);
    if (!cls) return NextResponse.json({ error: "You're not enrolled in this class." }, { status: 403 });
    const room = cls.fields?.room?.stringValue;
    if (!room) return NextResponse.json({ error: "This class has no room yet." }, { status: 400 });
    const moderator = !!admin;
    const now = Math.floor(Date.now() / 1000);
    const name = (displayName || who.name || who.email || "Participant").slice(0, 60);

    if (mode === "jaas") {
      const header = { alg: "RS256", typ: "JWT", kid: jaasKid };
      const payload = {
        aud: "jitsi", iss: "chat", sub: jaasApp, room, nbf: now - 10, exp: now + 4 * 3600,
        context: {
          user: { id: who.uid, name, email: who.email ?? "", avatar: "", moderator: moderator ? "true" : "false" },
          features: { livestreaming: "false", recording: moderator ? "true" : "false", transcription: "false", "outbound-call": "false" },
        },
      };
      const unsigned = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
      const sig = createSign("RSA-SHA256").update(unsigned).sign(jaasKey!);
      return NextResponse.json({ jwt: `${unsigned}.${b64url(sig)}`, moderator });
    }

    const header = { alg: "HS256", typ: "JWT" };
    const payload = {
      aud: selfApp, iss: selfApp, sub: process.env.NEXT_PUBLIC_JITSI_DOMAIN ?? "*", room, nbf: now - 10, exp: now + 4 * 3600,
      moderator, context: { user: { id: who.uid, name, email: who.email ?? "", moderator } },
    };
    const unsigned = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
    const sig = createHmac("sha256", selfSecret!).update(unsigned).digest();
    return NextResponse.json({ jwt: `${unsigned}.${b64url(sig)}`, moderator });
  } catch (e) {
    const status = (e as { status?: number }).status ?? 500;
    return NextResponse.json({ error: e instanceof Error ? e.message : "Couldn't start the class." }, { status });
  }
}
