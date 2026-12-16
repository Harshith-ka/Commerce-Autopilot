export interface WebsiteSection {
  id: string;
  enabled: boolean;
}

export interface WebsiteConfig {
  template: "minimal" | "bold" | "premium";
  brandName: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  fontHeading: string;
  fontBody: string;
  hero: {
    headline: string;
    subtitle: string;
    ctaText: string;
    ctaSecondary?: string;
  };
  about: {
    title: string;
    content: string;
  };
  features: { icon: string; title: string; desc: string }[];
  testimonials: { name: string; city: string; text: string; rating: number }[];
  footer: { phone?: string; email?: string; address?: string };
  sections: string[];
}

export interface PreviewProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  description?: string | null;
  category?: string | null;
  imageUrl?: string | null;
}

export const DEFAULT_WEBSITE_CONFIG: WebsiteConfig = {
  template: "minimal",
  brandName: "OrganicHub",
  tagline: "Pure. Natural. Powerful.",
  primaryColor: "#6366f1",
  accentColor: "#10b981",
  fontHeading: "Playfair Display",
  fontBody: "Inter",
  hero: {
    headline: "Nature's Power, Delivered Daily",
    subtitle: "Premium organic superfoods crafted for modern wellness. No fillers, no compromise — just pure results.",
    ctaText: "Shop Now",
    ctaSecondary: "Our Story",
  },
  about: {
    title: "Why We Started",
    content: "We got tired of supplement shelves full of artificial ingredients and hidden fillers. OrganicHub was born out of a simple belief: your body deserves better. Every product is third-party tested, 100% organic, and designed to actually work.",
  },
  features: [
    { icon: "🌿", title: "100% Organic", desc: "Every ingredient is certified organic and free from harmful additives." },
    { icon: "🔬", title: "Third-Party Tested", desc: "Independent lab-verified purity and potency on every batch." },
    { icon: "🚀", title: "Fast Delivery", desc: "Same-day dispatch. Your wellness journey shouldn't wait." },
  ],
  testimonials: [
    { name: "Priya Sharma", city: "Mumbai", text: "The Organic Matcha completely changed my morning routine. I feel focused and calm all day without the coffee crash.", rating: 5 },
    { name: "Arjun Reddy", city: "Bangalore", text: "I've tried many ashwagandha brands. OrganicHub's is the only one where I actually felt the difference within a week.", rating: 5 },
    { name: "Neha Kapoor", city: "Delhi", text: "Quality is unmatched. Finally a brand that's transparent about what goes into their products.", rating: 5 },
  ],
  footer: { phone: "+91 98765 43210", email: "hello@organichub.in", address: "Mumbai, Maharashtra" },
  sections: ["hero", "features", "products", "about", "testimonials", "cta"],
};

function stars(n: number) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

function productCard(p: PreviewProduct, primary: string): string {
  const discount = p.comparePrice && p.comparePrice > p.price
    ? Math.round(((p.comparePrice - p.price) / p.comparePrice) * 100)
    : null;
  const bg = p.imageUrl
    ? `background-image:url(${p.imageUrl});background-size:cover;background-position:center`
    : `background:linear-gradient(135deg,${primary}22,${primary}44)`;
  return `
    <div style="border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;transition:transform .2s,box-shadow .2s;cursor:pointer"
      onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 12px 40px rgba(0,0,0,0.10)'"
      onmouseout="this.style.transform='';this.style.boxShadow=''">
      <div style="height:200px;${bg};display:flex;align-items:center;justify-content:center;font-size:48px">
        ${!p.imageUrl ? "🌿" : ""}
        ${discount ? `<span style="position:absolute;top:12px;right:12px;background:${primary};color:white;font-size:11px;font-weight:700;padding:4px 8px;border-radius:20px">${discount}% OFF</span>` : ""}
      </div>
      <div style="padding:16px">
        <div style="font-size:11px;font-weight:600;color:#9ca3af;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">${p.category || "Organic"}</div>
        <div style="font-weight:700;font-size:15px;color:#111827;margin-bottom:6px">${p.name}</div>
        <div style="font-size:12px;color:#6b7280;margin-bottom:12px;line-height:1.5">${(p.description || "").slice(0, 80)}${(p.description || "").length > 80 ? "…" : ""}</div>
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div>
            <span style="font-size:18px;font-weight:800;color:#111827">₹${p.price.toLocaleString("en-IN")}</span>
            ${p.comparePrice && p.comparePrice > p.price ? `<span style="font-size:13px;color:#9ca3af;text-decoration:line-through;margin-left:6px">₹${p.comparePrice.toLocaleString("en-IN")}</span>` : ""}
          </div>
          <button style="background:${primary};color:white;border:none;padding:8px 16px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer">Add to Cart</button>
        </div>
      </div>
    </div>`;
}

