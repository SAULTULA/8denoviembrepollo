import { useState } from 'react';
import ui from '../ui.module.css';
import { amountFromQty, money, qtyFromAmount, round3 } from '../lib/calc.js';

/**
 * Cantidad de un producto. Para productos al peso permite cargar
 * kilos o pesos. Informa la cantidad resultante con onChange(qty).
 */
export default function QtyField({ unit, price, value, onChange }) {
  const [mode, setMode] = useState('qty');
  const n = parseFloat(String(value).replace(',', '.')) || 0;
  const qty = unit === 'kg' && mode === 'amount' ? qtyFromAmount(n, price) : round3(n);

  return (
    <div className={`${ui.field} ${ui['field--wide']}`}>
      {unit === 'kg' && (
        <div className={ui.tabs}>
          <button type="button" className={`${ui.btn} ${ui['btn--small']} ${mode === 'qty' ? '' : ui['btn--ghost']}`} onClick={() => setMode('qty')}>
            Por kilos
          </button>
          <button type="button" className={`${ui.btn} ${ui['btn--small']} ${mode === 'amount' ? '' : ui['btn--ghost']}`} onClick={() => setMode('amount')}>
            Por pesos
          </button>
        </div>
      )}
      <label className={ui.field__label}>
        {unit === 'u' ? 'Cantidad' : mode === 'qty' ? 'Kilos' : 'Monto en pesos'}
      </label>
      <input
        className={ui.field__input}
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value, unit === 'kg' && mode === 'amount' ? qtyFromAmount(parseFloat(e.target.value.replace(',', '.')) || 0, price) : round3(parseFloat(e.target.value.replace(',', '.')) || 0))}
        placeholder={unit === 'u' ? 'ej. 3' : mode === 'qty' ? 'ej. 1,5' : 'ej. 2500'}
      />
      {unit === 'kg' && n > 0 && (
        <span className={ui.muted}>
          {mode === 'qty' ? `${qty} kg = ${money(amountFromQty(qty, price))}` : `${money(n)} = ${qty} kg`}
        </span>
      )}
    </div>
  );
}
