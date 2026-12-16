import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const storeId = req.nextUrl.searchParams.get("storeId");
  const status = req.nextUrl.searchParams.get("status");
  const search = req.nextUrl.searchParams.get("search");

  if (!storeId) return NextResponse.json({ error: "storeId required" }, { status: 400 });

  const orderData = await db.order.findMany({
    where: {
      storeId,
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { customer: { name: { contains: search } } },
              { id: { contains: search } },
            ],
          }
        : {}),
    },
    include: {
      customer: true,
      items: true,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(orderData);
}

const createSchema = z.object({
  storeId: z.string(),
  customerId: z.string(),
  items: z.array(
    z.object({ productId: z.string(), productName: z.string(), quantity: z.number(), price: z.number() })
  ),
  total: z.number(),
  courier: z.string().optional(),
  trackingId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

  const { items, ...rest } = parsed.data;
  const order = await db.order.create({
    data: {
      ...rest,
      items: { create: items },
    },
    include: { customer: true, items: true },
  });

  return NextResponse.json(order, { status: 201 });
}