export function generateWebsiteHTML(cfg: WebsiteConfig, products: PreviewProduct[]): string {
  const p = cfg.primaryColor;
  const a = cfg.accentColor;
  const enabled = new Set(cfg.sections);

  const gfLink = `https://fonts.googleapis.com/css2?family=${cfg.fontHeading.replace(/ /g, "+")}:wght@400;600;700&family=${cfg.fontBody.replace(/ /g, "+")}:wght@300;400;500;600;700&display=swap`;

  // ─── MINIMAL TEMPLATE ───────────────────────────────────────────────
  if (cfg.template === "minimal") {
    return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${cfg.brandName} — ${cfg.tagline}</title>
<link rel="stylesheet" href="${gfLink}">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'${cfg.fontBody}',system-ui,sans-serif;color:#111827;background:#fff;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
.container{max-width:1120px;margin:0 auto;padding:0 24px}
</style>
</head><body>

<!-- NAV -->
<nav style="position:sticky;top:0;z-index:100;background:rgba(255,255,255,0.95);backdrop-filter:blur(8px);border-bottom:1px solid #f3f4f6;padding:16px 0">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between">
    <span style="font-family:'${cfg.fontHeading}',serif;font-size:22px;font-weight:700;color:${p}">${cfg.brandName}</span>
    <div style="display:flex;gap:28px;font-size:14px;font-weight:500;color:#374151">
      <a href="#products">Shop</a><a href="#about">About</a><a href="#contact">Contact</a>
    </div>
    <button style="background:${p};color:white;border:none;padding:10px 22px;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer">${cfg.hero.ctaText}</button>
  </div>
</nav>

${enabled.has("hero") ? `
<!-- HERO -->
<section style="padding:96px 0 80px;background:linear-gradient(135deg,${p}08 0%,${a}08 100%)">
  <div class="container" style="text-align:center;max-width:720px;margin:0 auto">
    <div style="display:inline-block;background:${p}15;color:${p};font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:6px 16px;border-radius:20px;margin-bottom:24px">${cfg.tagline}</div>
    <h1 style="font-family:'${cfg.fontHeading}',serif;font-size:clamp(36px,5vw,62px);font-weight:700;line-height:1.1;color:#111827;margin-bottom:20px">${cfg.hero.headline}</h1>
    <p style="font-size:18px;color:#6b7280;line-height:1.7;margin-bottom:36px">${cfg.hero.subtitle}</p>
    <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
      <button style="background:${p};color:white;border:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer">${cfg.hero.ctaText}</button>
      ${cfg.hero.ctaSecondary ? `<button style="background:transparent;color:${p};border:2px solid ${p};padding:14px 32px;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer">${cfg.hero.ctaSecondary}</button>` : ""}
    </div>
  </div>
</section>` : ""}

${enabled.has("features") ? `
<!-- FEATURES -->
<section style="padding:80px 0">
  <div class="container">
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:32px">
      ${cfg.features.map(f => `
        <div style="text-align:center;padding:32px 24px">
          <div style="font-size:40px;margin-bottom:16px">${f.icon}</div>
          <div style="font-size:17px;font-weight:700;color:#111827;margin-bottom:8px">${f.title}</div>
          <div style="font-size:14px;color:#6b7280;line-height:1.6">${f.desc}</div>
        </div>`).join("")}
    </div>
  </div>
</section>` : ""}

${enabled.has("products") && products.length > 0 ? `
<!-- PRODUCTS -->
<section id="products" style="padding:80px 0;background:#f9fafb">
  <div class="container">
    <h2 style="font-family:'${cfg.fontHeading}',serif;font-size:38px;font-weight:700;text-align:center;margin-bottom:12px">Our Products</h2>
    <p style="text-align:center;color:#6b7280;font-size:16px;margin-bottom:48px">Carefully curated, scientifically backed</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:24px;position:relative">
      ${products.slice(0, 6).map(pr => productCard(pr, p)).join("")}
    </div>
  </div>
</section>` : ""}

${enabled.has("about") ? `
<!-- ABOUT -->
<section id="about" style="padding:96px 0">
  <div class="container" style="display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:center">
    <div>
      <div style="font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${a};margin-bottom:16px">Our Story</div>
      <h2 style="font-family:'${cfg.fontHeading}',serif;font-size:38px;font-weight:700;line-height:1.2;margin-bottom:20px">${cfg.about.title}</h2>
      <p style="font-size:16px;color:#4b5563;line-height:1.8">${cfg.about.content}</p>
    </div>
    <div style="background:linear-gradient(135deg,${p}18,${a}18);border-radius:24px;height:360px;display:flex;align-items:center;justify-content:center;font-size:80px">🌿</div>
  </div>
</section>` : ""}

${enabled.has("testimonials") ? `
<!-- TESTIMONIALS -->
<section style="padding:80px 0;background:#f9fafb">
  <div class="container">
    <h2 style="font-family:'${cfg.fontHeading}',serif;font-size:36px;font-weight:700;text-align:center;margin-bottom:48px">What Customers Say</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
      ${cfg.testimonials.map(t => `
        <div style="background:white;border:1px solid #e5e7eb;border-radius:16px;padding:28px">
          <div style="color:${p};font-size:20px;margin-bottom:12px">${stars(t.rating)}</div>
          <p style="font-size:14px;color:#374151;line-height:1.7;margin-bottom:16px">"${t.text}"</p>
          <div style="font-weight:700;font-size:13px;color:#111827">${t.name}</div>
          <div style="font-size:12px;color:#9ca3af">${t.city}</div>
        </div>`).join("")}
    </div>
  </div>
</section>` : ""}

${enabled.has("cta") ? `
<!-- CTA -->
<section style="padding:96px 0;background:linear-gradient(135deg,${p},${a});text-align:center">
  <div class="container">
    <h2 style="font-family:'${cfg.fontHeading}',serif;font-size:42px;font-weight:700;color:white;margin-bottom:16px">Ready to feel the difference?</h2>
    <p style="font-size:18px;color:rgba(255,255,255,0.8);margin-bottom:36px">Join 12,000+ customers who've made the switch to organic.</p>
    <button style="background:white;color:${p};border:none;padding:16px 40px;border-radius:12px;font-size:16px;font-weight:800;cursor:pointer">${cfg.hero.ctaText}</button>
  </div>
</section>` : ""}

<!-- FOOTER -->
<footer id="contact" style="padding:48px 0;background:#111827;color:#9ca3af">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
    <div>
      <div style="font-family:'${cfg.fontHeading}',serif;font-size:20px;font-weight:700;color:white;margin-bottom:6px">${cfg.brandName}</div>
      <div style="font-size:13px">${cfg.tagline}</div>
    </div>
    <div style="font-size:13px;line-height:1.8">
      ${cfg.footer.email ? `<div>✉️ ${cfg.footer.email}</div>` : ""}
      ${cfg.footer.phone ? `<div>📞 ${cfg.footer.phone}</div>` : ""}
      ${cfg.footer.address ? `<div>📍 ${cfg.footer.address}</div>` : ""}
    </div>
    <div style="font-size:12px">© ${new Date().getFullYear()} ${cfg.brandName}. All rights reserved.</div>
  </div>
</footer>

</body></html>`;
  }

  // ─── BOLD TEMPLATE ────────────────────────────────────────────────────
  if (cfg.template === "bold") {
    return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${cfg.brandName} — ${cfg.tagline}</title>
<link rel="stylesheet" href="${gfLink}">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'${cfg.fontBody}',system-ui,sans-serif;background:#09090b;color:#fafafa;-webkit-font-smoothing:antialiased}
.container{max-width:1120px;margin:0 auto;padding:0 24px}
</style>
</head><body>

<nav style="position:sticky;top:0;z-index:100;background:rgba(9,9,11,0.95);backdrop-filter:blur(10px);border-bottom:1px solid rgba(255,255,255,0.06);padding:18px 0">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between">
    <span style="font-size:24px;font-weight:900;letter-spacing:-.03em;color:${p}">${cfg.brandName.toUpperCase()}</span>
    <div style="display:flex;gap:28px;font-size:13px;font-weight:600;color:rgba(255,255,255,0.6);text-transform:uppercase;letter-spacing:.06em">
      <a href="#products">Shop</a><a href="#about">About</a><a href="#contact">Contact</a>
    </div>
    <button style="background:${p};color:white;border:none;padding:10px 24px;border-radius:6px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;cursor:pointer">${cfg.hero.ctaText}</button>
  </div>
</nav>

${enabled.has("hero") ? `
<section style="min-height:90vh;display:flex;align-items:center;padding:80px 0;background:radial-gradient(ellipse 60% 50% at 50% 50%,${p}20,transparent)">
  <div class="container" style="text-align:center">
    <div style="font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${p};margin-bottom:24px">${cfg.tagline}</div>
    <h1 style="font-size:clamp(48px,8vw,96px);font-weight:900;line-height:1;letter-spacing:-.04em;margin-bottom:24px;background:linear-gradient(135deg,#fff 0%,rgba(255,255,255,0.6) 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent">${cfg.hero.headline}</h1>
    <p style="font-size:18px;color:rgba(255,255,255,0.5);line-height:1.7;max-width:560px;margin:0 auto 40px">${cfg.hero.subtitle}</p>
    <div style="display:flex;gap:12px;justify-content:center">
      <button style="background:${p};color:white;border:none;padding:16px 36px;border-radius:6px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;cursor:pointer">${cfg.hero.ctaText}</button>
      ${cfg.hero.ctaSecondary ? `<button style="background:transparent;color:rgba(255,255,255,0.7);border:1px solid rgba(255,255,255,0.15);padding:16px 36px;border-radius:6px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;cursor:pointer">${cfg.hero.ctaSecondary}</button>` : ""}
    </div>
  </div>
</section>` : ""}

${enabled.has("features") ? `
<section style="padding:80px 0;border-top:1px solid rgba(255,255,255,0.06)">
  <div class="container" style="display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:rgba(255,255,255,0.06)">
    ${cfg.features.map(f => `
      <div style="padding:48px 36px;background:#09090b">
        <div style="font-size:36px;margin-bottom:20px">${f.icon}</div>
        <div style="font-size:19px;font-weight:800;letter-spacing:-.02em;margin-bottom:10px">${f.title}</div>
        <div style="font-size:14px;color:rgba(255,255,255,0.45);line-height:1.7">${f.desc}</div>
      </div>`).join("")}
  </div>
</section>` : ""}

${enabled.has("products") && products.length > 0 ? `
<section id="products" style="padding:96px 0">
  <div class="container">
    <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:48px">
      <h2 style="font-size:48px;font-weight:900;letter-spacing:-.04em">The Collection</h2>
      <span style="font-size:13px;font-weight:600;color:${p};text-transform:uppercase;letter-spacing:.08em">${products.length} Products</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px">
      ${products.slice(0, 6).map(pr => {
        const discount = pr.comparePrice && pr.comparePrice > pr.price
          ? Math.round(((pr.comparePrice - pr.price) / pr.comparePrice) * 100) : null;
        return `
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;overflow:hidden;cursor:pointer;transition:border-color .2s"
          onmouseover="this.style.borderColor='${p}60'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
          <div style="height:200px;background:linear-gradient(135deg,${p}20,${a}20);display:flex;align-items:center;justify-content:center;font-size:52px;position:relative">
            🌿
            ${discount ? `<span style="position:absolute;top:12px;left:12px;background:${p};color:white;font-size:10px;font-weight:800;padding:4px 10px;border-radius:4px;letter-spacing:.06em">${discount}% OFF</span>` : ""}
          </div>
          <div style="padding:20px">
            <div style="font-size:10px;color:${p};font-weight:700;text-transform:uppercase;letter-spacing:.1em;margin-bottom:6px">${pr.category || "Organic"}</div>
            <div style="font-size:16px;font-weight:800;letter-spacing:-.02em;margin-bottom:8px">${pr.name}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px">
              <span style="font-size:20px;font-weight:900">₹${pr.price.toLocaleString("en-IN")}</span>
              <button style="background:${p};color:white;border:none;padding:8px 18px;border-radius:6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;cursor:pointer">Add</button>
            </div>
          </div>
        </div>`;
      }).join("")}
    </div>
  </div>
</section>` : ""}

${enabled.has("about") ? `
<section id="about" style="padding:96px 0;border-top:1px solid rgba(255,255,255,0.06)">
  <div class="container" style="display:grid;grid-template-columns:1fr 1fr;gap:96px;align-items:center">
    <div style="background:linear-gradient(135deg,${p}20,${a}10);border-radius:16px;height:400px;display:flex;align-items:center;justify-content:center;font-size:96px">🌿</div>
    <div>
      <div style="font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${p};margin-bottom:20px">About Us</div>
      <h2 style="font-size:48px;font-weight:900;letter-spacing:-.04em;line-height:1;margin-bottom:24px">${cfg.about.title}</h2>
      <p style="font-size:16px;color:rgba(255,255,255,0.55);line-height:1.8">${cfg.about.content}</p>
    </div>
  </div>
</section>` : ""}

${enabled.has("testimonials") ? `
<section style="padding:80px 0;background:rgba(255,255,255,0.02);border-top:1px solid rgba(255,255,255,0.06)">
  <div class="container">
    <h2 style="font-size:42px;font-weight:900;letter-spacing:-.04em;text-align:center;margin-bottom:48px">Real Results</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
      ${cfg.testimonials.map(t => `
        <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:28px">
          <div style="color:${p};font-size:18px;margin-bottom:16px">${stars(t.rating)}</div>
          <p style="font-size:15px;color:rgba(255,255,255,0.7);line-height:1.7;margin-bottom:20px">"${t.text}"</p>
          <div style="font-weight:800;font-size:14px">${t.name}</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.35)">${t.city}</div>
        </div>`).join("")}
    </div>
  </div>
</section>` : ""}

${enabled.has("cta") ? `
<section style="padding:120px 0;text-align:center;background:linear-gradient(135deg,${p}30,${a}15)">
  <div class="container">
    <h2 style="font-size:clamp(36px,6vw,72px);font-weight:900;letter-spacing:-.04em;margin-bottom:20px">Start Today.</h2>
    <p style="font-size:18px;color:rgba(255,255,255,0.5);margin-bottom:40px">Over 12,000 customers already switched.</p>
    <button style="background:${p};color:white;border:none;padding:18px 48px;border-radius:6px;font-size:15px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;cursor:pointer">${cfg.hero.ctaText}</button>
  </div>
</section>` : ""}

<footer id="contact" style="padding:48px 0;border-top:1px solid rgba(255,255,255,0.06)">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
    <div style="font-size:20px;font-weight:900;letter-spacing:-.02em;color:${p}">${cfg.brandName.toUpperCase()}</div>
    <div style="font-size:12px;color:rgba(255,255,255,0.35);display:flex;gap:20px">
      ${cfg.footer.email ? `<span>✉️ ${cfg.footer.email}</span>` : ""}
      ${cfg.footer.phone ? `<span>📞 ${cfg.footer.phone}</span>` : ""}
    </div>
    <div style="font-size:11px;color:rgba(255,255,255,0.25)">© ${new Date().getFullYear()} ${cfg.brandName}</div>
  </div>
</footer>
</body></html>`;
  }

  // ─── PREMIUM TEMPLATE ────────────────────────────────────────────────
  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${cfg.brandName}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500&display=swap">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter',system-ui,sans-serif;background:#0a0a08;color:#e8e0d0;-webkit-font-smoothing:antialiased}
.container{max-width:1120px;margin:0 auto;padding:0 24px}
h1,h2,h3{font-family:'Cormorant Garamond',Georgia,serif}
</style>
</head><body>

<nav style="position:sticky;top:0;z-index:100;background:rgba(10,10,8,0.98);backdrop-filter:blur(12px);border-bottom:1px solid rgba(212,180,100,0.12);padding:20px 0">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between">
    <div>
      <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;font-weight:600;color:#d4b464;letter-spacing:.02em">${cfg.brandName}</div>
      <div style="font-size:9px;letter-spacing:.25em;text-transform:uppercase;color:rgba(212,180,100,0.5);margin-top:1px">${cfg.tagline}</div>
    </div>
    <div style="display:flex;gap:32px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:rgba(232,224,208,0.5)">
      <a href="#products">Collection</a><a href="#about">Maison</a><a href="#contact">Contact</a>
    </div>
    <button style="background:transparent;color:#d4b464;border:1px solid rgba(212,180,100,0.35);padding:10px 26px;font-size:11px;letter-spacing:.15em;text-transform:uppercase;cursor:pointer">${cfg.hero.ctaText}</button>
  </div>
</nav>

${enabled.has("hero") ? `
<section style="min-height:92vh;display:flex;align-items:center;justify-content:center;padding:80px 0;text-align:center;background:radial-gradient(ellipse 50% 60% at 50% 50%,rgba(212,180,100,0.06),transparent)">
  <div>
    <div style="width:48px;height:1px;background:#d4b464;margin:0 auto 32px;opacity:0.4"></div>
    <div style="font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:rgba(212,180,100,0.6);margin-bottom:32px">${cfg.tagline}</div>
    <h1 style="font-size:clamp(42px,7vw,84px);font-weight:600;line-height:1.1;letter-spacing:-.01em;color:#e8e0d0;margin-bottom:28px;max-width:800px">${cfg.hero.headline}</h1>
    <p style="font-size:16px;font-weight:300;color:rgba(232,224,208,0.45);line-height:1.8;max-width:520px;margin:0 auto 48px">${cfg.hero.subtitle}</p>
    <div style="width:48px;height:1px;background:#d4b464;margin:0 auto 32px;opacity:0.4"></div>
    <button style="background:transparent;color:#d4b464;border:1px solid rgba(212,180,100,0.4);padding:14px 40px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;cursor:pointer">${cfg.hero.ctaText}</button>
  </div>
</section>` : ""}

${enabled.has("features") ? `
<section style="padding:80px 0;border-top:1px solid rgba(212,180,100,0.08)">
  <div class="container" style="display:grid;grid-template-columns:repeat(3,1fr);gap:48px">
    ${cfg.features.map(f => `
      <div style="text-align:center;padding:0 16px">
        <div style="font-size:32px;margin-bottom:20px;filter:grayscale(0.2)">${f.icon}</div>
        <div style="font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#d4b464;margin-bottom:12px">${f.title}</div>
        <div style="font-size:13px;font-weight:300;color:rgba(232,224,208,0.45);line-height:1.8">${f.desc}</div>
      </div>`).join("")}
  </div>
</section>` : ""}

${enabled.has("products") && products.length > 0 ? `
<section id="products" style="padding:96px 0;border-top:1px solid rgba(212,180,100,0.08)">
  <div class="container">
    <div style="text-align:center;margin-bottom:64px">
      <div style="font-size:10px;letter-spacing:.25em;text-transform:uppercase;color:rgba(212,180,100,0.5);margin-bottom:16px">The Collection</div>
      <h2 style="font-size:46px;font-weight:600;letter-spacing:-.01em;color:#e8e0d0">Curated Excellence</h2>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:24px">
      ${products.slice(0, 6).map(pr => `
        <div style="border:1px solid rgba(212,180,100,0.1);cursor:pointer;transition:border-color .3s"
          onmouseover="this.style.borderColor='rgba(212,180,100,0.35)'" onmouseout="this.style.borderColor='rgba(212,180,100,0.1)'">
          <div style="height:240px;background:linear-gradient(135deg,rgba(212,180,100,0.08),rgba(212,180,100,0.03));display:flex;align-items:center;justify-content:center;font-size:56px">🌿</div>
          <div style="padding:20px 20px 24px">
            <div style="font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:rgba(212,180,100,0.5);margin-bottom:8px">${pr.category || "Collection"}</div>
            <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:20px;font-weight:600;color:#e8e0d0;margin-bottom:4px">${pr.name}</div>
            <div style="font-size:13px;font-weight:300;color:rgba(232,224,208,0.35);margin-bottom:16px">${(pr.description || "").slice(0, 60)}…</div>
            <div style="display:flex;align-items:center;justify-content:space-between">
              <span style="font-family:'Cormorant Garamond',Georgia,serif;font-size:22px;color:#d4b464">₹${pr.price.toLocaleString("en-IN")}</span>
              <button style="background:transparent;color:#d4b464;border:1px solid rgba(212,180,100,0.3);padding:7px 18px;font-size:10px;letter-spacing:.15em;text-transform:uppercase;cursor:pointer">Add</button>
            </div>
          </div>
        </div>`).join("")}
    </div>
  </div>
</section>` : ""}

${enabled.has("about") ? `
<section id="about" style="padding:96px 0;border-top:1px solid rgba(212,180,100,0.08)">
  <div class="container" style="max-width:680px;margin:0 auto;text-align:center">
    <div style="font-size:10px;letter-spacing:.25em;text-transform:uppercase;color:rgba(212,180,100,0.5);margin-bottom:24px">Maison</div>
    <h2 style="font-size:46px;font-weight:600;letter-spacing:-.01em;line-height:1.15;margin-bottom:28px;color:#e8e0d0">${cfg.about.title}</h2>
    <p style="font-size:15px;font-weight:300;color:rgba(232,224,208,0.5);line-height:2">${cfg.about.content}</p>
  </div>
</section>` : ""}

${enabled.has("testimonials") ? `
<section style="padding:80px 0;border-top:1px solid rgba(212,180,100,0.08)">
  <div class="container">
    <div style="text-align:center;margin-bottom:56px">
      <div style="font-size:10px;letter-spacing:.25em;text-transform:uppercase;color:rgba(212,180,100,0.5)">Testimonials</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:32px">
      ${cfg.testimonials.map(t => `
        <div style="padding:32px;border-top:1px solid rgba(212,180,100,0.15)">
          <p style="font-family:'Cormorant Garamond',Georgia,serif;font-size:18px;font-style:italic;color:rgba(232,224,208,0.6);line-height:1.7;margin-bottom:24px">"${t.text}"</p>
          <div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#d4b464">${t.name}</div>
          <div style="font-size:11px;color:rgba(212,180,100,0.35);margin-top:2px">${t.city}</div>
        </div>`).join("")}
    </div>
  </div>
</section>` : ""}

${enabled.has("cta") ? `
<section style="padding:120px 0;text-align:center;border-top:1px solid rgba(212,180,100,0.08)">
  <div class="container">
    <div style="width:48px;height:1px;background:#d4b464;margin:0 auto 40px;opacity:0.4"></div>
    <h2 style="font-size:52px;font-weight:600;letter-spacing:-.01em;color:#e8e0d0;margin-bottom:20px">Begin Your Journey</h2>
    <p style="font-size:15px;font-weight:300;color:rgba(232,224,208,0.4);margin-bottom:48px">Discover what nature intended for you.</p>
    <button style="background:#d4b464;color:#0a0a08;border:none;padding:16px 48px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:500;cursor:pointer">${cfg.hero.ctaText}</button>
  </div>
</section>` : ""}

<footer id="contact" style="padding:48px 0;border-top:1px solid rgba(212,180,100,0.08)">
  <div class="container" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
    <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:22px;color:#d4b464">${cfg.brandName}</div>
    <div style="font-size:11px;color:rgba(212,180,100,0.35);display:flex;gap:24px">
      ${cfg.footer.email ? `<span>${cfg.footer.email}</span>` : ""}
      ${cfg.footer.phone ? `<span>${cfg.footer.phone}</span>` : ""}
    </div>
    <div style="font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:rgba(212,180,100,0.2)">© ${new Date().getFullYear()}</div>
  </div>
</footer>
</body></html>`;
}
