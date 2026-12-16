import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");
  const path = searchParams.get("path");
  const token = searchParams.get("token");

  if (!owner || !repo || !path) {
    return NextResponse.json({ error: "owner, repo, path required" }, { status: 400 });
  }

  const headers: Record<string, string> = {
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "CommercePilot/1.0",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, { headers });
    if (!res.ok) return NextResponse.json({ error: "File not found" }, { status: res.status });

    const data = await res.json();
    if (data.encoding !== "base64") return NextResponse.json({ error: "Unsupported encoding" }, { status: 400 });

    const content = Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf8");
    return NextResponse.json({ content, size: data.size, sha: data.sha });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch file" }, { status: 500 });
  }
}
