import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

interface GithubTreeItem {
  path: string;
  mode: string;
  type: string;
  sha: string;
  size?: number;
  url: string;
}

const SKIP_DIRS = ["node_modules", ".next", "dist", "build", ".git", "__pycache__", ".cache", "coverage", ".nyc_output"];
const CODE_EXTS = [".ts", ".tsx", ".js", ".jsx", ".py", ".go", ".rs", ".java", ".rb", ".php", ".css", ".scss", ".html", ".json", ".md", ".yaml", ".yml", ".env.example", ".prisma", ".sql"];

function parseGithubUrl(url: string): { owner: string; repo: string } | null {
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    const parts = u.pathname.replace(/^\//, "").replace(/\.git$/, "").split("/");
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1] };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { storeId, repoUrl, accessToken, branch = "main" } = await req.json();
    const parsed = parseGithubUrl(repoUrl);
    if (!parsed) return NextResponse.json({ error: "Invalid GitHub URL" }, { status: 400 });

    const { owner, repo } = parsed;
    const headers: Record<string, string> = {
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "CommercePilot/1.0",
    };
    if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;

    // Try main branch, fall back to master
    let treeBranch = branch;
    let treeRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${treeBranch}?recursive=1`,
      { headers }
    );
    if (!treeRes.ok && treeBranch === "main") {
      treeBranch = "master";
      treeRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/git/trees/${treeBranch}?recursive=1`,
        { headers }
      );
    }
    if (!treeRes.ok) {
      const err = await treeRes.json().catch(() => ({}));
      return NextResponse.json({ error: err.message || "Could not access repository" }, { status: treeRes.status });
    }

    const treeData = await treeRes.json();
    const allFiles: GithubTreeItem[] = treeData.tree || [];

    // Filter to code files only, skip heavy dirs
    const codeFiles = allFiles.filter(f => {
      if (f.type !== "blob") return false;
      const parts = f.path.split("/");
      if (parts.some(p => SKIP_DIRS.includes(p))) return false;
      const ext = "." + f.path.split(".").pop();
      return CODE_EXTS.includes(ext) || CODE_EXTS.some(e => f.path.endsWith(e));
    }).slice(0, 800); // cap at 800 files

    const fileTree = codeFiles.map(f => ({
      path: f.path,
      sha: f.sha,
      size: f.size || 0,
    }));

    // Upsert connection in DB
    const existing = await db.codebaseConnection.findFirst({ where: { storeId, repoUrl } });
    let connection;
    if (existing) {
      connection = await db.codebaseConnection.update({
        where: { id: existing.id },
        data: { fileTree: JSON.stringify(fileTree), fileCount: fileTree.length, repoBranch: treeBranch, updatedAt: new Date() },
      });
    } else {
      connection = await db.codebaseConnection.create({
        data: { storeId, repoUrl, repoOwner: owner, repoName: repo, repoBranch: treeBranch, accessToken, fileTree: JSON.stringify(fileTree), fileCount: fileTree.length },
      });
    }

    return NextResponse.json({
      success: true,
      connectionId: connection.id,
      owner,
      repo,
      branch: treeBranch,
      fileCount: fileTree.length,
      fileTree,
    });
  } catch (err) {
    console.error("codebase/connect error:", err);
    return NextResponse.json({ error: "Connection failed" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");
  if (!storeId) return NextResponse.json({ error: "storeId required" }, { status: 400 });

  const connections = await db.codebaseConnection.findMany({
    where: { storeId },
    orderBy: { connectedAt: "desc" },
    select: { id: true, repoUrl: true, repoOwner: true, repoName: true, repoBranch: true, fileCount: true, connectedAt: true, fileTree: true },
  });

  return NextResponse.json({
    connections: connections.map(c => ({
      ...c,
      fileTree: JSON.parse(c.fileTree),
    })),
  });
}
