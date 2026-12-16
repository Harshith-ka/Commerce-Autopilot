import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: { customer: true, items: true },
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(order);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const order = await db.order.update({
    where: { id },
    data: {
      ...(body.status && { status: body.status }),
      ...(body.courier && { courier: body.courier }),
      ...(body.trackingId && { trackingId: body.trackingId }),
      ...(body.notes && { notes: body.notes }),
    },
    include: { customer: true, items: true },
  });
  return NextResponse.json(order);
}
