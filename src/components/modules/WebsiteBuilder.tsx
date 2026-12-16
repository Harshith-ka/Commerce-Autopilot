"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generateWebsiteHTML, DEFAULT_WEBSITE_CONFIG, type WebsiteConfig, type PreviewProduct } from "@/lib/website-generator";

type Tab = "template" | "brand" | "sections" | "publish";
type Template = "minimal" | "bold" | "premium";

const TEMPLATES: { id: Template; label: string; desc: string; colors: string[] }[] = [
  { id: "minimal", label: "Minimal", desc: "Clean, whitespace-heavy, product-forward", colors: ["#ffffff", "#111827", "#6366f1"] },
  { id: "bold",    label: "Bold",    desc: "Dark, high-contrast, energetic typography", colors: ["#09090b", "#fafafa", "#6366f1"] },
  { id: "premium", label: "Premium", desc: "Luxury, serif typography, gold accents",    colors: ["#0a0a08", "#e8e0d0", "#d4b464"] },
];

const SECTION_DEFS = [
  { id: "hero",         label: "Hero",         icon: "🏠", desc: "Main headline + CTA" },
  { id: "features",     label: "Features",     icon: "✨", desc: "3 key selling points" },
  { id: "products",     label: "Products",     icon: "📦", desc: "Product showcase grid" },
  { id: "about",        label: "About Us",     icon: "🌿", desc: "Brand origin story" },
  { id: "testimonials", label: "Testimonials", icon: "⭐", desc: "Customer reviews" },
  { id: "cta",          label: "Call to Action",icon: "🚀", desc: "Final conversion push" },
];

const FONT_OPTIONS = ["Inter", "Playfair Display", "Lato", "Poppins", "Merriweather", "Roboto", "Oswald", "Montserrat"];

