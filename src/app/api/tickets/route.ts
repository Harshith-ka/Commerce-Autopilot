import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const storeId = req.nextUrl.searchParams.get("storeId");
  if (!storeId) return NextResponse.json({ error: "storeId required" }, { status: 400 });

  const ticketData = await db.ticket.findMany({
    where: { storeId },
    include: { customer: true, messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(ticketData);
}

const schema = z.object({
  storeId: z.string(),
  subject: z.string().min(1),
  channel: z.string().default("chat"),
  priority: z.string().default("normal"),
  customerId: z.string().optional(),
  initialMessage: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { initialMessage, ...data } = parsed.data;
  const ticket = await db.ticket.create({
    data: {
      ...data,
      ...(initialMessage && {
        messages: { create: { role: "customer", content: initialMessage } },
      }),
    },
    include: { customer: true, messages: true },
  });
  return NextResponse.json(ticket, { status: 201 });
}
