function calculateGST(price, gstRate) {
  const gstAmount = parseFloat(((price * gstRate) / 100).toFixed(2));
  return {
    price,
    gst_rate: gstRate,
    gst_amount: gstAmount,
    price_with_gst: parseFloat((price + gstAmount).toFixed(2))
  };
}

module.exports = { calculateGST };
