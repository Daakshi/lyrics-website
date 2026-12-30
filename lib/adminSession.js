import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7; // a week, in seconds

/**
 * Signs a session. The key comes from DATABASE_URL, which only the server knows,
 * so there's no extra secret to configure. The password is signed too, so that
 * changing it ends every session.
 */
function sign(admin, expires) {
  const secret = process.env.DATABASE_URL;
  if (!secret) throw new Error("DATABASE_URL environment variable is not set");
  return createHmac("sha256", `admin-session:${secret}`)
    .update(JSON.stringify([admin.id, expires, admin.password]))
    .digest("hex");
}

/** Signs the admin in on this browser. */
export async function startSession(admin) {
  const expires = Date.now() + MAX_AGE * 1000;
  (await cookies()).set(COOKIE, `${admin.id}.${expires}.${sign(admin, expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // not sent with other sites' POST, PUT or DELETE requests
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in admin, or null. */
export async function getAdmin() {
  const [id, expiresText, signature, ...rest] =
    (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  const expires = Number(expiresText);
  if (!id || !signature || rest.length || !(expires > Date.now())) return null;

  const admin = await prisma.admin.findUnique({ where: { id } });
  if (!admin) return null;

  const expected = Buffer.from(sign(admin, expires));
  const actual = Buffer.from(signature);
  return actual.length === expected.length && timingSafeEqual(actual, expected) ? admin : null;
}

export function unauthorized() {
  return Response.json({ success: false, message: "Please sign in as admin" }, { status: 401 });
}
