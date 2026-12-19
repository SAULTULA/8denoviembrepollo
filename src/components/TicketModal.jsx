import { useEffect, useState } from 'react';
import ui from '../ui.module.css';
import styles from './TicketModal.module.css';
import { useStore } from '../lib/store.jsx';
import { downloadTicket, renderTicket, shareTicket } from '../lib/ticket.js';

export default function TicketModal({ sale, onClose }) {
  const { state } = useStore();
  const [blob, setBlob] = useState(null);
  const [url, setUrl] = useState('');

  useEffect(() => {
    let alive = true;
    let objUrl = '';
    renderTicket(sale, state.settings).then((b) => {
      if (!alive) return;
      objUrl = URL.createObjectURL(b);
      setBlob(b);
      setUrl(objUrl);
    });
    return () => {
      alive = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [sale, state.settings]);

  return (
    <div className={styles.modal} role="dialog" aria-modal="true">
      <div className={styles.modal__box}>
        <div className={styles.modal__preview}>
          {url ? <img className={styles.modal__img} src={url} alt="Ticket" /> : <p>Generando ticket…</p>}
        </div>
        <div className={styles.modal__actions}>
          <button className={`${ui.btn} ${ui['btn--success']}`} disabled={!blob} onClick={() => shareTicket(blob, sale, state.settings)}>
            Enviar por WhatsApp
          </button>
          <button className={`${ui.btn} ${ui['btn--ghost']}`} disabled={!blob} onClick={() => downloadTicket(blob, sale)}>
            Descargar
          </button>
          <button className={`${ui.btn} ${ui['btn--ghost']}`} onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
