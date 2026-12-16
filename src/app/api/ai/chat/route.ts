import { NextRequest, NextResponse } from "next/server";
import { streamChatResponse, COMMERCE_SYSTEM_PROMPT } from "@/lib/anthropic";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { messages, storeId } = await req.json();
  if (!messages?.length)
    return NextResponse.json({ error: "No messages" }, { status: 400 });

  // Build store context for the system prompt
  let storeContext = "";
  if (storeId) {
    const storeData = await db.store.findUnique({
      where: { id: storeId },
      include: {
        products: { take: 5, orderBy: { updatedAt: "desc" } },
        orders: { take: 5, orderBy: { createdAt: "desc" } },
      },
    });
    if (storeData) {
      const recentOrders = storeData.orders.reduce((s, o) => s + o.total, 0);
      storeContext = `\n\nStore context: ${storeData.name} (${storeData.category || "general"} category). ${storeData.products.length} products. Recent orders total: ₹${recentOrders.toFixed(0)}.`;
    }
  }

  const stream = await streamChatResponse(messages, COMMERCE_SYSTEM_PROMPT + storeContext);

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
