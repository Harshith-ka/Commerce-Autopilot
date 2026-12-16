"use client";

// Typed API client for all frontend components to use

async function req<T>(
  url: string,
  options: RequestInit = {}
): Promise<{ data?: T; error?: string }> {
  try {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...options.headers },
      ...options,
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error || "Request failed" };
    return { data: json };
  } catch {
    return { error: "Network error" };
  }
}

// ── Auth ──
export const auth = {
  register: (body: { name: string; email: string; password: string }) =>
    req("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    req("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  logout: () => req("/api/auth/logout", { method: "POST" }),
  me: () => req<{ userId: string; email: string; storeId?: string }>("/api/auth/me"),
};

// ── Orders ──
export const orders = {
  list: (storeId: string) => req<Order[]>(`/api/orders?storeId=${storeId}`),
  get: (id: string) => req<Order>(`/api/orders/${id}`),
  update: (id: string, body: Partial<Order>) =>
    req(`/api/orders/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  create: (body: Partial<Order>) =>
    req("/api/orders", { method: "POST", body: JSON.stringify(body) }),
};

// ── Products ──
export const products = {
  list: (storeId: string) => req<Product[]>(`/api/products?storeId=${storeId}`),
  create: (body: Partial<Product>) =>
    req("/api/products", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Product>) =>
    req(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (id: string) => req(`/api/products/${id}`, { method: "DELETE" }),
};

// ── Tickets ──
export const tickets = {
  list: (storeId: string) => req<Ticket[]>(`/api/tickets?storeId=${storeId}`),
  get: (id: string) => req<Ticket>(`/api/tickets/${id}`),
  create: (body: Partial<Ticket>) =>
    req("/api/tickets", { method: "POST", body: JSON.stringify(body) }),
  reply: (id: string, content: string, role = "agent") =>
    req(`/api/tickets/${id}/reply`, {
      method: "POST",
      body: JSON.stringify({ content, role }),
    }),
};

// ── Analytics ──
export const analytics = {
  dashboard: (storeId: string) =>
    req<AnalyticsSummary>(`/api/analytics?storeId=${storeId}`),
};

// ── Store ──
export const store = {
  get: (id: string) => req(`/api/store/${id}`),
  create: (body: { name: string; tagline?: string; category?: string }) =>
    req("/api/store", { method: "POST", body: JSON.stringify(body) }),
  seed: (storeId: string) =>
    req(`/api/store/${storeId}/seed`, { method: "POST" }),
};

// ── AI ──
export const ai = {
  advisor: (storeId: string) =>
    req<AIRecommendation[]>(`/api/ai/advisor?storeId=${storeId}`),
  supportReply: (ticketId: string, context: string) =>
    req<{ reply: string }>("/api/ai/support-reply", {
      method: "POST",
      body: JSON.stringify({ ticketId, context }),
    }),
  seo: (storeId: string, keyword: string) =>
    req("/api/ai/seo", {
      method: "POST",
      body: JSON.stringify({ storeId, keyword }),
    }),
};

// ── Types ──
export interface Order {
  id: string;
  status: string;
  total: number;
  courier?: string;
  trackingId?: string;
  createdAt: string;
  customer: { name: string; email: string; city?: string };
  items: Array<{ productName: string; quantity: number; price: number }>;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  comparePrice?: number;
  stock: number;
  category?: string;
  sku?: string;
}

export interface Ticket {
  id: string;
  subject: string;
  status: string;
  channel: string;
  priority: string;
  createdAt: string;
  customer?: { name: string; email: string };
  messages: Array<{ role: string; content: string; createdAt: string }>;
}

export interface AnalyticsSummary {
  revenue: { today: number; week: number; month: number; growth: number };
  orders: { today: number; pending: number; returns: number; total: number };
  products: { total: number; lowStock: number };
  customers: { total: number; new: number };
  conversionRate: number;
}

export interface AIRecommendation {
  id: string;
  icon: string;
  title: string;
  detail: string;
  impact: string;
  priority: "high" | "medium" | "low";
  confidence: number;
  category: string;
}
