import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const storeId = req.nextUrl.searchParams.get("storeId");
  if (!storeId) return NextResponse.json({ error: "storeId required" }, { status: 400 });

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [todayOrders, weekOrders, monthOrders, allOrders, products, customers] =
    await Promise.all([
      db.order.findMany({ where: { storeId, createdAt: { gte: todayStart } } }),
      db.order.findMany({ where: { storeId, createdAt: { gte: weekStart } } }),
      db.order.findMany({ where: { storeId, createdAt: { gte: monthStart } } }),
      db.order.findMany({ where: { storeId } }),
      db.product.findMany({ where: { storeId } }),
      db.customer.findMany({ where: { storeId } }),
    ]);

  const todayRevenue = todayOrders.reduce((s, o) => s + o.total, 0);
  const weekRevenue = weekOrders.reduce((s, o) => s + o.total, 0);
  const monthRevenue = monthOrders.reduce((s, o) => s + o.total, 0);

  // Simple growth: compare today to yesterday
  const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayOrders = await db.order.findMany({
    where: { storeId, createdAt: { gte: yesterdayStart, lt: todayStart } },
  });
  const yesterdayRevenue = yesterdayOrders.reduce((s, o) => s + o.total, 0);
  const growth =
    yesterdayRevenue > 0
      ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100
      : 0;

  const pendingCount = allOrders.filter((o) =>
    ["PENDING", "CONFIRMED", "PACKED"].includes(o.status)
  ).length;
  const returnCount = allOrders.filter((o) => o.status === "RETURNED").length;
  const lowStock = products.filter((p) => p.stock < 10).length;

  // Rough conversion rate: orders / (orders * 12) assumed sessions
  const conversionRate =
    allOrders.length > 0
      ? Math.min(((allOrders.length / (allOrders.length * 12)) * 100), 9.99)
      : 0;

  return NextResponse.json({
    revenue: {
      today: todayRevenue,
      week: weekRevenue,
      month: monthRevenue,
      growth: Math.round(growth * 10) / 10,
    },
    orders: {
      today: todayOrders.length,
      pending: pendingCount,
      returns: returnCount,
      total: allOrders.length,
    },
    products: { total: products.length, lowStock },
    customers: {
      total: customers.length,
      new: customers.filter(
        (c) => new Date(c.createdAt) >= weekStart
      ).length,
    },
    conversionRate: Math.round(conversionRate * 100) / 100,
  });
}
