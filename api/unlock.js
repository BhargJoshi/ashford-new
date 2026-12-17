/* POST /api/unlock: turns a paid Razorpay payment into an access token.
   Two ways in:
   1) right after paying:   { order_id, payment_id, signature }  (signature is checked with the key secret)
   2) "already paid?":      { payment_id }                       (the payment is looked up at Razorpay and must be captured)
   In both cases the order must be our library order (Rs 499, product note), so no other payment can unlock it. */
const crypto = require("crypto");
const { AMOUNT, CURRENCY, sign, guard, jsonBody, razorpayReady, rzp, isLibraryOrder } = require("./_lib");

const PAY = /^pay_[A-Za-z0-9]{8,32}$/;
const ORD = /^order_[A-Za-z0-9]{8,32}$/;

function sameHex(a, b) {
  const x = Buffer.from(String(a), "utf8"), y = Buffer.from(String(b), "utf8");
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

module.exports = async (req, res) => {
  if (!guard(req, res, "POST")) return;
  const b = jsonBody(req);
  if (!b) return res.status(400).json({ ok: false });
  if (!razorpayReady()) return res.status(503).json({ ok: false });

  const paymentId = String(b.payment_id || b.razorpay_payment_id || "").trim();
  if (!PAY.test(paymentId)) return res.status(400).json({ ok: false });

  try {
    let orderId = "";
    const orderIn = String(b.order_id || b.razorpay_order_id || "").trim();
    const signature = String(b.signature || b.razorpay_signature || "").trim();

    if (orderIn || signature) {
      // 1) fresh payment from Checkout
      if (!ORD.test(orderIn) || !signature) return res.status(400).json({ ok: false });
      const expect = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(orderIn + "|" + paymentId).digest("hex");
      if (!sameHex(expect, signature)) return res.status(403).json({ ok: false });
      orderId = orderIn;
    } else {
      // 2) restore from a payment id: look it up
      const r = await rzp("GET", "/payments/" + encodeURIComponent(paymentId));
      if (r.status === 400 || r.status === 404) return res.status(404).json({ ok: false });
      if (r.status !== 200) return res.status(502).json({ ok: false });
      const p = await r.json();
      if (p.status !== "captured" || p.amount !== AMOUNT || p.currency !== CURRENCY || !p.order_id) return res.status(404).json({ ok: false });
      orderId = p.order_id;
    }

    if (!(await isLibraryOrder(orderId))) return res.status(404).json({ ok: false });
    return res.status(200).json({ ok: true, token: sign({ p: paymentId, t: Math.floor(Date.now() / 1000) }) });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};
