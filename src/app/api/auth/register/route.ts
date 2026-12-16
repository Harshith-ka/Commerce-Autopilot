import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { name, email, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing)
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });

  const hashed = await hashPassword(password);
  const user = await db.user.create({
    data: { name, email, password: hashed },
  });

  // Create a default store for the user
  const userStore = await db.store.create({
    data: { name: name + "'s Store", userId: user.id },
  });

  const token = signToken({ userId: user.id, email: user.email, storeId: userStore.id });
  const res = NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
    storeId: userStore.id,
  });
  res.headers.set("Set-Cookie", setAuthCookie(token));
  return res;
}
