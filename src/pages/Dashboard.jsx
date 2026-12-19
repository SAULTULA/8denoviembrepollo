import { useState } from 'react';
import ui from '../ui.module.css';
import styles from './Dashboard.module.css';
import { useStore } from '../lib/store.jsx';
import { inPeriod, lowStockList, money, qtyLabel, summarize, variantLabel } from '../lib/calc.js';

const PERIODS = [
  ['hoy', 'Hoy'],
  ['semana', 'Semana'],
  ['mes', 'Mes'],
  ['todo', 'Todo'],
];

export default function Dashboard({ goTo }) {
  const { state } = useStore();
  const [period, setPeriod] = useState('hoy');
  const sales = state.sales.filter((s) => inPeriod(s.date, period));
  const expenses = state.expenses.filter((e) => inPeriod(e.date, period));
  const r = summarize(sales, expenses);
  const low = lowStockList(state.products);

  const top = {};
  for (const s of sales) for (const it of s.items) top[it.name] = (top[it.name] || 0) + it.total;
  const ranking = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <>
      <div className={ui.tabs}>
        {PERIODS.map(([id, label]) => (
          <button
            key={id}
            className={`${ui.btn} ${ui['btn--small']} ${period === id ? '' : ui['btn--ghost']}`}
            onClick={() => setPeriod(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {low.length > 0 && (
        <section className={`${ui.card} ${ui['card--alert']}`}>
          <h2 className={ui.card__title}>⚠️ Se está acabando</h2>
          {low.map(({ product, variant }) => (
            <div className={ui.row} key={variant.id}>
              <span className={ui.row__main}>{variantLabel(product, variant)}</span>
              <span className={ui.row__value}>
                {variant.stock <= 0 ? 'SIN STOCK' : qtyLabel(variant.stock, product.unit)}
              </span>
            </div>
          ))}
          <button className={`${ui.btn} ${ui['btn--small']}`} onClick={() => goTo('compras')}>
            Cargar compra
          </button>
        </section>
      )}

      <section className={styles.stats}>
        <Stat label="Ventas" value={money(r.revenue)} />
        <Stat label="Costo de mercadería" value={money(r.cogs)} />
        <Stat label="Ganancia bruta" value={money(r.gross)} />
        <Stat label="Gastos" value={money(r.expenses)} />
        <Stat label="Ganancia neta" value={money(r.net)} strong negative={r.net < 0} />
      </section>

      <section className={ui.card}>
        <h2 className={ui.card__title}>Lo más vendido</h2>
        {ranking.length === 0 && <p className={ui.muted}>Todavía no hay ventas en este período.</p>}
        {ranking.map(([name, total]) => (
          <div className={ui.row} key={name}>
            <span className={ui.row__main}>{name}</span>
            <span className={ui.row__value}>{money(total)}</span>
          </div>
        ))}
      </section>
      <p className={ui.muted}>
        La ganancia usa el costo promedio de lo que cargaste en Compras. Si un producto no tiene compras
        cargadas, su costo es $0.
      </p>
    </>
  );
}

function Stat({ label, value, strong, negative }) {
  return (
    <div className={`${styles.stat} ${strong ? styles['stat--strong'] : ''}`}>
      <span className={styles.stat__label}>{label}</span>
      <span className={`${styles.stat__value} ${negative ? styles['stat__value--negative'] : ''}`}>{value}</span>
    </div>
  );
}
