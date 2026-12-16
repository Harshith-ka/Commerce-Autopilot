import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const stores = await db.store.findMany({
    where: { userId: session.userId },
    include: { _count: { select: { products: true, orders: true, customers: true } } },
  });
  return NextResponse.json(stores);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { name, tagline, category } = await req.json();
  if (!name?.trim())
    return NextResponse.json({ error: "Name required" }, { status: 400 });

  const userStore = await db.store.create({
    data: { name, tagline, category, userId: session.userId },
  });
  return NextResponse.json(userStore, { status: 201 });
}
