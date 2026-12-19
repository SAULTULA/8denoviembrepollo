import { useEffect, useState } from 'react';
import styles from './SplashScreen.module.css';

/** Reproduce un acorde suave de bienvenida usando Web Audio API. */
function playWelcomeSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.close();
      return false;
    }
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // Do5, Mi5, Sol5, Do6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.6);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1500);
    return true;
  } catch {
    return false;
  }
}

export default function SplashScreen({ onDone }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const played = playWelcomeSound();

    // Si el navegador bloqueó el audio automático, se reproduce al primer toque
    const unlock = () => {
      if (!played) playWelcomeSound();
      window.removeEventListener('pointerdown', unlock);
    };
    if (!played) window.addEventListener('pointerdown', unlock, { once: true });

    const fadeTimer = setTimeout(() => setFading(true), 2000);
    const doneTimer = setTimeout(() => onDone(), 2600);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
      window.removeEventListener('pointerdown', unlock);
    };
  }, [onDone]);

  return (
    <div
      className={`${styles.splash} ${fading ? styles['splash--fading'] : ''}`}
      role="status"
      aria-label="Cargando aplicación"
    >
      <div className={styles.splash__content}>
        <img className={styles.splash__logo} src="/logo.png" alt="Logo 8 de Noviembre" />
        <div className={styles.splash__brand}>
          <span className={styles.splash__label}>Desarrollado por</span>
          <div className={styles.splash__ksm}>
            <img className={styles.splash__ksmLogo} src="/ksm.png" alt="Logo ksmservicios" />
            <span className={styles.splash__ksmName}>ksmservicios</span>
          </div>
        </div>
      </div>
    </div>
  );
}
