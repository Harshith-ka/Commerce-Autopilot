"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface FileItem { path: string; sha: string; size: number }
interface TreeNode { name: string; path: string; children: TreeNode[]; isFile: boolean; size?: number }
interface Message { role: "user" | "assistant"; content: string; filesRead?: string[] }
interface Connection { id: string; repoUrl: string; repoOwner: string; repoName: string; repoBranch: string; fileCount: number; fileTree: FileItem[] }

const CODE_ICONS: Record<string, string> = {
  ts: "🔷", tsx: "⚛️", js: "🟡", jsx: "⚛️", py: "🐍", go: "🐹", rs: "🦀",
  md: "📝", json: "📋", yaml: "⚙️", yml: "⚙️", css: "🎨", scss: "🎨",
  html: "🌐", prisma: "🔷", sql: "🗄️", sh: "⚡", env: "🔒",
};

function getFileIcon(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  return CODE_ICONS[ext] || "📄";
}

function buildTree(files: FileItem[]): TreeNode[] {
  const root: TreeNode[] = [];
  const map: Record<string, TreeNode> = {};

  for (const f of files) {
    const parts = f.path.split("/");
    let current = root;
    let fullPath = "";
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      fullPath = fullPath ? `${fullPath}/${part}` : part;
      const isFile = i === parts.length - 1;
      if (!map[fullPath]) {
        const node: TreeNode = { name: part, path: f.path, children: [], isFile, size: isFile ? f.size : undefined };
        map[fullPath] = node;
        current.push(node);
      }
      current = map[fullPath].children;
    }
  }
  return root.sort((a, b) => {
    if (a.isFile !== b.isFile) return a.isFile ? 1 : -1;
    return a.name.localeCompare(b.name);
  });
}

