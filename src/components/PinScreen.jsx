import { useState } from 'react';
import styles from './PinScreen.module.css';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

export default function PinScreen({ savedPin, onSuccess, onCreatePin, installAction }) {
  const isSetup = !savedPin;
  const [step, setStep] = useState('enter'); // 'enter' | 'confirm'
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (d) => {
    if (!d) return;
    setError('');
    if (d === '⌫') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);

    if (next.length === 4) {
      setTimeout(() => submit(next), 120);
    }
  };

  const submit = (value) => {
    if (isSetup) {
      if (step === 'enter') {
        setFirstPin(value);
        setPin('');
        setStep('confirm');
        return;
      }
      if (value === firstPin) {
        onCreatePin(value);
        onSuccess();
      } else {
        setError('Los PIN no coinciden. Volvé a intentarlo.');
        setFirstPin('');
        setPin('');
        setStep('enter');
      }
      return;
    }

    if (value === savedPin) {
      onSuccess();
    } else {
      setError('PIN incorrecto.');
      setPin('');
    }
  };

  const title = isSetup
    ? step === 'enter'
      ? 'Creá tu PIN de acceso'
      : 'Confirmá tu PIN'
    : 'Ingresá tu PIN';

  const subtitle = isSetup
    ? 'Elegí 4 números para proteger tus ventas y ganancias'
    : 'Ingresá los 4 números para continuar';

  return (
    <div className={styles.pin}>
      <div className={styles.pin__card}>
        <img className={styles.pin__logo} src="/logo.png" alt="Logo 8 de Noviembre" />
        <h2 className={styles.pin__title}>{title}</h2>
        <p className={styles.pin__sub}>{subtitle}</p>

        <div className={styles.pin__dots} aria-label={`${pin.length} de 4 dígitos`}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`${styles.pin__dot} ${i < pin.length ? styles['pin__dot--filled'] : ''}`}
            />
          ))}
        </div>

        {error && (
          <p className={styles.pin__error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.pin__pad}>
          {KEYS.map((k, idx) =>
            k === '' ? (
              <span key={idx} />
            ) : (
              <button
                key={idx}
                type="button"
                className={styles.pin__key}
                onClick={() => handleDigit(k)}
              >
                {k}
              </button>
            ),
          )}
        </div>
        {installAction}
      </div>
    </div>
  );
}
