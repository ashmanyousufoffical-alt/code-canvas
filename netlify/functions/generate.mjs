// Groq API key sirf yahan (server par) use hoti hai, browser ko kabhi nahi jati.
const SYSTEM = `You are Code Canvas, a website generator.
Return ONLY a JSON object with string keys "html", "css", "js".
- html: a full index.html document that links <link rel="stylesheet" href="style.css"> and <script src="script.js" defer></script>.
- css: responsive, attractive, with tasteful animations.
- js: plain vanilla JavaScript, may be short.
No frameworks, no build step, no external scripts. Keep the whole answer compact.
If current files are given, apply the requested change and return all three files complete.`;

const reply = (status, data) => Response.json(data, { status });

export default async (req) => {
  if (req.method !== "POST") return reply(405, { error: "POST only" });
  const key = process.env.GROQ_API_KEY;
  if (!key) return reply(503, { error: "NO_KEY" });

  let body;
  try { body = await req.json(); } catch { return reply(400, { error: "Invalid JSON" }); }
  const prompt = String(body?.prompt || "").trim();
  if (!prompt || prompt.length > 1500) return reply(400, { error: "Idea 1 se 1500 characters ka likho." });

  let user = prompt;
  if (body.files) {
    const { html = "", css = "", js = "" } = body.files;
    user = `Change requested: ${prompt}\n\nCurrent files:\n${JSON.stringify({ html, css, js })}`;
  }
  // Free plan: 8000 tokens per minute (input + output)
  const budget = Number(process.env.GROQ_TOKEN_BUDGET || 7800);
  const maxOut = Math.min(6500, budget - Math.ceil((SYSTEM.length + user.length) / 3.5));
  if (maxOut < 2000) return reply(413, { error: "Code AI edit ke liye bohat bara hai. Editor mein khud change karo." });

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      messages: [{ role: "system", content: SYSTEM }, { role: "user", content: user }],
      response_format: { type: "json_object" },
      reasoning_effort: "low",
      temperature: 0.7,
      max_completion_tokens: maxOut,
    }),
  });

  if (!res.ok) {
    console.error("Groq error", res.status, await res.text());
    if (res.status === 429) return reply(429, { error: "Limit poori ho gayi. Thori der baad try karo." });
    if (res.status === 401) return reply(502, { error: "Groq API key ghalat hai." });
    return reply(502, { error: "AI se jawab nahi mila. Dobara try karo." });
  }
  try {
    const data = await res.json();
    const out = JSON.parse(data.choices[0].message.content);
    if (!out.html) throw new Error("no html");
    return reply(200, { html: String(out.html), css: String(out.css || ""), js: String(out.js || "") });
  } catch {
    return reply(502, { error: "AI ka jawab adhoora tha. Idea thora chhota karke dobara try karo." });
  }
};

export const config = {
  path: "/api/generate",
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
