import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { comparePassword, signToken, setAuthCookie } from "@/lib/auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { email, password } = parsed.data;

  const user = await db.user.findUnique({
    where: { email },
    include: { stores: { take: 1 } },
  });
  if (!user || !(await comparePassword(password, user.password)))
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const storeId = user.stores[0]?.id;
  const token = signToken({ userId: user.id, email: user.email, storeId });
  const res = NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
    storeId,
  });
  res.headers.set("Set-Cookie", setAuthCookie(token));
  return res;
}