export default function WebsiteBuilder() {
  const [activeTab, setActiveTab] = useState<Tab>("template");
  const [config, setConfig] = useState<WebsiteConfig>(DEFAULT_WEBSITE_CONFIG);
  const [products, setProducts] = useState<PreviewProduct[]>([]);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [generatingSection, setGeneratingSection] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [previewScale, setPreviewScale] = useState(0.45);

  const storeId = typeof window !== "undefined" ? localStorage.getItem("storeId") : null;

  useEffect(() => {
    if (!storeId) return;
    // Load products for preview
    fetch(`/api/products?storeId=${storeId}`)
      .then(r => r.ok ? r.json() : { products: [] })
      .then(d => setProducts(d.products || []))
      .catch(() => {});
    // Load saved config
    fetch(`/api/website/save?storeId=${storeId}`)
      .then(r => r.ok ? r.json() : { data: null })
      .then(d => { if (d.data?.config) setConfig({ ...DEFAULT_WEBSITE_CONFIG, ...d.data.config, template: d.data.template }); })
      .catch(() => {});
  }, [storeId]);

  const previewHTML = useMemo(() => generateWebsiteHTML(config, products), [config, products]);

  const patch = useCallback((partial: Partial<WebsiteConfig>) => {
    setConfig(c => ({ ...c, ...partial }));
    setSaved(false);
  }, []);

  const patchHero = useCallback((partial: Partial<WebsiteConfig["hero"]>) => {
    setConfig(c => ({ ...c, hero: { ...c.hero, ...partial } }));
    setSaved(false);
  }, []);

  const patchAbout = useCallback((partial: Partial<WebsiteConfig["about"]>) => {
    setConfig(c => ({ ...c, about: { ...c.about, ...partial } }));
    setSaved(false);
  }, []);

  const toggleSection = (id: string) => {
    setConfig(c => ({
      ...c,
      sections: c.sections.includes(id) ? c.sections.filter(s => s !== id) : [...c.sections, id],
    }));
    setSaved(false);
  };

  const generateSection = async (sectionId: string) => {
    setGeneratingSection(sectionId);
    try {
      const storeContext = `Brand: ${config.brandName}, Tagline: ${config.tagline}, Products: ${products.map(p => p.name).slice(0, 5).join(", ")}`;
      const res = await fetch("/api/website/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: sectionId, storeContext }),
      });
      if (!res.ok) return;
      const { data } = await res.json();

      if (sectionId === "hero" && data) {
        patchHero({ headline: data.headline, subtitle: data.subtitle, ctaText: data.ctaText });
      } else if (sectionId === "about" && data) {
        patchAbout({ title: data.title, content: data.content });
      } else if (sectionId === "features" && Array.isArray(data)) {
        patch({ features: data.slice(0, 3) });
      } else if (sectionId === "testimonials" && Array.isArray(data)) {
        patch({ testimonials: data.slice(0, 3) });
      }
    } catch {}
    finally { setGeneratingSection(null); }
  };

  const handleSave = async () => {
    if (!storeId) return;
    setSaving(true);
    try {
      await fetch("/api/website/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, template: config.template, config }),
      });
      setSaved(true);
    } catch {}
    finally { setSaving(false); }
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "template", label: "Template", icon: "🎨" },
    { id: "brand",    label: "Brand",    icon: "✏️" },
    { id: "sections", label: "Sections", icon: "🗂️" },
    { id: "publish",  label: "Publish",  icon: "🚀" },
  ];

  return (
    <div className="flex h-full" style={{ background: "#08090c" }}>

      {/* ── LEFT PANEL ── */}
      <div className="flex-shrink-0 flex flex-col h-full overflow-hidden border-r border-white/[0.06]" style={{ width: 340 }}>

        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.06] flex-shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🏗️</span>
            <h2 className="text-sm font-bold text-white">Website Builder</h2>
          </div>
          <p className="text-[11px] text-white/40">Design · generate · publish your storefront</p>
        </div>

        {/* Tab bar */}
        <div className="flex px-3 pt-3 gap-1 flex-shrink-0">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className="flex-1 py-2 rounded-lg text-[10px] font-semibold transition-all flex flex-col items-center gap-0.5"
              style={{
                background: activeTab === t.id ? "rgba(99,102,241,0.15)" : "transparent",
                color: activeTab === t.id ? "#a5b4fc" : "rgba(255,255,255,0.35)",
                border: activeTab === t.id ? "1px solid rgba(99,102,241,0.25)" : "1px solid transparent",
              }}>
              <span className="text-base leading-none">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <AnimatePresence mode="wait">

            {/* ── TEMPLATE TAB ── */}
            {activeTab === "template" && (
              <motion.div key="template" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-3">Choose a template</div>
                <div className="flex flex-col gap-3">
                  {TEMPLATES.map(t => (
                    <button key={t.id} onClick={() => patch({ template: t.id })}
                      className="w-full text-left rounded-xl overflow-hidden transition-all"
                      style={{
                        border: config.template === t.id ? "1.5px solid rgba(99,102,241,0.5)" : "1px solid rgba(255,255,255,0.07)",
                        background: config.template === t.id ? "rgba(99,102,241,0.06)" : "rgba(255,255,255,0.02)",
                      }}>
                      {/* Mini color palette preview */}
                      <div className="flex h-8">
                        {t.colors.map((c, i) => (
                          <div key={i} className="flex-1" style={{ background: c }} />
                        ))}
                      </div>
                      <div className="px-3 py-2.5 flex items-center justify-between">
                        <div>
                          <div className="text-[12px] font-bold text-white/85">{t.label}</div>
                          <div className="text-[10px] text-white/40 mt-0.5">{t.desc}</div>
                        </div>
                        {config.template === t.id && (
                          <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] text-white font-bold">✓</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── BRAND TAB ── */}
            {activeTab === "brand" && (
              <motion.div key="brand" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
                <div>
                  <label className="label-sm">Brand Name</label>
                  <input value={config.brandName} onChange={e => patch({ brandName: e.target.value })}
                    className="w-full input-dark mt-1.5" placeholder="OrganicHub" />
                </div>
                <div>
                  <label className="label-sm">Tagline</label>
                  <input value={config.tagline} onChange={e => patch({ tagline: e.target.value })}
                    className="w-full input-dark mt-1.5" placeholder="Pure. Natural. Powerful." />
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="label-sm">Primary Color</label>
                    <div className="flex items-center gap-2 mt-1.5">
                      <input type="color" value={config.primaryColor} onChange={e => patch({ primaryColor: e.target.value })}
                        className="w-9 h-9 rounded-lg cursor-pointer border border-white/10 p-0.5 bg-transparent" />
                      <input value={config.primaryColor} onChange={e => patch({ primaryColor: e.target.value })}
                        className="flex-1 input-dark font-mono text-xs" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="label-sm">Accent Color</label>
                    <div className="flex items-center gap-2 mt-1.5">
                      <input type="color" value={config.accentColor} onChange={e => patch({ accentColor: e.target.value })}
                        className="w-9 h-9 rounded-lg cursor-pointer border border-white/10 p-0.5 bg-transparent" />
                      <input value={config.accentColor} onChange={e => patch({ accentColor: e.target.value })}
                        className="flex-1 input-dark font-mono text-xs" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="label-sm">Heading Font</label>
                  <select value={config.fontHeading} onChange={e => patch({ fontHeading: e.target.value })}
                    className="w-full input-dark mt-1.5">
                    {FONT_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-sm">Body Font</label>
                  <select value={config.fontBody} onChange={e => patch({ fontBody: e.target.value })}
                    className="w-full input-dark mt-1.5">
                    {FONT_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-sm">Contact Email</label>
                  <input value={config.footer.email || ""} onChange={e => patch({ footer: { ...config.footer, email: e.target.value } })}
                    className="w-full input-dark mt-1.5" placeholder="hello@yourbrand.com" />
                </div>
                <div>
                  <label className="label-sm">Phone</label>
                  <input value={config.footer.phone || ""} onChange={e => patch({ footer: { ...config.footer, phone: e.target.value } })}
                    className="w-full input-dark mt-1.5" placeholder="+91 98765 43210" />
                </div>
              </motion.div>
            )}

            {/* ── SECTIONS TAB ── */}
            {activeTab === "sections" && (
              <motion.div key="sections" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-white/25 mb-1">Toggle & edit sections</div>
                {SECTION_DEFS.map(s => {
                  const enabled = config.sections.includes(s.id);
                  const isEditing = editingSection === s.id;
                  const isGenerating = generatingSection === s.id;
                  return (
                    <div key={s.id} className="rounded-xl overflow-hidden"
                      style={{ border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
                      <div className="flex items-center gap-3 px-3 py-2.5">
                        <span className="text-base">{s.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-[12px] font-semibold text-white/80">{s.label}</div>
                          <div className="text-[10px] text-white/35">{s.desc}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setEditingSection(isEditing ? null : s.id)}
                            className="px-2 py-1 rounded-lg text-[10px] font-semibold transition-all"
                            style={{ background: isEditing ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.05)", color: isEditing ? "#a5b4fc" : "rgba(255,255,255,0.4)" }}>
                            Edit
                          </button>
                          <button onClick={() => toggleSection(s.id)}
                            className="w-10 h-5 rounded-full transition-all flex-shrink-0 relative"
                            style={{ background: enabled ? "#6366f1" : "rgba(255,255,255,0.1)" }}>
                            <div className="absolute top-0.5 rounded-full w-4 h-4 bg-white transition-all"
                              style={{ left: enabled ? "calc(100% - 18px)" : "2px" }} />
                          </button>
                        </div>
                      </div>

                      {/* Expanded editor */}
                      <AnimatePresence>
                        {isEditing && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden border-t border-white/[0.06]">
                            <div className="p-3 flex flex-col gap-2.5">

                              {s.id === "hero" && <>
                                <div>
                                  <label className="label-sm">Headline</label>
                                  <input value={config.hero.headline} onChange={e => patchHero({ headline: e.target.value })}
                                    className="w-full input-dark mt-1" />
                                </div>
                                <div>
                                  <label className="label-sm">Subtitle</label>
                                  <textarea value={config.hero.subtitle} onChange={e => patchHero({ subtitle: e.target.value })}
                                    className="w-full input-dark mt-1 resize-none" rows={2} />
                                </div>
                                <div>
                                  <label className="label-sm">CTA Button Text</label>
                                  <input value={config.hero.ctaText} onChange={e => patchHero({ ctaText: e.target.value })}
                                    className="w-full input-dark mt-1" />
                                </div>
                              </>}

                              {s.id === "about" && <>
                                <div>
                                  <label className="label-sm">Section Title</label>
                                  <input value={config.about.title} onChange={e => patchAbout({ title: e.target.value })}
                                    className="w-full input-dark mt-1" />
                                </div>
                                <div>
                                  <label className="label-sm">Story</label>
                                  <textarea value={config.about.content} onChange={e => patchAbout({ content: e.target.value })}
                                    className="w-full input-dark mt-1 resize-none" rows={4} />
                                </div>
                              </>}

                              {s.id === "features" && config.features.map((f, i) => (
                                <div key={i} className="flex gap-2 items-start">
                                  <input value={f.icon} onChange={e => {
                                    const nf = [...config.features]; nf[i] = { ...nf[i], icon: e.target.value };
                                    patch({ features: nf });
                                  }} className="input-dark w-12 text-center" />
                                  <div className="flex-1 flex flex-col gap-1">
                                    <input value={f.title} onChange={e => {
                                      const nf = [...config.features]; nf[i] = { ...nf[i], title: e.target.value };
                                      patch({ features: nf });
                                    }} className="input-dark" placeholder="Title" />
                                    <input value={f.desc} onChange={e => {
                                      const nf = [...config.features]; nf[i] = { ...nf[i], desc: e.target.value };
                                      patch({ features: nf });
                                    }} className="input-dark" placeholder="Description" />
                                  </div>
                                </div>
                              ))}

                              {["hero", "about", "features", "testimonials"].includes(s.id) && (
                                <button onClick={() => generateSection(s.id)} disabled={!!isGenerating}
                                  className="w-full py-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5"
                                  style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.25)", opacity: isGenerating ? 0.6 : 1 }}>
                                  {isGenerating ? (
                                    <><span className="animate-spin">⟳</span> Generating…</>
                                  ) : (
                                    <><span>✨</span> Generate with AI</>
                                  )}
                                </button>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* ── PUBLISH TAB ── */}
            {activeTab === "publish" && (
              <motion.div key="publish" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
                <div className="p-4 rounded-xl" style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)" }}>
                  <div className="text-[11px] font-bold text-emerald-400 mb-1">Your website is ready to publish</div>
                  <div className="text-[11px] text-emerald-400/60 leading-relaxed">
                    Save your configuration, then download the HTML or deploy to Vercel with a custom domain.
                  </div>
                </div>
                <button onClick={handleSave} disabled={saving}
                  className="w-full py-3 rounded-xl text-[12px] font-bold transition-all"
                  style={{ background: saved ? "rgba(16,185,129,0.15)" : "rgba(99,102,241,0.2)", color: saved ? "#34d399" : "#a5b4fc", border: `1px solid ${saved ? "rgba(16,185,129,0.3)" : "rgba(99,102,241,0.3)"}` }}>
                  {saving ? "Saving…" : saved ? "✓ Configuration Saved" : "Save Configuration"}
                </button>
                <button onClick={() => {
                  const blob = new Blob([previewHTML], { type: "text/html" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a"); a.href = url; a.download = `${config.brandName.replace(/\s+/g, "-").toLowerCase()}-website.html`; a.click();
                  URL.revokeObjectURL(url);
                }}
                  className="w-full py-3 rounded-xl text-[12px] font-bold transition-all"
                  style={{ background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  ⬇ Download HTML
                </button>
                <div className="p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="text-[11px] font-semibold text-white/50 mb-2">Products pulled from your store</div>
                  {products.length === 0 ? (
                    <div className="text-[11px] text-white/25">No products found — add products first</div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      {products.slice(0, 6).map(p => (
                        <div key={p.id} className="flex items-center justify-between text-[11px]">
                          <span className="text-white/60">{p.name}</span>
                          <span className="font-mono text-white/40">₹{p.price.toLocaleString("en-IN")}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Bottom save bar */}
        <div className="px-4 py-3 border-t border-white/[0.06] flex-shrink-0">
          <button onClick={handleSave} disabled={saving || saved}
            className="w-full py-2.5 rounded-xl text-[11px] font-bold transition-all"
            style={{ background: saved ? "rgba(16,185,129,0.1)" : "rgba(99,102,241,0.18)", color: saved ? "#34d399" : "#a5b4fc", border: `1px solid ${saved ? "rgba(16,185,129,0.2)" : "rgba(99,102,241,0.25)"}` }}>
            {saving ? "Saving…" : saved ? "✓ Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* ── RIGHT PANEL: LIVE PREVIEW ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Preview toolbar */}
        <div className="px-5 py-3 border-b border-white/[0.06] flex-shrink-0 flex items-center justify-between"
          style={{ background: "rgba(255,255,255,0.015)" }}>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-white/30 uppercase tracking-widest">Live Preview</span>
            <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide"
              style={{ background: "rgba(16,185,129,0.12)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}>
              {config.template}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/30 font-mono">Zoom</span>
            {[0.35, 0.45, 0.6, 0.75].map(s => (
              <button key={s} onClick={() => setPreviewScale(s)}
                className="px-2 py-1 rounded text-[10px] font-mono transition-all"
                style={{ background: previewScale === s ? "rgba(99,102,241,0.2)" : "transparent", color: previewScale === s ? "#a5b4fc" : "rgba(255,255,255,0.3)" }}>
                {Math.round(s * 100)}%
              </button>
            ))}
          </div>
        </div>

        {/* Preview iframe */}
        <div className="flex-1 overflow-auto p-6" style={{ background: "#050508" }}>
          <div className="mx-auto relative" style={{ width: `${Math.round(1200 * previewScale)}px`, minHeight: `${Math.round(900 * previewScale)}px` }}>
            <iframe
              srcDoc={previewHTML}
              className="border-0 rounded-xl overflow-hidden shadow-2xl"
              style={{
                width: 1200,
                height: 900,
                transform: `scale(${previewScale})`,
                transformOrigin: "top left",
                display: "block",
                pointerEvents: "none",
              }}
              title="Website Preview"
            />
          </div>
        </div>
      </div>

      <style jsx>{`
        .label-sm { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: rgba(255,255,255,.3); display: block; }
        .input-dark { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 7px 10px; font-size: 12px; color: rgba(255,255,255,0.8); width: 100%; outline: none; transition: border-color .15s; }
        .input-dark:focus { border-color: rgba(99,102,241,0.4); }
        .input-dark::placeholder { color: rgba(255,255,255,0.2); }
        select.input-dark option { background: #1a1b2e; }
      `}</style>
    </div>
  );
}
