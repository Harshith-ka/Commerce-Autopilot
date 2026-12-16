import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { storeId, template, config } = await req.json();

    const website = await db.websiteConfig.upsert({
      where: { storeId },
      create: { storeId, template, config: JSON.stringify(config) },
      update: { template, config: JSON.stringify(config) },
    });

    return NextResponse.json({ success: true, id: website.id });
  } catch (err) {
    console.error("website/save error:", err);
    return NextResponse.json({ error: "Save failed" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");
  if (!storeId) return NextResponse.json({ error: "storeId required" }, { status: 400 });

  try {
    const website = await db.websiteConfig.findUnique({ where: { storeId } });
    if (!website) return NextResponse.json({ data: null });

    return NextResponse.json({
      data: {
        template: website.template,
        config: JSON.parse(website.config),
        publishedAt: website.publishedAt,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: "Load failed" }, { status: 500 });
  }
}
