/* POST /api/order: creates a Razorpay order for the full library (Rs 499) and returns what Checkout needs. */
const { AMOUNT, CURRENCY, PRODUCT, guard, razorpayReady, rzp } = require("./_lib");

module.exports = async (req, res) => {
  if (!guard(req, res, "POST")) return;
  if (!razorpayReady()) return res.status(503).json({ ok: false });
  try {
    const r = await rzp("POST", "/orders", {
      amount: AMOUNT,
      currency: CURRENCY,
      receipt: "lib_" + Date.now().toString(36),
      notes: { product: PRODUCT }
    });
    if (r.status !== 200) return res.status(502).json({ ok: false });
    const o = await r.json();
    return res.status(200).json({ ok: true, orderId: o.id, keyId: process.env.RAZORPAY_KEY_ID, amount: AMOUNT, currency: CURRENCY });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};
