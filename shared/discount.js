/**
 * Evaluates a discount document against server-verified cart/order lines.
 * Each line must have `{ price, qty, productId? }`.
 */
export function evaluateDiscount(discount, lines, now = new Date()) {
  if (!discount || discount.active === false) {
    return { valid: false, status: 404, error: 'Invalid or expired code', discountAmount: 0 };
  }
  if (discount.expiry && new Date(discount.expiry) < now) {
    return { valid: false, status: 400, error: 'Code expired', discountAmount: 0 };
  }
  if (discount.usageLimit && (discount.usedCount || 0) >= discount.usageLimit) {
    return { valid: false, status: 400, error: 'Code usage limit reached', discountAmount: 0 };
  }

  const hasEligibleList = Array.isArray(discount.eligibleProducts) && discount.eligibleProducts.length > 0;
  const eligibleIds = hasEligibleList ? new Set(discount.eligibleProducts.map((id) => String(id))) : null;

  let eligibleSubtotal = 0;
  for (const line of lines) {
    const lineTotal = line.price * line.qty;
    if (!eligibleIds) {
      eligibleSubtotal += lineTotal;
    } else if (line.productId && eligibleIds.has(String(line.productId))) {
      eligibleSubtotal += lineTotal;
    }
  }

  if (eligibleIds && eligibleSubtotal <= 0) {
    return {
      valid: false,
      status: 400,
      error: 'This code is not valid for the items in your bag.',
      discountAmount: 0,
    };
  }

  if (discount.minSpend && eligibleSubtotal < discount.minSpend) {
    return {
      valid: false,
      status: 400,
      error: `Minimum spend is ₹${discount.minSpend / 100}`,
      discountAmount: 0,
    };
  }

  const rawAmount =
    discount.type === 'fixed'
      ? discount.value
      : Math.round(eligibleSubtotal * (discount.value / 100));
  const discountAmount = Math.min(eligibleSubtotal, Math.max(0, rawAmount));

  return { valid: true, status: 200, discountAmount, eligibleSubtotal };
}
