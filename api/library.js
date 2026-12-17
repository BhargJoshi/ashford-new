/* GET /api/library (Authorization: Bearer <token>): returns the locked links and notes, only for a valid token.
   The locked content lives in a private repository file (default: BhargJoshi/REPLIES_REPO, library-locked.json),
   never in this public repository. Shape: { "<item id>": { "url": "..." } or { "body": [...] } } */
const { verify, guard } = require("./_lib");

const REPO = process.env.REPLIES_REPO || "BhargJoshi/REPLIES_REPO";
const BRANCH = process.env.REPLIES_BRANCH || "";
const PATH = process.env.LIBRARY_PATH || "library-locked.json";

module.exports = async (req, res) => {
  if (!guard(req, res, "GET")) return;
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (!m || !verify(m[1])) return res.status(401).json({ ok: false });
  if (!process.env.GITHUB_TOKEN) return res.status(503).json({ ok: false });
  try {
    const url = "https://api.github.com/repos/" + REPO + "/contents/" + PATH.split("/").map(encodeURIComponent).join("/") + (BRANCH ? "?ref=" + encodeURIComponent(BRANCH) : "");
    const r = await fetch(url, {
      headers: {
        Authorization: "Bearer " + process.env.GITHUB_TOKEN,
        Accept: "application/vnd.github.raw+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "ashford-library"
      }
    });
    if (r.status === 404) return res.status(200).json({ ok: true, items: {} });
    if (r.status !== 200) return res.status(502).json({ ok: false });
    let items;
    try { items = JSON.parse(await r.text()); } catch (e) { return res.status(502).json({ ok: false }); }
    return res.status(200).json({ ok: true, items });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};
