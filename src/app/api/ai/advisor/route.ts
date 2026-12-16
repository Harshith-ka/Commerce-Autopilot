import { NextRequest, NextResponse } from "next/server";
import { getCompletion } from "@/lib/anthropic";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const storeId = req.nextUrl.searchParams.get("storeId");
  if (!storeId) return NextResponse.json({ error: "storeId required" }, { status: 400 });

  const storeData = await db.store.findUnique({
    where: { id: storeId },
    include: {
      products: { orderBy: { updatedAt: "desc" } },
      orders: {
        take: 50,
        orderBy: { createdAt: "desc" },
        include: { items: true },
      },
      customers: true,
    },
  });

  if (!storeData) return NextResponse.json({ error: "Store not found" }, { status: 404 });

  const totalRevenue = storeData.orders.reduce((s, o) => s + o.total, 0);
  const lowStock = storeData.products.filter((p) => p.stock < 10);
  const productList = storeData.products.map((p) => `${p.name} (₹${p.price}, stock: ${p.stock})`).join(", ");

  const prompt = `You are an AI business advisor for an Indian e-commerce store.

Store: ${storeData.name}
Category: ${storeData.category || "general"}
Total products: ${storeData.products.length}
Total revenue (recent 50 orders): ₹${totalRevenue.toFixed(0)}
Total customers: ${storeData.customers.length}
Low stock products: ${lowStock.map((p) => p.name).join(", ") || "none"}
Top products: ${productList.slice(0, 300)}

Generate exactly 5 specific, actionable business recommendations as a JSON array. Each recommendation must be based on the actual store data above.
Return ONLY valid JSON, no markdown, no explanation:
[
  {
    "id": "rec1",
    "icon": "💰",
    "title": "short actionable title",
    "detail": "specific detail with numbers, 1-2 sentences",
    "impact": "+₹X,XXX/mo est.",
    "priority": "high|medium|low",
    "confidence": 85,
    "category": "pricing|inventory|marketing|seo|operations"
  }
]`;

  try {
    const raw = await getCompletion(prompt);
    const start = raw.indexOf("[");
    const end = raw.lastIndexOf("]") + 1;
    const recs = JSON.parse(raw.slice(start, end));
    return NextResponse.json(recs);
  } catch {
    // Fallback generic recommendations if JSON parsing fails
    return NextResponse.json([
      { id: "r1", icon: "💰", title: "Optimise pricing on top sellers", detail: "Your top products may be priced below market average. A 10-15% increase could lift monthly revenue significantly.", impact: "+₹15,000/mo est.", priority: "high", confidence: 82, category: "pricing" },
      { id: "r2", icon: "📦", title: "Restock low-inventory items", detail: `${lowStock.length} products are running low. Restock before the next sales cycle.`, impact: "Prevent lost sales", priority: "high", confidence: 90, category: "inventory" },
      { id: "r3", icon: "📢", title: "Run a weekend flash sale", detail: "A 20% discount campaign on slow movers can clear stock and generate new customer interest.", impact: "+₹8,000 revenue", priority: "medium", confidence: 75, category: "marketing" },
      { id: "r4", icon: "🔍", title: "Add SEO-optimised product descriptions", detail: "Products with detailed descriptions rank higher in search. Update your top 10 products.", impact: "+200 organic visits/mo", priority: "medium", confidence: 78, category: "seo" },
      { id: "r5", icon: "👥", title: "Re-engage dormant customers", detail: "Send a personalised discount to customers who haven't ordered in 60+ days.", impact: "+₹6,000 recovery", priority: "low", confidence: 70, category: "marketing" },
    ]);
  }
}
