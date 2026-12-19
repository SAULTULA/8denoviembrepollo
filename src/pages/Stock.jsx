import { useState } from 'react';
import ui from '../ui.module.css';
import { useStore } from '../lib/store.jsx';
import { isLow, money, qtyLabel } from '../lib/calc.js';

const empty = () => ({ id: '', name: '', unit: 'u', price: '', cost: 0, minStock: 5, variants: [{ id: crypto.randomUUID(), name: '', stock: 0 }] });

export default function Stock() {
  const { state, dispatch } = useStore();
  const [edit, setEdit] = useState(null);

  return (
    <>
      <p><button className={`${ui.btn} ${ui['btn--accent']}`} onClick={() => setEdit(empty())}>+ Nuevo producto</button></p>

      {edit && <ProductForm initial={edit} onDone={() => setEdit(null)} />}

      {state.products.map((p) => (
        <section className={ui.card} key={p.id}>
          <h2 className={ui.card__title}>
            {p.name} <span className={ui.muted}>{money(p.price)}{p.unit === 'kg' ? '/kg' : ''} · costo {money(p.cost)} · avisar con ≤ {p.minStock}</span>
          </h2>
          {p.variants.map((v) => (
            <div className={ui.row} key={v.id}>
              <span className={ui.row__main}>{v.name || 'Stock'}</span>
              <span className={`${ui.row__value} ${isLow(v, p) ? ui['row__value--low'] : ''}`}>{qtyLabel(v.stock, p.unit)}</span>
              <input
                className={`${ui.field__input} ${ui['input--narrow']}`}
                inputMode="decimal"
                placeholder="Ajustar"
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  const n = parseFloat(e.currentTarget.value.replace(',', '.'));
                  if (Number.isFinite(n) && n >= 0) {
                    dispatch({ type: 'stock/set', productId: p.id, variantId: v.id, value: n });
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>
          ))}
          <p className={ui.muted}>Para corregir el stock escribí el número real y apretá Enter.</p>
          <button className={`${ui.btn} ${ui['btn--ghost']} ${ui['btn--small']}`} onClick={() => setEdit(p)}>Editar</button>{' '}
          <button
            className={`${ui.btn} ${ui['btn--danger']} ${ui['btn--small']}`}
            onClick={() => window.confirm(`¿Borrar ${p.name}?`) && dispatch({ type: 'product/delete', id: p.id })}
          >
            Borrar
          </button>
        </section>
      ))}
    </>
  );
}

function ProductForm({ initial, onDone }) {
  const { dispatch } = useStore();
  const [p, setP] = useState(initial);
  const [error, setError] = useState('');
  const set = (k, v) => setP({ ...p, [k]: v });
  const setVariant = (i, name) => set('variants', p.variants.map((v, j) => (j === i ? { ...v, name } : v)));

  const save = () => {
    const price = parseFloat(String(p.price).replace(',', '.'));
    if (!p.name.trim()) return setError('Falta el nombre.');
    if (!(price >= 0)) return setError('Precio inválido.');
    const variants = p.variants.filter((v, i) => v.name.trim() || p.variants.length === 1 || i === 0);
    dispatch({
      type: 'product/save',
      product: { ...p, id: p.id || crypto.randomUUID(), name: p.name.trim(), price, minStock: Number(p.minStock) || 0, variants },
    });
    onDone();
  };

  return (
    <section className={ui.card}>
      <h2 className={ui.card__title}>{p.id ? 'Editar producto' : 'Nuevo producto'}</h2>
      <div className={ui.form}>
        <div className={ui.field}>
          <label className={ui.field__label}>Nombre</label>
          <input className={ui.field__input} value={p.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className={ui.field}>
          <label className={ui.field__label}>Se vende por</label>
          <select className={ui.field__input} value={p.unit} onChange={(e) => set('unit', e.target.value)}>
            <option value="u">Unidad</option>
            <option value="kg">Kilo</option>
          </select>
        </div>
        <div className={ui.field}>
          <label className={ui.field__label}>Precio de venta {p.unit === 'kg' ? 'por kg' : ''}</label>
          <input className={ui.field__input} inputMode="decimal" value={p.price} onChange={(e) => set('price', e.target.value)} />
        </div>
        <div className={ui.field}>
          <label className={ui.field__label}>Avisar cuando quede ≤</label>
          <input className={ui.field__input} inputMode="decimal" value={p.minStock} onChange={(e) => set('minStock', e.target.value)} />
        </div>
      </div>
      <h3>Sabores / variantes</h3>
      <p className={ui.muted}>Dejá una sola sin nombre si el producto no tiene sabores.</p>
      {p.variants.map((v, i) => (
        <div className={ui.row} key={v.id}>
          <input className={ui.field__input} placeholder="Nombre del sabor" value={v.name} onChange={(e) => setVariant(i, e.target.value)} />
          {p.variants.length > 1 && (
            <button className={`${ui.btn} ${ui['btn--danger']} ${ui['btn--small']}`} onClick={() => set('variants', p.variants.filter((_, j) => j !== i))}>Quitar</button>
          )}
        </div>
      ))}
      <p><button className={`${ui.btn} ${ui['btn--ghost']} ${ui['btn--small']}`} onClick={() => set('variants', [...p.variants, { id: crypto.randomUUID(), name: '', stock: 0 }])}>+ Sabor</button></p>
      {error && <p role="alert" className={ui.error}>{error}</p>}
      <button className={`${ui.btn} ${ui['btn--success']}`} onClick={save}>Guardar</button>{' '}
      <button className={`${ui.btn} ${ui['btn--ghost']}`} onClick={onDone}>Cancelar</button>
    </section>
  );
}

