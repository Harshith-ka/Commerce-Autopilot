import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

// Seeds realistic demo data for a store — call once after creating a store
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { id: storeId } = await params;

  const store = await db.store.findUnique({ where: { id: storeId, userId: session.userId } });
  if (!store) return NextResponse.json({ error: "Store not found" }, { status: 404 });

  // Clear existing seed data
  await db.ticketMessage.deleteMany({ where: { ticket: { storeId } } });
  await db.ticket.deleteMany({ where: { storeId } });
  await db.orderItem.deleteMany({ where: { order: { storeId } } });
  await db.order.deleteMany({ where: { storeId } });
  await db.customer.deleteMany({ where: { storeId } });
  await db.product.deleteMany({ where: { storeId } });

  // Seed products
  const products = await Promise.all([
    db.product.create({ data: { storeId, name: "Organic Matcha 500g", description: "Premium ceremonial grade matcha from Uji, Japan. High-altitude single-origin.", price: 1299, comparePrice: 1599, stock: 48, category: "Tea", sku: "OM-500" } }),
    db.product.create({ data: { storeId, name: "Green Tea 200g", description: "Hand-rolled Darjeeling first flush green tea. Delicate muscatel flavour.", price: 499, comparePrice: 650, stock: 120, category: "Tea", sku: "GT-200" } }),
    db.product.create({ data: { storeId, name: "Ashwagandha 60 Capsules", description: "KSM-66 certified ashwagandha root extract. 600mg per capsule.", price: 849, stock: 8, category: "Supplements", sku: "AW-60" } }),
    db.product.create({ data: { storeId, name: "Turmeric Latte Mix 250g", description: "Whole-spice turmeric blend with black pepper and ginger. Zero additives.", price: 499, stock: 34, category: "Superfoods", sku: "TL-250" } }),
    db.product.create({ data: { storeId, name: "Moringa Powder 250g", description: "Sun-dried moringa leaf powder. 25x more iron than spinach.", price: 599, stock: 6, category: "Superfoods", sku: "MO-250" } }),
    db.product.create({ data: { storeId, name: "Brahmi Memory Capsules 60ct", description: "Traditional Brahmi + Shankhpushpi blend for cognitive support.", price: 699, stock: 22, category: "Supplements", sku: "BR-60" } }),
  ]);

  // Seed customers
  const customers = await Promise.all([
    db.customer.create({ data: { storeId, name: "Priya Sharma", email: "priya@example.com", phone: "+91 98765 43210", city: "Mumbai" } }),
    db.customer.create({ data: { storeId, name: "Rahul Mehta", email: "rahul@example.com", phone: "+91 98765 11111", city: "Bangalore" } }),
    db.customer.create({ data: { storeId, name: "Sneha Trivedi", email: "sneha@example.com", phone: "+91 98765 22222", city: "Delhi" } }),
    db.customer.create({ data: { storeId, name: "Arjun Kumar", email: "arjun@example.com", phone: "+91 98765 33333", city: "Chennai" } }),
    db.customer.create({ data: { storeId, name: "Divya Reddy", email: "divya@example.com", phone: "+91 98765 44444", city: "Hyderabad" } }),
  ]);

  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000);

  // Seed orders
  await db.order.create({
    data: {
      storeId, customerId: customers[0].id, status: "SHIPPED", total: 2598,
      courier: "Delhivery", trackingId: "DL1234567890", createdAt: daysAgo(0),
      items: { create: [{ productId: products[0].id, productName: products[0].name, quantity: 2, price: 1299 }] },
    },
  });
  await db.order.create({
    data: {
      storeId, customerId: customers[1].id, status: "DELIVERED", total: 499,
      courier: "BlueDart", trackingId: "BD9876543210", createdAt: daysAgo(1),
      items: { create: [{ productId: products[1].id, productName: products[1].name, quantity: 1, price: 499 }] },
    },
  });
  await db.order.create({
    data: {
      storeId, customerId: customers[2].id, status: "RETURNED", total: 849,
      createdAt: daysAgo(2),
      items: { create: [{ productId: products[2].id, productName: products[2].name, quantity: 1, price: 849 }] },
    },
  });
  await db.order.create({
    data: {
      storeId, customerId: customers[3].id, status: "CONFIRMED", total: 1497,
      createdAt: daysAgo(1),
      items: { create: [{ productId: products[3].id, productName: products[3].name, quantity: 3, price: 499 }] },
    },
  });
  await db.order.create({
    data: {
      storeId, customerId: customers[4].id, status: "PENDING", total: 1198,
      createdAt: daysAgo(1),
      items: { create: [{ productId: products[4].id, productName: products[4].name, quantity: 2, price: 599 }] },
    },
  });

  // Seed tickets
  const t1 = await db.ticket.create({
    data: {
      storeId, customerId: customers[0].id, subject: "Where is my order?",
      status: "OPEN", channel: "WhatsApp", priority: "high",
    },
  });
  await db.ticketMessage.createMany({
    data: [
      { ticketId: t1.id, role: "customer", content: "Hi, I ordered Organic Matcha 2 days ago. Where is it?" },
      { ticketId: t1.id, role: "ai", content: "Hi Priya! Your order #OM-2024 was shipped yesterday via Delhivery (DL1234567890). Expected delivery is today by 7 PM. You can track it at delhivery.com." },
      { ticketId: t1.id, role: "customer", content: "Ok thanks. Can you send me the tracking link directly?" },
    ],
  });

  const t2 = await db.ticket.create({
    data: {
      storeId, customerId: customers[1].id, subject: "Wrong product delivered",
      status: "OPEN", channel: "Email", priority: "high",
    },
  });
  await db.ticketMessage.createMany({
    data: [
      { ticketId: t2.id, role: "customer", content: "I ordered Green Tea 200g but received Turmeric Latte Mix. Please resolve ASAP." },
    ],
  });

  const t3 = await db.ticket.create({
    data: {
      storeId, customerId: customers[2].id, subject: "Return request for Ashwagandha",
      status: "PENDING", channel: "Chat", priority: "normal",
    },
  });
  await db.ticketMessage.createMany({
    data: [
      { ticketId: t3.id, role: "customer", content: "I want to return the Ashwagandha capsules. They don't suit me." },
      { ticketId: t3.id, role: "ai", content: "I'm sorry to hear that, Sneha! We've initiated a return pickup for your Ashwagandha capsules. Our courier will collect it tomorrow between 10 AM–2 PM. Your refund will be processed within 3–5 business days." },
    ],
  });

  return NextResponse.json({
    ok: true,
    seeded: {
      products: products.length,
      customers: customers.length,
      orders: 5,
      tickets: 3,
    },
  });
}
