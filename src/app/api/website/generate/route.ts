import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { streamChatResponse } from "@/lib/anthropic";

const SECTION_PROMPTS: Record<string, string> = {
  hero: `Generate a compelling hero section for a D2C ecommerce brand. Return ONLY valid JSON with keys: headline (max 8 words, punchy), subtitle (1-2 sentences, benefit-focused), ctaText (2-3 words). No markdown, no explanation.`,
  about: `Generate an authentic About Us section for a D2C brand. Return ONLY valid JSON with keys: title (max 6 words), content (2-3 sentences, authentic origin story). No markdown.`,
  features: `Generate 3 product features/benefits for a D2C brand. Return ONLY valid JSON array of 3 objects each with: icon (single emoji), title (2-3 words), desc (1 short sentence). No markdown.`,
  testimonials: `Generate 3 realistic customer testimonials for a D2C brand. Return ONLY valid JSON array of 3 objects with: name (Indian name), city (Indian city), text (1-2 sentences, specific and believable), rating (5). No markdown.`,
  cta: `Generate a call-to-action section for a D2C brand. Return ONLY valid JSON with keys: headline (punchy, max 6 words), subtitle (1 sentence, urgency or social proof). No markdown.`,
};

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { section, storeContext } = await req.json();
    const prompt = SECTION_PROMPTS[section];
    if (!prompt) return NextResponse.json({ error: "Invalid section" }, { status: 400 });

    const systemPrompt = `You are an expert D2C brand copywriter. ${storeContext ? `Brand context: ${storeContext}` : ""}`;
    const messages = [{ role: "user" as const, content: prompt }];

    // Non-streaming: we need JSON back
    const { Anthropic } = await import("@anthropic-ai/sdk");
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const res = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 512,
      system: systemPrompt,
      messages,
    });

    const text = res.content[0].type === "text" ? res.content[0].text : "";
    // Extract JSON from the response
    const jsonMatch = text.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    if (!jsonMatch) return NextResponse.json({ error: "No JSON in response" }, { status: 500 });

    const data = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ data });
  } catch (err) {
    console.error("website/generate error:", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
