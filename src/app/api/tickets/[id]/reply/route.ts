import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { id } = await params;
  const { content, role = "agent" } = await req.json();

  if (!content?.trim())
    return NextResponse.json({ error: "Content required" }, { status: 400 });

  const message = await db.ticketMessage.create({
    data: { ticketId: id, role, content },
  });

  // Mark ticket as pending if agent replied
  if (role === "agent" || role === "ai") {
    await db.ticket.update({
      where: { id },
      data: { status: "PENDING", updatedAt: new Date() },
    });
  }

  return NextResponse.json(message, { status: 201 });
}
