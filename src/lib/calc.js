export const round3 = (n) => Math.round(n * 1000) / 1000;

export const money = (n) =>
  '$' + Math.round(Number(n) || 0).toLocaleString('es-AR');

export const qtyLabel = (qty, unit) =>
  unit === 'kg' ? `${round3(qty).toLocaleString('es-AR')} kg` : `${round3(qty)} u.`;

/** Cuántos kilos salen con X pesos al precio por kilo. */
export function qtyFromAmount(amount, price) {
  return price > 0 ? round3(amount / price) : 0;
}

/** Cuántos pesos cuestan X kilos (o unidades). */
export function amountFromQty(qty, price) {
  return Math.round(qty * price);
}

/** Costo por unidad/kg a partir de un total pagado. */
export function unitCostFromTotal(total, qty) {
  return qty > 0 ? total / qty : 0;
}

/** Costo promedio ponderado tras una compra. */
export function newAverageCost(stockBefore, costBefore, qty, unitCost) {
  const base = Math.max(stockBefore, 0);
  const total = base + qty;
  return total > 0 ? (base * costBefore + qty * unitCost) / total : unitCost;
}

export const totalStock = (product) =>
  round3(product.variants.reduce((s, v) => s + v.stock, 0));

export const isLow = (variant, product) => {
  const min = variant.minStock ?? product.minStock ?? 0;
  return variant.stock <= min;
};

export function lowStockList(products) {
  const out = [];
  for (const p of products) {
    for (const v of p.variants) {
      if (isLow(v, p)) out.push({ product: p, variant: v });
    }
  }
  return out;
}

export const variantLabel = (product, variant) =>
  variant && variant.name ? `${product.name} · ${variant.name}` : product.name;

/** Fecha mínima (ISO) de un período; null = sin límite. */
export function periodStart(period, now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (period === 'hoy') return d;
  if (period === 'semana') {
    const day = (d.getDay() + 6) % 7; // lunes = 0
    d.setDate(d.getDate() - day);
    return d;
  }
  if (period === 'mes') {
    d.setDate(1);
    return d;
  }
  return null;
}

export const inPeriod = (iso, period, now) => {
  const start = periodStart(period, now);
  return !start || new Date(iso) >= start;
};

/** Resumen financiero de un conjunto de ventas y gastos. */
export function summarize(sales, expenses) {
  let revenue = 0;
  let cogs = 0;
  for (const s of sales) {
    revenue += s.total;
    for (const it of s.items) cogs += it.cost * it.qty;
  }
  const spent = expenses.reduce((a, e) => a + e.amount, 0);
  const gross = revenue - cogs;
  return {
    revenue: Math.round(revenue),
    cogs: Math.round(cogs),
    gross: Math.round(gross),
    expenses: Math.round(spent),
    net: Math.round(gross - spent),
  };
}

/** Número para wa.me (Argentina por defecto). */
export function whatsappNumber(raw, prefix = '549') {
  let d = String(raw || '').replace(/\D/g, '').replace(/^0+/, '');
  if (!d) return '';
  if (d.startsWith('54')) return d;
  return prefix + d;
}
