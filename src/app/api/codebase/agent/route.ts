import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { Anthropic } from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface FileTreeItem { path: string; sha: string; size: number }

function pickRelevantFiles(query: string, fileTree: FileTreeItem[], limit = 12): FileTreeItem[] {
  const q = query.toLowerCase();
  const keywords = q.split(/\s+/).filter(w => w.length > 3);

  const scored = fileTree.map(f => {
    const p = f.path.toLowerCase();
    let score = 0;
    for (const kw of keywords) {
      if (p.includes(kw)) score += 3;
    }
    // Boost common important files
    if (p.includes("index")) score += 1;
    if (p.includes("main")) score += 1;
    if (p.includes("app")) score += 1;
    if (p.includes("route")) score += 2;
    if (p.includes("schema")) score += 2;
    if (p.includes("config")) score += 1;
    if (p.includes("auth")) score += (q.includes("auth") || q.includes("login") ? 4 : 0);
    if (p.includes("cart")) score += (q.includes("cart") || q.includes("checkout") ? 4 : 0);
    if (p.includes("product")) score += (q.includes("product") ? 4 : 0);
    // Deprioritize test and lock files
    if (p.includes(".test.") || p.includes(".spec.") || p.endsWith(".lock")) score -= 5;
    return { ...f, score };
  });

  return scored
    .filter(f => f.score > 0 || fileTree.length < 50)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

async function fetchFileContent(owner: string, repo: string, path: string, token?: string): Promise<string> {
  const headers: Record<string, string> = {
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "CommercePilot/1.0",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, { headers });
  if (!res.ok) return `// Could not load ${path}`;
  const data = await res.json();
  if (data.encoding !== "base64") return `// Unsupported encoding for ${path}`;
  return Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf8").slice(0, 6000);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { messages, fileTree, owner, repo, branch, accessToken } = await req.json();
    const latestUserMessage: string = messages[messages.length - 1]?.content || "";

    // Pick relevant files based on the query
    const relevantFiles = pickRelevantFiles(latestUserMessage, fileTree || []);

    // Fetch file contents from GitHub
    const fileContents = await Promise.all(
      relevantFiles.map(async (f) => {
        const content = await fetchFileContent(owner, repo, f.path, accessToken);
        return { path: f.path, content };
      })
    );

    const fileContext = fileContents
      .map(f => `\`\`\`\n// FILE: ${f.path}\n${f.content}\n\`\`\``)
      .join("\n\n");

    const allPaths = (fileTree || []).map((f: FileTreeItem) => f.path).join("\n");

    const system = `You are an expert software engineer acting as an AI codebase assistant for the repository ${owner}/${repo} (branch: ${branch}).

You have access to the complete file tree and the content of the most relevant files for this query.

FULL FILE TREE:
${allPaths}

RELEVANT FILE CONTENTS:
${fileContext}

When suggesting code changes:
1. Always reference the exact file path
2. Show the specific code block to change (use diff format with - for removed, + for added lines)
3. Explain WHY the change is needed
4. If you need to see more files, tell the user which ones and why
5. Be specific, actionable, and accurate

Format code changes clearly with the file path as a heading.`;

    const stream = await anthropic.messages.stream({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2048,
      system,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    });

    const readable = new ReadableStream({
      async start(controller) {
        // First send the file context metadata
        const meta = JSON.stringify({ filesRead: relevantFiles.map(f => f.path) });
        controller.enqueue(new TextEncoder().encode(`__META__${meta}__META__`));

        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(new TextEncoder().encode(event.delta.text));
          }
          if (event.type === "message_stop") controller.close();
        }
      },
    });

    return new NextResponse(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Files-Read": relevantFiles.map(f => f.path).join(","),
      },
    });
  } catch (err) {
    console.error("codebase/agent error:", err);
    return NextResponse.json({ error: "Agent failed" }, { status: 500 });
  }
}