function FileTree({ nodes, onSelect, selectedPath, depth = 0 }: {
  nodes: TreeNode[]; onSelect: (path: string) => void; selectedPath: string | null; depth?: number;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  return (
    <>
      {nodes.map(node => (
        <div key={node.path}>
          {node.isFile ? (
            <button onClick={() => onSelect(node.path)}
              className="w-full flex items-center gap-1.5 px-2 py-1 hover:bg-white/5 rounded transition-all text-left"
              style={{ paddingLeft: `${8 + depth * 14}px`, background: selectedPath === node.path ? "rgba(99,102,241,0.12)" : undefined }}>
              <span className="text-[11px]">{getFileIcon(node.path)}</span>
              <span className="text-[11px] font-mono truncate" style={{ color: selectedPath === node.path ? "#a5b4fc" : "rgba(255,255,255,0.65)" }}>{node.name}</span>
              {node.size ? <span className="ml-auto text-[9px] text-white/20 font-mono flex-shrink-0">{node.size > 1000 ? `${(node.size / 1000).toFixed(1)}k` : `${node.size}b`}</span> : null}
            </button>
          ) : (
            <div>
              <button onClick={() => setExpanded(e => ({ ...e, [node.path]: !e[node.path] }))}
                className="w-full flex items-center gap-1.5 px-2 py-1 hover:bg-white/[0.03] rounded transition-all text-left"
                style={{ paddingLeft: `${8 + depth * 14}px` }}>
                <span className="text-[10px] text-white/30">{expanded[node.path] ? "▾" : "▸"}</span>
                <span className="text-[11px] font-mono text-white/50">{node.name}/</span>
              </button>
              {expanded[node.path] && (
                <FileTree nodes={node.children} onSelect={onSelect} selectedPath={selectedPath} depth={depth + 1} />
              )}
            </div>
          )}
        </div>
      ))}
    </>
  );
}

function formatBytes(b: number) {
  if (b < 1000) return `${b}B`;
  if (b < 1e6) return `${(b / 1000).toFixed(1)}KB`;
  return `${(b / 1e6).toFixed(1)}MB`;
}

export default function CodebaseAgent() {
  const [view, setView] = useState<"connect" | "explorer">("connect");
  const [connection, setConnection] = useState<Connection | null>(null);
  const [repoUrl, setRepoUrl] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState("");
  const [fileTree, setFileTree] = useState<TreeNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [activePanel, setActivePanel] = useState<"code" | "chat">("chat");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [connections, setConnections] = useState<Connection[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const storeId = typeof window !== "undefined" ? localStorage.getItem("storeId") : null;

  useEffect(() => {
    if (!storeId) return;
    fetch(`/api/codebase/connect?storeId=${storeId}`)
      .then(r => r.ok ? r.json() : { connections: [] })
      .then(d => {
        if (d.connections?.length > 0) {
          setConnections(d.connections);
          const first = d.connections[0];
          setConnection(first);
          setFileTree(buildTree(first.fileTree));
          setView("explorer");
          setMessages([{
            role: "assistant",
            content: `I'm connected to **${first.repoOwner}/${first.repoName}** (${first.repoBranch}) with ${first.fileCount} files indexed.\n\nAsk me anything about the codebase — I can explain code, find bugs, suggest improvements, or help you add new features.`,
          }]);
        }
      })
      .catch(() => {});
  }, [storeId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const handleConnect = async () => {
    if (!repoUrl.trim() || !storeId) return;
    setConnecting(true);
    setConnectError("");
    try {
      const res = await fetch("/api/codebase/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, repoUrl: repoUrl.trim(), accessToken: accessToken.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) { setConnectError(data.error || "Connection failed"); return; }

      const conn: Connection = {
        id: data.connectionId,
        repoUrl: repoUrl.trim(),
        repoOwner: data.owner,
        repoName: data.repo,
        repoBranch: data.branch,
        fileCount: data.fileCount,
        fileTree: data.fileTree,
      };
      setConnection(conn);
      setFileTree(buildTree(data.fileTree));
      setView("explorer");
      setMessages([{
        role: "assistant",
        content: `Connected to **${data.owner}/${data.repo}** (branch: \`${data.branch}\`)\n\n📁 **${data.fileCount} code files** indexed and ready.\n\nI can now read any file, understand your architecture, find bugs, explain code, and suggest changes. What would you like me to work on?`,
      }]);
    } catch { setConnectError("Network error — check your URL and try again."); }
    finally { setConnecting(false); }
  };

  const loadFileContent = useCallback(async (path: string) => {
    if (!connection) return;
    setSelectedFile(path);
    setActivePanel("code");
    setLoadingFile(true);
    try {
      const params = new URLSearchParams({
        owner: connection.repoOwner,
        repo: connection.repoName,
        path,
        ...(accessToken ? { token: accessToken } : {}),
      });
      const res = await fetch(`/api/codebase/file?${params}`);
      const data = await res.json();
      setFileContent(data.content || "// Could not load file");
    } catch { setFileContent("// Error loading file"); }
    finally { setLoadingFile(false); }
  }, [connection, accessToken]);

  const sendMessage = async () => {
    if (!input.trim() || streaming || !connection) return;
    const userMsg: Message = { role: "user", content: input.trim() };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setStreaming(true);
    setActivePanel("chat");

    try {
      const res = await fetch("/api/codebase/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map(m => ({ role: m.role, content: m.content })),
          fileTree: connection.fileTree,
          owner: connection.repoOwner,
          repo: connection.repoName,
          branch: connection.repoBranch,
          accessToken: accessToken || undefined,
        }),
      });

      if (!res.ok || !res.body) throw new Error("API error");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      let filesRead: string[] = [];
      let firstChunk = true;

      setMessages(h => [...h, { role: "assistant", content: "", filesRead: [] }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });

        if (firstChunk && chunk.startsWith("__META__")) {
          const metaEnd = chunk.indexOf("__META__", 8);
          if (metaEnd > -1) {
            try {
              const meta = JSON.parse(chunk.slice(8, metaEnd));
              filesRead = meta.filesRead || [];
            } catch {}
            reply += chunk.slice(metaEnd + 8);
          } else {
            reply += chunk;
          }
          firstChunk = false;
        } else {
          reply += chunk;
          firstChunk = false;
        }
        const captured = reply;
        const fr = filesRead;
        setMessages(h => h.map((m, i) => i === h.length - 1 ? { ...m, content: captured, filesRead: fr } : m));
      }
    } catch {
      setMessages(h => [...h, { role: "assistant", content: "Sorry, I hit an error. Make sure your Anthropic API key is configured." }]);
    } finally { setStreaming(false); }
  };

  // ── CONNECT VIEW ──
  if (view === "connect") {
    return (
      <div className="h-full flex items-center justify-center p-8" style={{ background: "#08090c" }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🔗</div>
            <h2 className="text-xl font-bold text-white mb-2">Connect Your Codebase</h2>
            <p className="text-sm text-white/40 leading-relaxed">
              Connect any GitHub repository. Our AI agents will index your entire codebase and help you build, debug, and ship faster.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1.5">GitHub Repository URL</label>
              <input value={repoUrl} onChange={e => setRepoUrl(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleConnect()}
                placeholder="https://github.com/username/repo"
                className="w-full px-3 py-3 rounded-xl text-sm text-white/80 font-mono outline-none transition-all"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }}
                onFocus={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.4)"; }}
                onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }} />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/30 mb-1.5">
                Personal Access Token <span className="text-white/20 normal-case tracking-normal">(optional — required for private repos)</span>
              </label>
              <input value={accessToken} onChange={e => setAccessToken(e.target.value)} type="password"
                placeholder="ghp_xxxxxxxxxxxx"
                className="w-full px-3 py-3 rounded-xl text-sm text-white/80 font-mono outline-none transition-all"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }}
                onFocus={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.4)"; }}
                onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }} />
            </div>

            {connectError && (
              <div className="px-3 py-2.5 rounded-xl text-[12px] text-red-400/80" style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)" }}>
                {connectError}
              </div>
            )}

            <button onClick={handleConnect} disabled={connecting || !repoUrl.trim()}
              className="w-full py-3.5 rounded-xl text-sm font-bold transition-all"
              style={{ background: "rgba(99,102,241,0.2)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)", opacity: connecting || !repoUrl.trim() ? 0.5 : 1 }}>
              {connecting ? (
                <span className="flex items-center justify-center gap-2"><span className="animate-spin">⟳</span> Indexing codebase…</span>
              ) : "Connect Repository →"}
            </button>

            <div className="text-center text-[10px] text-white/20 mt-2">
              Public repos work without a token · <a className="text-indigo-400/60 hover:text-indigo-400 transition-colors" href="https://github.com/settings/tokens" target="_blank" rel="noreferrer">Create a token</a>
            </div>
          </div>

          {connections.length > 0 && (
            <div className="mt-6">
              <div className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-2">Previously connected</div>
              {connections.map(c => (
                <button key={c.id} onClick={() => { setConnection(c); setFileTree(buildTree(c.fileTree)); setView("explorer"); setMessages([{ role: "assistant", content: `Reconnected to **${c.repoOwner}/${c.repoName}** — ${c.fileCount} files ready.` }]); }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl mb-2 transition-all text-left"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div>
                    <div className="text-[12px] font-semibold text-white/70">{c.repoOwner}/{c.repoName}</div>
                    <div className="text-[10px] text-white/35">{c.repoBranch} · {c.fileCount} files</div>
                  </div>
                  <span className="text-[11px] text-indigo-400/60">Open →</span>
                </button>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  // ── EXPLORER VIEW ──
  return (
    <div className="flex h-full" style={{ background: "#08090c" }}>

      {/* File tree */}
      <div className="flex-shrink-0 flex flex-col overflow-hidden border-r border-white/[0.06]" style={{ width: 240 }}>
        <div className="px-3 py-3 border-b border-white/[0.06] flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-white/70">{connection!.repoOwner}/{connection!.repoName}</div>
              <div className="text-[9px] font-mono text-white/30">{connection!.repoBranch} · {connection!.fileCount} files</div>
            </div>
            <button onClick={() => { setView("connect"); setConnection(null); setFileTree([]); setSelectedFile(null); }}
              className="text-[10px] text-white/25 hover:text-white/50 transition-colors">↩</button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-1">
          <FileTree nodes={fileTree} onSelect={loadFileContent} selectedPath={selectedFile} />
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Panel toggle */}
        <div className="flex items-center gap-1 px-4 py-2.5 border-b border-white/[0.06] flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.015)" }}>
          {[
            { id: "chat", label: "🤖 Agent Chat" },
            { id: "code", label: "📄 File Viewer" },
          ].map(p => (
            <button key={p.id} onClick={() => setActivePanel(p.id as "chat" | "code")}
              className="px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
              style={{
                background: activePanel === p.id ? "rgba(99,102,241,0.15)" : "transparent",
                color: activePanel === p.id ? "#a5b4fc" : "rgba(255,255,255,0.35)",
                border: activePanel === p.id ? "1px solid rgba(99,102,241,0.25)" : "1px solid transparent",
              }}>
              {p.label}
            </button>
          ))}
          {selectedFile && (
            <span className="ml-auto text-[10px] font-mono text-white/25 truncate max-w-xs">{selectedFile}</span>
          )}
        </div>

        <AnimatePresence mode="wait">

          {/* CODE VIEWER */}
          {activePanel === "code" && (
            <motion.div key="code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 overflow-auto p-4">
              {!selectedFile ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-3">📂</div>
                    <div className="text-[13px] text-white/30">Select a file from the tree</div>
                  </div>
                </div>
              ) : loadingFile ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-[12px] font-mono text-white/30 animate-pulse">Loading {selectedFile}…</div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{getFileIcon(selectedFile)}</span>
                      <span className="text-[11px] font-mono text-white/50">{selectedFile}</span>
                    </div>
                    <button onClick={() => { setInput(`Explain the file ${selectedFile} and what it does`); setActivePanel("chat"); }}
                      className="px-3 py-1.5 rounded-lg text-[10px] font-semibold transition-all"
                      style={{ background: "rgba(99,102,241,0.12)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.2)" }}>
                      Ask Agent →
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono leading-relaxed rounded-xl overflow-x-auto p-4"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.65)", maxHeight: "calc(100vh - 200px)", overflowY: "auto", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                    {fileContent}
                  </pre>
                </div>
              )}
            </motion.div>
          )}

          {/* AGENT CHAT */}
          {activePanel === "chat" && (
            <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col overflow-hidden">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    {m.role === "assistant" && (
                      <div className="flex flex-col gap-1.5 max-w-[85%]">
                        {m.filesRead && m.filesRead.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {m.filesRead.map(f => (
                              <button key={f} onClick={() => loadFileContent(f)}
                                className="flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-mono transition-all"
                                style={{ background: "rgba(99,102,241,0.08)", color: "rgba(165,180,252,0.6)", border: "1px solid rgba(99,102,241,0.12)" }}>
                                {getFileIcon(f)}{f.split("/").pop()}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="px-4 py-3 rounded-2xl rounded-tl-sm text-[13px] leading-relaxed whitespace-pre-wrap"
                          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.75)" }}>
                          {m.content || <span className="animate-pulse text-white/20">Thinking…</span>}
                        </div>
                      </div>
                    )}
                    {m.role === "user" && (
                      <div className="px-4 py-3 rounded-2xl rounded-tr-sm text-[13px] leading-relaxed max-w-[75%]"
                        style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.2)", color: "rgba(255,255,255,0.85)" }}>
                        {m.content}
                      </div>
                    )}
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Quick prompt chips */}
              {messages.length <= 1 && (
                <div className="px-5 flex flex-wrap gap-2 mb-3">
                  {[
                    "Explain the overall architecture",
                    "Find potential security issues",
                    "What does the main entry point do?",
                    "How is authentication handled?",
                    "Suggest performance improvements",
                  ].map(prompt => (
                    <button key={prompt} onClick={() => { setInput(prompt); }}
                      className="px-3 py-1.5 rounded-full text-[11px] transition-all"
                      style={{ background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.45)", border: "1px solid rgba(255,255,255,0.08)" }}>
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="px-4 py-3 border-t border-white/[0.06] flex-shrink-0 flex items-end gap-3"
                style={{ background: "rgba(255,255,255,0.015)" }}>
                <textarea value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder="Ask anything about the codebase… (Enter to send, Shift+Enter for newline)"
                  rows={2}
                  className="flex-1 resize-none px-4 py-3 rounded-xl text-[13px] outline-none transition-all"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.8)", lineHeight: 1.5 }}
                  onFocus={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.35)"; }}
                  onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }} />
                <button onClick={sendMessage} disabled={!input.trim() || streaming}
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                  style={{ background: input.trim() && !streaming ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.04)", border: "1px solid rgba(99,102,241,0.3)", opacity: !input.trim() || streaming ? 0.4 : 1 }}>
                  {streaming ? <span className="text-base animate-spin">⟳</span> : <span className="text-sm">→</span>}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
