import { useState } from 'react';
import styles from './App.module.css';
import { useStore } from './lib/store.jsx';
import { lowStockList } from './lib/calc.js';
import { useInstallPrompt } from './lib/useInstallPrompt.js';
import SplashScreen from './components/SplashScreen.jsx';
import PinScreen from './components/PinScreen.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Sales from './pages/Sales.jsx';
import Stock from './pages/Stock.jsx';
import Purchases from './pages/Purchases.jsx';
import Expenses from './pages/Expenses.jsx';
import Settings from './pages/Settings.jsx';

const TABS = [
  { id: 'inicio', label: 'Inicio', icon: '🏠', view: Dashboard },
  { id: 'vender', label: 'Vender', icon: '🛒', view: Sales },
  { id: 'stock', label: 'Stock', icon: '📦', view: Stock },
  { id: 'compras', label: 'Compras', icon: '🧾', view: Purchases },
  { id: 'gastos', label: 'Gastos', icon: '💸', view: Expenses },
  { id: 'ajustes', label: 'Ajustes', icon: '⚙️', view: Settings },
];

const SYNC_LABELS = {
  synced: '☁️ En línea',
  syncing: '↻ Sincronizando',
  pending: '⏳ Pendiente',
  offline: '📵 Sin internet',
  error: '⚠️ Error sync',
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState('inicio');
  const { state, dispatch, syncStatus } = useStore();
  const { canInstall, isInstalled, promptInstall } = useInstallPrompt();
  const low = lowStockList(state.products).length;
  const View = TABS.find((t) => t.id === tab).view;

  if (!unlocked) {
    return (
      <>
        {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
        <PinScreen
          savedPin={state.settings.pin}
          onCreatePin={(pin) => dispatch({ type: 'settings', value: { pin } })}
          onSuccess={() => setUnlocked(true)}
          installAction={
            !isInstalled &&
            canInstall && (
              <button type="button" className={styles.pin__install} onClick={promptInstall}>
                📲 Instalar app en este dispositivo
              </button>
            )
          }
        />
      </>
    );
  }

  return (
    <div className={styles.app}>
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      <header className={styles.app__header}>
        <img className={styles.app__logo} src="/logo.png" alt="Logo 8 de Noviembre" />
        <h1 className={styles.app__title}>{state.settings.businessName}</h1>
        <span className={styles.app__sync}>{SYNC_LABELS[syncStatus] || ''}</span>
        {!isInstalled && canInstall && (
          <button type="button" className={styles.app__install} onClick={promptInstall}>
            Instalar app
          </button>
        )}
      </header>
      <main className={styles.app__main}>
        <View goTo={setTab} />
      </main>
      <footer className={styles.footer}>
        <img className={styles.footer__logo} src="/ksm.png" alt="Logo ksmservicios" />
        <span className={styles.footer__text}>
          ksmservicios · © {new Date().getFullYear()} Todos los derechos reservados
        </span>
      </footer>
      <nav className={styles.nav}>
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`${styles.nav__item} ${tab === t.id ? styles['nav__item--active'] : ''}`}
            onClick={() => setTab(t.id)}
          >
            <span className={styles.nav__icon}>{t.icon}</span>
            {t.label}
            {t.id === 'stock' && low > 0 && <span className={styles.nav__badge}>{low}</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
