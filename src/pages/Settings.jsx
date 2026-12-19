import { useRef, useState } from 'react';
import ui from '../ui.module.css';
import { useStore } from '../lib/store.jsx';

export default function Settings() {
  const { state, dispatch } = useStore();
  const [msg, setMsg] = useState('');
  const fileRef = useRef(null);
  const s = state.settings;
  const set = (k, v) => dispatch({ type: 'settings', value: { [k]: v } });

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  const importData = async (file) => {
    try {
      const data = JSON.parse(await file.text());
      const ok = ['products', 'sales', 'purchases', 'expenses'].every((k) => Array.isArray(data[k])) && data.settings;
      if (!ok) throw new Error('formato');
      if (window.confirm('Esto reemplaza todos los datos actuales. ¿Continuar?')) {
        dispatch({ type: 'import', state: data });
        setMsg('Respaldo restaurado.');
      }
    } catch {
      setMsg('El archivo no es un respaldo válido.');
    }
  };

  return (
    <>
      <section className={ui.card}>
        <h2 className={ui.card__title}>Datos del negocio (salen en el ticket)</h2>
        <div className={ui.form}>
          {[['businessName', 'Nombre'], ['address', 'Dirección'], ['phone', 'Teléfono'], ['footer', 'Mensaje final']].map(([k, label]) => (
            <div className={ui.field} key={k}>
              <label className={ui.field__label}>{label}</label>
              <input className={ui.field__input} value={s[k] || ''} onChange={(e) => set(k, e.target.value)} />
            </div>
          ))}
        </div>
        <p className={ui.muted}>El logo del ticket es el archivo <code>public/logo.png</code>.</p>
      </section>

      <section className={ui.card}>
        <h2 className={ui.card__title}>Respaldo</h2>
        <p className={ui.muted}>Los datos viven solo en este celular. Guardá un respaldo seguido (por ejemplo, mandalo a tu WhatsApp).</p>
        <button className={`${ui.btn}`} onClick={exportData}>Descargar respaldo</button>{' '}
        <button className={`${ui.btn} ${ui['btn--ghost']}`} onClick={() => fileRef.current.click()}>Restaurar respaldo</button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files[0] && importData(e.target.files[0])} />
        {msg && <p role="status">{msg}</p>}
      </section>
    </>
  );
}
