import { money, qtyLabel, whatsappNumber } from './calc.js';

const W = 600;
const PAD = 36;

function loadLogo() {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/logo.png';
  });
}

function wrap(ctx, text, maxWidth) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Dibuja el ticket y devuelve un Blob PNG. */
export async function renderTicket(sale, settings) {
  const logo = await loadLogo();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // Primera pasada: calcular alto
  const build = (draw) => {
    let y = PAD;
    const text = (t, { size = 24, bold = false, align = 'left', x, color = '#111' } = {}) => {
      ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      const px = x ?? (align === 'center' ? W / 2 : align === 'right' ? W - PAD : PAD);
      y += size;
      if (draw) ctx.fillText(t, px, y);
      y += 8;
    };
    const rule = () => {
      y += 6;
      if (draw) {
        ctx.strokeStyle = '#999';
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(PAD, y);
        ctx.lineTo(W - PAD, y);
        ctx.stroke();
      }
      y += 14;
    };

    text(settings.businessName || 'Mi negocio', { size: 36, bold: true, align: 'center' });
    if (settings.address) text(settings.address, { size: 22, align: 'center', color: '#444' });
    if (settings.phone) text(`Tel: ${settings.phone}`, { size: 22, align: 'center', color: '#444' });
    rule();
    text(new Date(sale.date).toLocaleString('es-AR'), { size: 22 });
    text(`Ticket #${sale.id.slice(0, 6).toUpperCase()}`, { size: 22 });
    if (sale.customer?.name) text(`Cliente: ${sale.customer.name}`, { size: 24, bold: true });
    if (sale.delivery) {
      ctx.font = '22px Arial, sans-serif';
      for (const l of wrap(ctx, `Entrega a domicilio: ${sale.customer?.address || '-'}`, W - PAD * 2)) {
        text(l, { size: 22 });
      }
    }
    rule();
    for (const it of sale.items) {
      ctx.font = 'bold 24px Arial, sans-serif';
      const lines = wrap(ctx, it.name, W - PAD * 2 - 140);
      lines.forEach((l, i) => {
        const before = y;
        text(l, { size: 24, bold: true });
        if (i === 0) {
          y = before;
          text(money(it.total), { size: 24, bold: true, align: 'right' });
        }
      });
      text(`${qtyLabel(it.qty, it.unit)} × ${money(it.price)}${it.unit === 'kg' ? '/kg' : ''}`, {
        size: 20,
        color: '#555',
      });
    }
    rule();
    text(`TOTAL  ${money(sale.total)}`, { size: 40, bold: true, align: 'right' });
    y += 10;
    text(settings.footer || '¡Gracias por tu compra!', { size: 24, align: 'center' });
    return y + PAD;
  };

  const height = build(false);
  canvas.width = W;
  canvas.height = height;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, height);

  // Marca de agua centrada
  if (logo) {
    const size = Math.min(W * 0.8, height * 0.8);
    ctx.globalAlpha = 0.1;
    ctx.drawImage(logo, (W - size) / 2, (height - size) / 2, size, size);
    ctx.globalAlpha = 1;
  }
  build(true);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export function ticketText(sale, settings) {
  const lines = [`*${settings.businessName}*`, new Date(sale.date).toLocaleString('es-AR')];
  for (const it of sale.items) lines.push(`• ${it.name}: ${qtyLabel(it.qty, it.unit)} = ${money(it.total)}`);
  lines.push(`*TOTAL: ${money(sale.total)}*`, settings.footer || '');
  return lines.join('\n');
}

/**
 * Comparte el ticket por WhatsApp. En celular adjunta la imagen;
 * si el navegador no lo permite, descarga la imagen y abre el chat.
 */
export async function shareTicket(blob, sale, settings) {
  const file = new File([blob], `ticket-${sale.id.slice(0, 6)}.png`, { type: 'image/png' });
  const text = ticketText(sale, settings);
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  downloadTicket(blob, sale);
  const num = whatsappNumber(sale.customer?.phone);
  const url = `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener');
}

export function downloadTicket(blob, sale) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `ticket-${sale.id.slice(0, 6)}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
