import { NextRequest, NextResponse } from "next/server";
import { getCompletion } from "@/lib/anthropic";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { ticketId, context } = await req.json();

  const ticket = await db.ticket.findUnique({
    where: { id: ticketId },
    include: { messages: { orderBy: { createdAt: "asc" } }, customer: true, store: true },
  });

  if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

  const history = ticket.messages
    .map((m) => `${m.role === "customer" ? "Customer" : "Agent"}: ${m.content}`)
    .join("\n");

  const prompt = `You are a helpful customer support agent for ${ticket.store.name}, an Indian e-commerce store.

Ticket subject: "${ticket.subject}"
Customer: ${ticket.customer?.name || "Guest"}
Conversation so far:
${history}
${context ? `\nAdditional context: ${context}` : ""}

Write a professional, empathetic, and concise support reply (2-4 sentences). Be specific and helpful. Do not use generic platitudes. Write only the reply text, no labels or prefixes.`;

  const reply = await getCompletion(prompt);

  return NextResponse.json({ reply });
}
