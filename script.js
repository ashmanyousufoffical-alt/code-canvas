const $ = (s) => document.querySelector(s);
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};

/* ---------- Language ---------- */
const en = { generating: "Building your website…", done: "Ready!", empty: "Write your idea first.", demo: "Demo mode: AI is not connected, this is a sample template.", editDemo: "AI editing needs the Groq key. You can edit the code by hand.", fail: "Something went wrong. Try again.",
  ideaPh: "Example: a website for my bakery with a menu and contact form", changePh: "Ask for a change, e.g. make the buttons green" };
document.querySelectorAll("[data-i]").forEach((el) => (en[el.dataset.i] = el.textContent));
const ur = {
  navBuild: "Banao", navHow: "Kaise kaam karta hai", badge: "✨ AI website builder", h1a: "Apne idea ko banao ek", h1b: "zinda website",
  lead: "Batao aapko kya chahiye. Preview dekho, edit karo aur ZIP download karo.", start: "Banana shuru karo →",
  buildTitle: "Apna idea batao", generate: "Website banao", preview: "Preview", download: "⬇ ZIP download karo", refine: "AI se badlo",
  s1t: "Idea batao", s1: "Likho ke website kis baare mein hai.", s2t: "Preview dekho", s2: "AI website banata hai aur aap live dekhte ho.",
  s3t: "Edit karo", s3: "Code khud badlo ya AI se kaho.", s4t: "Download karo", s4: "ZIP lo aur GitHub par upload karo.",
  q1: "Mujhe kaunsi files milengi?", a1: "index.html, style.css, script.js aur ek README.",
  q2: "Kya main isay GitHub par daal sakta hoon?", a2: "Haan. Unzip karo, files repository mein upload karo aur GitHub Pages on kar do.",
  q3: "Kya coding aani zaroori hai?", a3: "Nahi. Changes lafzon mein batao. Haath se edit karna ho to coding madad karti hai.",
  q4: "Kya mera idea private hai?", a4: "Website banane ke liye aapka text Groq AI service ko jata hai, is liye passwords ya zaati maloomat mat likho.",
  q5: "Limit wala message kyun aaya?", a5: "AI ki istemal ki limit hoti hai. Thori der baad dobara try karo.",
  made: "Muhammad Ashman Khan ne banaya",
  generating: "Aapki website ban rahi hai…", done: "Tayyar hai!", empty: "Pehle apna idea likho.", demo: "Demo mode: AI connect nahi hai, ye sample template hai.", editDemo: "AI editing ke liye Groq key chahiye. Code haath se edit kar sakte ho.", fail: "Kuch masla hua. Dobara try karo.",
  ideaPh: "Misaal: meri bakery ki website jisme menu aur contact form ho", changePh: "Change batao, maslan buttons green kar do",
};
let lang = store.get("lang") === "ur" ? "ur" : "en";
const t = (k) => (lang === "ur" ? ur : en)[k] || k;
function applyLang() {
  document.querySelectorAll("[data-i]").forEach((el) => (el.textContent = t(el.dataset.i)));
  document.querySelectorAll("[data-ph]").forEach((el) => (el.placeholder = t(el.dataset.ph)));
  $("#lang").textContent = lang === "en" ? "Roman Urdu" : "English";
  document.documentElement.lang = lang === "en" ? "en" : "ur-Latn";
}
$("#lang").onclick = () => { lang = lang === "en" ? "ur" : "en"; store.set("lang", lang); applyLang(); $("#status").textContent = ""; };

/* ---------- Theme ---------- */
function setTheme(mode) {
  document.documentElement.dataset.theme = mode;
  $("#theme").textContent = mode === "dark" ? "☀️" : "🌙";
  store.set("theme", mode);
}
$("#theme").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
setTheme(store.get("theme") === "light" ? "light" : "dark");
applyLang();
$("#year").textContent = new Date().getFullYear();

/* ---------- Builder ---------- */
let files = null, tab = "preview";

// Preview ke andar links aur forms page ko bahar na le jayen
const guard = `<script>
addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  e.preventDefault();
  const h = a.getAttribute("href");
  if (h === "#") scrollTo({ top: 0, behavior: "smooth" });
  else if (h[0] === "#") document.getElementById(h.slice(1))?.scrollIntoView({ behavior: "smooth" });
});
addEventListener("submit", (e) => e.preventDefault());
<\/script>`;

