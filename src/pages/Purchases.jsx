import { useState } from 'react';
import ui from '../ui.module.css';
import { useStore } from '../lib/store.jsx';
import { money, qtyLabel, unitCostFromTotal, variantLabel } from '../lib/calc.js';

const num = (s) => parseFloat(String(s).replace(',', '.')) || 0;

export default function Purchases() {
  const { state, dispatch } = useStore();
  const { products } = state;
  const [productId, setProductId] = useState(products[0]?.id || '');
  const product = products.find((p) => p.id === productId);
  const [variantId, setVariantId] = useState('');
  const variant = product?.variants.find((v) => v.id === variantId) || product?.variants[0];
  const [qty, setQty] = useState('');
  const [costMode, setCostMode] = useState('total');
  const [cost, setCost] = useState('');
  const [error, setError] = useState('');

  const q = num(qty);
  const c = num(cost);
  const unitCost = costMode === 'total' ? unitCostFromTotal(c, q) : c;
  const total = costMode === 'total' ? c : Math.round(c * q);

  const save = () => {
    if (!(q > 0)) return setError('Poné la cantidad comprada.');
    if (!(c > 0)) return setError('Poné el costo.');
    dispatch({
      type: 'purchase/add',
      purchase: {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        productId: product.id,
        variantId: variant.id,
        name: variantLabel(product, variant),
        unit: product.unit,
        qty: q,
        unitCost,
        total,
      },
    });
    setQty('');
    setCost('');
    setError('');
  };

  return (
    <>
      <section className={ui.card}>
        <h2 className={ui.card__title}>Cargar compra</h2>
        <div className={ui.form}>
          <div className={ui.field}>
            <label className={ui.field__label}>Producto</label>
            <select className={ui.field__input} value={productId} onChange={(e) => { setProductId(e.target.value); setVariantId(''); }}>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          {product && product.variants.length > 1 && (
            <div className={ui.field}>
              <label className={ui.field__label}>Sabor</label>
              <select className={ui.field__input} value={variant?.id} onChange={(e) => setVariantId(e.target.value)}>
                {product.variants.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
          )}
          <div className={ui.field}>
            <label className={ui.field__label}>{product?.unit === 'kg' ? 'Kilos comprados' : 'Cantidad'}</label>
            <input className={ui.field__input} inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} />
          </div>
          <div className={ui.field}>
            <label className={ui.field__label}>
              <select value={costMode} onChange={(e) => setCostMode(e.target.value)}>
                <option value="total">Total pagado ($)</option>
                <option value="unit">Precio por {product?.unit === 'kg' ? 'kg' : 'unidad'} ($)</option>
              </select>
            </label>
            <input className={ui.field__input} inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} />
          </div>
        </div>
        {q > 0 && c > 0 && <p className={ui.muted}>Total {money(total)} · {money(unitCost)} por {product.unit === 'kg' ? 'kg' : 'unidad'}</p>}
        {error && <p role="alert" className={ui.error}>{error}</p>}
        <button className={`${ui.btn} ${ui['btn--success']}`} onClick={save}>Guardar compra</button>
      </section>

      <section className={ui.card}>
        <h2 className={ui.card__title}>Últimas compras</h2>
        {state.purchases.length === 0 && <p className={ui.muted}>Sin compras cargadas.</p>}
        {state.purchases.slice(0, 30).map((p) => (
          <div className={ui.row} key={p.id}>
            <span className={ui.row__main}>{p.name}<span className={ui.row__sub}>{new Date(p.date).toLocaleDateString('es-AR')} · {qtyLabel(p.qty, p.unit)}</span></span>
            <span className={ui.row__value}>{money(p.total)}</span>
            <button className={`${ui.btn} ${ui['btn--danger']} ${ui['btn--small']}`} onClick={() => window.confirm('¿Borrar compra? Se resta del stock.') && dispatch({ type: 'purchase/delete', id: p.id })}>Borrar</button>
          </div>
        ))}
      </section>
    </>
  );
}
