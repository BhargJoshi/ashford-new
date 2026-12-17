/* Shared helpers for the Intelligence library endpoints (order, unlock, library).
   Files that start with "_" in /api are not public endpoints on Vercel.

   Vercel environment variables used by the library (Project Settings > Environment Variables):
     RAZORPAY_KEY_ID      Razorpay key id (public id, starts with rzp_)
     RAZORPAY_KEY_SECRET  Razorpay key secret. Server only.
     UNLOCK_SECRET        a long random string, used to sign the access token. Server only. Changing it signs everyone out.
     GITHUB_TOKEN         already set for the Ask form; it also reads the locked content file below.
     REPLIES_REPO         optional, default BhargJoshi/REPLIES_REPO (private)
     REPLIES_BRANCH       optional, default branch if unset
     LIBRARY_PATH         optional, default library-locked.json
   If any of these is missing the endpoints answer 503 and the page shows "payments open soon". Nothing breaks. */

const crypto = require("crypto");

const AMOUNT = 49900;            // paise: Rs 499. The server decides the price, never the browser.
const CURRENCY = "INR";
const PRODUCT = "ashford-library";

const b64u = v => Buffer.from(v).toString("base64url");
const mac = p => crypto.createHmac("sha256", process.env.UNLOCK_SECRET).update(p).digest();

function sign(payload) {
  const p = b64u(JSON.stringify({ v: 1, ...payload }));
  return p + "." + mac(p).toString("base64url");
}

function verify(token) {
  if (!process.env.UNLOCK_SECRET || typeof token !== "string") return null;
  const [p, s] = token.split(".");
  if (!p || !s) return null;
  const want = mac(p), got = Buffer.from(s, "base64url");
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  try { const o = JSON.parse(Buffer.from(p, "base64url").toString("utf8")); return o && o.v === 1 ? o : null; } catch (e) { return null; }
}

// method check + same-site check + no caching. Returns false (and has answered) if the request is not acceptable.
function guard(req, res, method) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== method) { res.setHeader("Allow", method); res.status(405).json({ ok: false }); return false; }
  const origin = req.headers.origin;
  if (origin) {
    let host = "";
    try { host = new URL(origin).host; } catch (e) {}
    if (host !== req.headers.host) { res.status(403).json({ ok: false }); return false; }
  }
  return true;
}

function jsonBody(req) {
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  return b && typeof b === "object" ? b : null;
}

const razorpayReady = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && process.env.UNLOCK_SECRET);

function rzp(method, path, body) {
  const auth = Buffer.from(process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET).toString("base64");
  return fetch("https://api.razorpay.com/v1" + path, {
    method,
    headers: { Authorization: "Basic " + auth, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
}

// True only if this order is the library order we created: right amount, right currency, right product.
async function isLibraryOrder(orderId) {
  const r = await rzp("GET", "/orders/" + encodeURIComponent(orderId));
  if (r.status !== 200) return false;
  const o = await r.json();
  return o.amount === AMOUNT && o.currency === CURRENCY && !!o.notes && o.notes.product === PRODUCT;
}

module.exports = { AMOUNT, CURRENCY, PRODUCT, sign, verify, guard, jsonBody, razorpayReady, rzp, isLibraryOrder };
