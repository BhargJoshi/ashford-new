/* Ashford Capital: receives a question from the Home page form and files it in a document
   (questions.md) in a separate private repository, so the live site is never rebuilt by a reply.

   Vercel environment variables (Project Settings > Environment Variables):
     GITHUB_TOKEN    required. Fine-grained token with "Contents: Read and write" on the replies repo ONLY.
     REPLIES_REPO    optional. "owner/name". Default: BhargJoshi/REPLIES_REPO (private)
     REPLIES_BRANCH  optional. Leave unset to use the repo's default branch.
     REPLIES_PATH    optional. Default: questions.md
   Nothing here is sent to the browser. If GITHUB_TOKEN is missing, the form shows its "could not send" notice. */

const REPO = process.env.REPLIES_REPO || "BhargJoshi/REPLIES_REPO";
const BRANCH = process.env.REPLIES_BRANCH || "";
const PATH = process.env.REPLIES_PATH || "questions.md";
const API = "https://api.github.com/repos/" + REPO + "/contents/" + PATH.split("/").map(encodeURIComponent).join("/");

const oneLine = (s, max) => String(s || "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const multiLine = (s, max) => String(s || "").replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function entry(name, email, question) {
  const when = new Date().toLocaleString("en-GB", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
  const quoted = question.split("\n").map(l => "> " + l).join("\n");
  // name and email are single-line and escaped so they cannot break the markdown layout
  const esc = t => t.replace(/[\\`*_{}\[\]<>#|]/g, c => "\\" + c);
  return "\n---\n\n### " + when + " IST · " + esc(name) + "\n\n- Email: " + esc(email) + "\n- Status: new\n\n" + quoted + "\n";
}

async function gh(method, body, url) {
  const r = await fetch(url || API, {
    method,
    headers: {
      Authorization: "Bearer " + process.env.GITHUB_TOKEN,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "ashford-ask-form",
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  return r;
}

async function append(text) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const g = await gh("GET", null, BRANCH ? API + "?ref=" + encodeURIComponent(BRANCH) : API);
    let sha, current = "";
    if (g.status === 200) {
      const j = await g.json();
      sha = j.sha;
      current = Buffer.from(j.content || "", "base64").toString("utf8");
    } else if (g.status !== 404) {
      throw new Error("read " + g.status);
    }
    const next = (current || "# Questions from the Ashford Home form\n") + text;
    const p = await gh("PUT", {
      message: "New question from the Home form",
      content: Buffer.from(next, "utf8").toString("base64"),
      ...(BRANCH ? { branch: BRANCH } : {}),
      ...(sha ? { sha } : {})
    });
    if (p.status === 200 || p.status === 201) return;
    if (p.status !== 409 && p.status !== 422) throw new Error("write " + p.status);
    await new Promise(r => setTimeout(r, 250 * (attempt + 1))); // two questions at once: read again, retry
  }
  throw new Error("busy");
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ ok: false }); }

  // same-site only
  const origin = req.headers.origin;
  if (origin) {
    let host = "";
    try { host = new URL(origin).host; } catch (e) {}
    if (host !== req.headers.host) return res.status(403).json({ ok: false });
  }

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== "object") return res.status(400).json({ ok: false });

  if (b.website) return res.status(200).json({ ok: true }); // hidden field filled in: a bot. Pretend success, store nothing.

  const name = oneLine(b.name, 100), email = oneLine(b.email, 200), question = multiLine(b.question, 2000);
  if (!name || !question || !EMAIL.test(email)) return res.status(400).json({ ok: false });
  if (!process.env.GITHUB_TOKEN) return res.status(503).json({ ok: false });

  try {
    await append(entry(name, email, question));
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};

module.exports.entry = entry; // exported for the local test only
