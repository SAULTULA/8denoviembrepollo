import { useRef, useState } from 'react';
import ui from '../ui.module.css';
import { useStore } from '../lib/store.jsx';
import { useInstallPrompt } from '../lib/useInstallPrompt.js';

export default function Settings() {
  const { state, dispatch, syncStatus, lastSync, syncNow } = useStore();
  const { canInstall, isInstalled, isIos, promptInstall } = useInstallPrompt();
  const [msg, setMsg] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const fileRef = useRef(null);
  const s = state.settings;
  const set = (k, v) => dispatch({ type: 'settings', value: { [k]: v } });

  const savePin = () => {
    if (!/^\d{4}$/.test(newPin)) return setPinMsg('El PIN debe tener exactamente 4 números.');
    set('pin', newPin);
    setNewPin('');
    setPinMsg('PIN actualizado.');
  };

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
        <h2 className={ui.card__title}>Sincronización en la nube (Supabase)</h2>
        <p className={ui.muted}>
          Estado: <strong>{syncStatus === 'synced' ? 'Sincronizado' : syncStatus === 'syncing' ? 'Sincronizando…' : syncStatus === 'pending' ? 'Cambios pendientes (sin internet)' : syncStatus === 'offline' ? 'Sin internet (modo offline)' : 'Error al sincronizar'}</strong>
          {lastSync ? ` · Última vez: ${new Date(lastSync).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}` : ''}
        </p>
        <button type="button" className={ui.btn} onClick={syncNow}>
          Sincronizar ahora
        </button>
      </section>

      <section className={ui.card}>
        <h2 className={ui.card__title}>Instalar app en el celular</h2>
        {isInstalled ? (
          <p className={ui.muted}>La app ya está instalada.</p>
        ) : canInstall ? (
          <button type="button" className={`${ui.btn} ${ui['btn--success']}`} onClick={promptInstall}>
            Instalar app
          </button>
        ) : isIos ? (
          <p className={ui.muted}>
            En iPhone/iPad: tocá el botón <strong>Compartir</strong> en Safari y elegí{' '}
            <strong>Agregar a inicio</strong>.
          </p>
        ) : (
          <p className={ui.muted}>
            Para instalarla: abrí el menú del navegador (⋮) y elegí{' '}
            <strong>Instalar aplicación</strong> o <strong>Agregar a pantalla principal</strong>.
            (Requiere abrirla en <code>https://</code> o <code>localhost</code>).
          </p>
        )}
      </section>

      <section className={ui.card}>
        <h2 className={ui.card__title}>Seguridad (PIN)</h2>
        <div className={ui.form}>
          <div className={ui.field}>
            <label className={ui.field__label}>Cambiar PIN (4 números)</label>
            <input
              className={ui.field__input}
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              placeholder="Ej: 1234"
            />
          </div>
          <button type="button" className={ui.btn} onClick={savePin}>
            Guardar PIN
          </button>
        </div>
        {pinMsg && <p role="status">{pinMsg}</p>}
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
