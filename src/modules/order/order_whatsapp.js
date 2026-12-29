// Local numbers are assumed to be Egyptian. International numbers retain their country code.
export const normalizeWhatsAppNumber = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = "20" + digits.slice(1);
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
};

export const buildOrderWhatsApp = (order, restaurant) => {
  const number = normalizeWhatsAppNumber(restaurant?.whatsapp);
  const currency = restaurant?.currency || "EGP";
  const lines = [
    `طلب جديد #${order._id}`,
    `المطعم: ${restaurant?.name?.ar || restaurant?.name?.en || ""}`,
    `العميل: ${order.customer.name}`,
    `الهاتف: ${order.customer.phone}`,
    `نوع الطلب: ${({ delivery: "توصيل", pickup: "استلام", dine_in: "داخل المطعم" })[order.orderType] || order.orderType}`,
  ];
  if (order.isGroupOrder) lines.push("الطلب لأكثر من شخص: نعم");
  if (order.tableNumber) lines.push(`رقم الترابيزة: ${order.tableNumber}`);
  if (order.customer.area) lines.push(`المنطقة: ${order.customer.area}`);
  if (order.customer.address) lines.push(`العنوان: ${order.customer.address}`);
  lines.push("", "الأصناف");
  for (const item of order.items) {
    const name = item.name?.ar || item.name?.en || "";
    const variant = item.variant?.name?.ar || item.variant?.name?.en;
    const unitPrice = item.finalPrice ?? item.price;
    lines.push(`• ${name}${variant ? ` (${variant})` : ""} × ${item.quantity} — ${unitPrice.toFixed(2)} ${currency} للقطعة`);
    if (item.notes) lines.push(`  ملاحظة الصنف: ${item.notes}`);
  }
  lines.push("", `قبل الخصم: ${order.subtotal.toFixed(2)} ${currency}`);
  lines.push(`الخصم: ${(order.discountTotal || 0).toFixed(2)} ${currency}`);
  lines.push(`التوصيل: ${(order.deliveryFee || 0).toFixed(2)} ${currency}`);
  lines.push(`الإجمالي: ${order.total.toFixed(2)} ${currency}`);
  if (order.notes) lines.push(`ملاحظات: ${order.notes}`);
  const message = lines.join("\n");
  return {
    number,
    message,
    url: number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null,
  };
};

export const buildOrderResponse = (order, restaurant, restaurantId) => {
  const whatsapp = buildOrderWhatsApp(order, restaurant);
  return {
    order,
    restaurant: {
      _id: restaurantId,
      name: restaurant.name,
      whatsapp: whatsapp.number,
    },
    whatsapp,
  };
};
