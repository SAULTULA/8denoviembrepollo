import { useState } from 'react';
import ui from '../ui.module.css';
import { useStore } from '../lib/store.jsx';
import { amountFromQty, money, qtyLabel, variantLabel } from '../lib/calc.js';
import QtyField from '../components/QtyField.jsx';
import TicketModal from '../components/TicketModal.jsx';

export default function Sales() {
  const { state, dispatch } = useStore();
  const { products } = state;
  const [productId, setProductId] = useState(products[0]?.id || '');
  const product = products.find((p) => p.id === productId);
  const [variantId, setVariantId] = useState('');
  const variant = product?.variants.find((v) => v.id === variantId) || product?.variants[0];
  const [text, setText] = useState('');
  const [qty, setQty] = useState(0);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });
  const [delivery, setDelivery] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');

  const total = cart.reduce((s, i) => s + i.total, 0);

  const pick = (id) => {
    setProductId(id);
    setVariantId('');
    setText('');
    setQty(0);
  };

  const add = () => {
    setError('');
    if (!(qty > 0)) return setError('Poné una cantidad mayor a cero.');
    if (product.unit === 'u' && !Number.isInteger(qty)) return setError('Esta cantidad debe ser un número entero.');
    if (qty > variant.stock && !window.confirm(`Solo hay ${qtyLabel(variant.stock, product.unit)} en stock. ¿Vender igual?`)) return;
    setCart([
      ...cart,
      {
        productId: product.id,
        variantId: variant.id,
        name: variantLabel(product, variant),
        unit: product.unit,
        qty,
        price: product.price,
        cost: product.cost,
        total: amountFromQty(qty, product.price),
      },
    ]);
    setText('');
    setQty(0);
  };

  const confirm = () => {
    if (delivery && !customer.address.trim()) return setError('Falta la dirección de entrega.');
    const sale = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      customer,
      delivery,
      items: cart,
      total,
    };
    dispatch({ type: 'sale/add', sale });
    setCart([]);
    setCustomer({ name: '', phone: '', address: '' });
    setDelivery(false);
    setError('');
    setTicket(sale);
  };

  const today = new Date().toDateString();
  const todays = state.sales.filter((s) => new Date(s.date).toDateString() === today);

  return (
    <>
      <section className={ui.card}>
        <h2 className={ui.card__title}>Nueva venta</h2>
        <div className={ui.form}>
          <div className={ui.field}>
            <label className={ui.field__label}>Producto</label>
            <select className={ui.field__input} value={productId} onChange={(e) => pick(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — {money(p.price)}{p.unit === 'kg' ? '/kg' : ''}</option>
              ))}
            </select>
          </div>
          {product && product.variants.length > 1 && (
            <div className={ui.field}>
              <label className={ui.field__label}>Sabor</label>
              <select className={ui.field__input} value={variant?.id} onChange={(e) => setVariantId(e.target.value)}>
                {product.variants.map((v) => (
                  <option key={v.id} value={v.id}>{v.name} (stock {qtyLabel(v.stock, product.unit)})</option>
                ))}
              </select>
            </div>
          )}
          {product && (
            <QtyField
              key={product.id}
              unit={product.unit}
              price={product.price}
              value={text}
              onChange={(t, q) => { setText(t); setQty(q); }}
            />
          )}
        </div>
        {error && <p role="alert" className={ui.error}>{error}</p>}
        <p><button className={`${ui.btn} ${ui['btn--accent']}`} onClick={add}>Agregar al pedido</button></p>
      </section>

      {cart.length > 0 && (
        <section className={ui.card}>
          <h2 className={ui.card__title}>Pedido</h2>
          {cart.map((it, i) => (
            <div className={ui.row} key={i}>
              <span className={ui.row__main}>{it.name}<span className={ui.row__sub}>{qtyLabel(it.qty, it.unit)}</span></span>
              <span className={ui.row__value}>{money(it.total)}</span>
              <button className={`${ui.btn} ${ui['btn--danger']} ${ui['btn--small']}`} onClick={() => setCart(cart.filter((_, j) => j !== i))}>Quitar</button>
            </div>
          ))}
          <div className={` ${ui.spaced}`}>
            <div className={ui.field}>
              <label className={ui.field__label}>Cliente (opcional)</label>
              <input className={ui.field__input} value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
            </div>
            <div className={ui.field}>
              <label className={ui.field__label}>WhatsApp del cliente</label>
              <input className={ui.field__input} inputMode="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
            </div>
            <div className={`${ui.field} ${ui['field--wide']}`}>
              <label><input type="checkbox" checked={delivery} onChange={(e) => setDelivery(e.target.checked)} /> Entrega a domicilio</label>
            </div>
            {delivery && (
              <div className={`${ui.field} ${ui['field--wide']}`}>
                <label className={ui.field__label}>Dirección</label>
                <input className={ui.field__input} value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
              </div>
            )}
          </div>
          <h3>Total: {money(total)}</h3>
          <button className={`${ui.btn} ${ui['btn--success']} ${ui['btn--block']}`} onClick={confirm}>Confirmar venta y generar ticket</button>
        </section>
      )}

      <section className={ui.card}>
        <h2 className={ui.card__title}>Ventas de hoy ({money(todays.reduce((s, x) => s + x.total, 0))})</h2>
        {todays.length === 0 && <p className={ui.muted}>Todavía no hay ventas hoy.</p>}
        {todays.map((s) => (
          <div className={ui.row} key={s.id}>
            <span className={ui.row__main}>
              {new Date(s.date).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} · {s.customer?.name || 'Mostrador'}
              <span className={ui.row__sub}>{s.items.map((i) => i.name).join(', ')}</span>
            </span>
            <span className={ui.row__value}>{money(s.total)}</span>
            <button className={`${ui.btn} ${ui['btn--ghost']} ${ui['btn--small']}`} onClick={() => setTicket(s)}>Ticket</button>
            <button className={`${ui.btn} ${ui['btn--danger']} ${ui['btn--small']}`} onClick={() => window.confirm('¿Anular esta venta? El stock se devuelve.') && dispatch({ type: 'sale/delete', id: s.id })}>Anular</button>
          </div>
        ))}
      </section>

      {ticket && <TicketModal sale={ticket} onClose={() => setTicket(null)} />}
    </>
  );
}