function preview() {
  // function replacers: code mein "$" ho to bhi kharab na ho
  const css = `<style>${files.css}</style>`;
  const js = `<script>addEventListener("DOMContentLoaded",()=>{${files.js.replace(/<\/script/gi, "<\\/script")}\n})<\/script>`;
  let doc = files.html
    .replace(/<link[^>]*href=["'](\.\/)?style\.css["'][^>]*>/i, "")
    .replace(/<script[^>]*src=["'](\.\/)?script\.js["'][^>]*>\s*<\/script>/i, "");
  doc = /<\/head>/i.test(doc) ? doc.replace(/<\/head>/i, () => css + "</head>") : css + doc;
  doc = /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, () => js + "</body>") : doc + js;
  doc = /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, () => guard + "</body>") : doc + guard;
  $("#frame").srcdoc = doc;
}

function showTab(name) {
  tab = name;
  document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === name));
  $("#frame").hidden = name !== "preview";
  $("#editor").hidden = name === "preview";
  if (name === "preview") preview();
  else $("#editor").value = files[name];
}
document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
$("#editor").oninput = () => { files[tab] = $("#editor").value; store.set("files", JSON.stringify(files)); };

function show(next, msg) {
  files = next;
  store.set("files", JSON.stringify(files));
  $("#workspace").hidden = false;
  showTab("preview");
  $("#status").textContent = msg;
}

// Jab server ya key na ho (local test), sample template dikhao
function sample(idea) {
  const safe = idea.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  return {
    html: `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>My Website</title>\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n<main>\n  <h1>${safe}</h1>\n  <p>This is a sample page. Edit it and make it yours.</p>\n  <button id="hello">Say hello</button>\n</main>\n<script src="script.js" defer></script>\n</body>\n</html>\n`,
    css: `body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:linear-gradient(135deg,#1b1145,#063b52);color:#fff;text-align:center;padding:24px}\nbutton{border:0;border-radius:99px;padding:12px 28px;font-weight:700;cursor:pointer}\n`,
    js: `document.querySelector("#hello").onclick = (e) => { e.target.textContent = "Hello! 👋"; };\n`,
  };
}

async function ask(prompt, current) {
  const buttons = [$("#generate"), $("#refine")];
  buttons.forEach((b) => (b.disabled = true));
  $("#status").textContent = t("generating");
  try {
    let res;
    try {
      res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, files: current }) });
    } catch { res = null; }
    const data = res && (await res.json().catch(() => null));
    if (res?.ok && data?.html) return show(data, t("done"));
    const offline = !res || [404, 405, 501].includes(res.status) || data?.error === "NO_KEY";
    if (offline) return current ? void ($("#status").textContent = t("editDemo")) : show(sample(prompt), t("demo"));
    $("#status").textContent = data?.error || t("fail");
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
}

$("#generate").onclick = () => {
  const idea = $("#idea").value.trim();
  if (!idea) return void ($("#status").textContent = t("empty"));
  ask(idea);
};
$("#refine").onclick = () => {
  const change = $("#change").value.trim();
  if (change) ask(change, files);
};

$("#download").onclick = () => {
  const readme = "# My Website\n\nMade with Code Canvas.\n\n## Put it on GitHub Pages\n1. Create a new public repository on GitHub.\n2. Upload index.html, style.css, script.js and this README.\n3. Settings > Pages > Deploy from a branch > main > / (root) > Save.\n";
  const url = URL.createObjectURL(makeZip({ "index.html": files.html, "style.css": files.css, "script.js": files.js, "README.md": readme }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "my-website.zip" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

try {
  const saved = JSON.parse(store.get("files"));
  if (saved?.html) show(saved, "");
} catch {}

/* ---------- Animations ---------- */
const words = ["portfolio", "bakery website", "school page", "online shop", "startup landing page"];
let w = 0, n = 0, dir = 1;
(function type() {
  n += dir;
  $("#typed").textContent = "> build my " + words[w].slice(0, n);
  let wait = dir > 0 ? 90 : 45;
  if (n === words[w].length) { dir = -1; wait = 1400; }
  else if (n === 0) { dir = 1; w = (w + 1) % words.length; }
  setTimeout(type, wait);
})();

const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("show")), { threshold: 0.05 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

const canvas = $("#particles"), ctx = canvas.getContext("2d");
let dots = [], mouse = { x: -999, y: -999 };
function resize() {
  canvas.width = innerWidth; canvas.height = innerHeight;
  dots = Array.from({ length: Math.min(90, innerWidth / 14) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: Math.random() * 0.5 - 0.25, vy: Math.random() * 0.5 - 0.25 }));
}
addEventListener("resize", resize);
addEventListener("pointermove", (e) => (mouse = { x: e.clientX, y: e.clientY }));
resize();
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
(function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = ctx.strokeStyle = document.documentElement.dataset.theme === "dark" ? "#00f0ff" : "#6d28d9";
  dots.forEach((p, i) => {
    p.x = (p.x + p.vx + canvas.width) % canvas.width;
    p.y = (p.y + p.vy + canvas.height) % canvas.height;
    ctx.globalAlpha = 0.6;
    ctx.fillRect(p.x, p.y, 2, 2);
    for (const q of [...dots.slice(i + 1), mouse]) {
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 110) { ctx.globalAlpha = (1 - d / 110) * 0.35; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    }
  });
  if (!still) requestAnimationFrame(draw);
})();
