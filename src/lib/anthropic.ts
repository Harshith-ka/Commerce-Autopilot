import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const COMMERCE_SYSTEM_PROMPT = `You are Jarvis, the autonomous AI commerce OS powering CommercePilot. You assist Indian e-commerce store owners with:
- Business strategy and growth recommendations
- Product pricing and inventory decisions
- Customer support and engagement
- Marketing campaigns and SEO
- Order and operations management

You speak concisely, act like a knowledgeable business advisor, and always provide specific, actionable insights with INR (₹) figures when relevant. Keep responses under 150 words unless asked for detail. Be confident and direct.`;

export async function streamChatResponse(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  systemOverride?: string
): Promise<ReadableStream> {
  const stream = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 512,
    system: systemOverride ?? COMMERCE_SYSTEM_PROMPT,
    messages,
    stream: true,
  });

  return new ReadableStream({
    async start(controller) {
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          controller.enqueue(new TextEncoder().encode(event.delta.text));
        }
        if (event.type === "message_stop") {
          controller.close();
        }
      }
    },
  });
}

export async function getCompletion(
  prompt: string,
  systemOverride?: string
): Promise<string> {
  const msg = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    system: systemOverride ?? COMMERCE_SYSTEM_PROMPT,
    messages: [{ role: "user", content: prompt }],
  });
  return (msg.content[0] as { type: string; text: string }).text;
}
