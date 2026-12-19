import { useState } from 'react';
import ui from '../ui.module.css';
import { useStore } from '../lib/store.jsx';
import { inPeriod, money } from '../lib/calc.js';

const CATEGORIES = ['Mercadería/insumos', 'Luz/gas/agua', 'Bolsas y envases', 'Transporte', 'Sueldos', 'Otros'];

export default function Expenses() {
  const { state, dispatch } = useStore();
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [error, setError] = useState('');
  const month = state.expenses.filter((e) => inPeriod(e.date, 'mes'));

  const save = () => {
    const n = parseFloat(amount.replace(',', '.'));
    if (!(n > 0)) return setError('Poné un monto válido.');
    dispatch({
      type: 'expense/add',
      expense: { id: crypto.randomUUID(), date: new Date().toISOString(), description: desc.trim() || category, category, amount: n },
    });
    setDesc('');
    setAmount('');
    setError('');
  };

  return (
    <>
      <section className={ui.card}>
        <h2 className={ui.card__title}>Cargar gasto</h2>
        <div className={ui.form}>
          <div className={ui.field}>
            <label className={ui.field__label}>Categoría</label>
            <select className={ui.field__input} value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className={ui.field}>
            <label className={ui.field__label}>Detalle (opcional)</label>
            <input className={ui.field__input} value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div className={ui.field}>
            <label className={ui.field__label}>Monto ($)</label>
            <input className={ui.field__input} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
        </div>
        {error && <p role="alert" className={ui.error}>{error}</p>}
        <p><button className={`${ui.btn} ${ui['btn--success']}`} onClick={save}>Guardar gasto</button></p>
      </section>

      <section className={ui.card}>
        <h2 className={ui.card__title}>Gastos del mes ({money(month.reduce((s, e) => s + e.amount, 0))})</h2>
        {month.length === 0 && <p className={ui.muted}>Sin gastos este mes.</p>}
        {month.map((e) => (
          <div className={ui.row} key={e.id}>
            <span className={ui.row__main}>{e.description}<span className={ui.row__sub}>{new Date(e.date).toLocaleDateString('es-AR')} · {e.category}</span></span>
            <span className={ui.row__value}>{money(e.amount)}</span>
            <button className={`${ui.btn} ${ui['btn--danger']} ${ui['btn--small']}`} onClick={() => window.confirm('¿Borrar gasto?') && dispatch({ type: 'expense/delete', id: e.id })}>Borrar</button>
          </div>
        ))}
      </section>
    </>
  );
}
