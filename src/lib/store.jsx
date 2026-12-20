import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState } from 'react';
import Dexie from 'dexie';
import { reducer } from './reducer.js';
import { seed } from './seed.js';
import { pullRemoteState, pushRemoteState } from './supabase.js';

const db = new Dexie('polloman');
db.version(1).stores({ kv: 'key' });

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [loaded, setLoaded] = useState(false);
  const [state, rawDispatch] = useReducer(reducer, null, seed);
  const [syncStatus, setSyncStatus] = useState(() => (navigator.onLine ? 'syncing' : 'offline'));
  const [lastSync, setLastSync] = useState(null);
  const localUpdatedAt = useRef(null);
  const dirty = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const dispatch = useCallback((action) => {
    dirty.current = true;
    localUpdatedAt.current = new Date().toISOString();
    rawDispatch(action);
  }, []);

  const syncWithCloud = useCallback(async (forcePush = false) => {
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    try {
      const remote = await pullRemoteState();
      const localTs = localUpdatedAt.current ? new Date(localUpdatedAt.current).getTime() : 0;
      const remoteTs = remote?.updated_at ? new Date(remote.updated_at).getTime() : 0;

      if (!forcePush && !dirty.current && remote && remoteTs > localTs) {
        const merged = {
          ...remote.data,
          settings: { pin: '1956', ...remote.data.settings },
        };
        localUpdatedAt.current = remote.updated_at;
        await db.kv.put({ key: 'state', value: merged, updatedAt: remote.updated_at, dirty: false });
        rawDispatch({ type: 'import', state: merged });
        setLastSync(remote.updated_at);
        setSyncStatus('synced');
        return;
      }

      const ts = localUpdatedAt.current || new Date().toISOString();
      await pushRemoteState(stateRef.current, ts);
      dirty.current = false;
      localUpdatedAt.current = ts;
      await db.kv.put({ key: 'state', value: stateRef.current, updatedAt: ts, dirty: false });
      setLastSync(ts);
      setSyncStatus('synced');
    } catch {
      setSyncStatus(navigator.onLine ? 'error' : 'offline');
    }
  }, []);

  // Carga inicial desde IndexedDB + sincronización inicial
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        navigator.storage?.persist?.();
        const row = await db.kv.get('state');
        if (alive && row) {
          const restored = {
            ...row.value,
            settings: { pin: '1956', ...row.value.settings },
          };
          localUpdatedAt.current = row.updatedAt || null;
          dirty.current = Boolean(row.dirty);
          rawDispatch({ type: 'import', state: restored });
        }
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Al terminar de cargar IndexedDB, sincroniza con Supabase
  useEffect(() => {
    if (loaded) syncWithCloud();
  }, [loaded, syncWithCloud]);

  // Guarda en IndexedDB en cada cambio y programa subida a Supabase
  useEffect(() => {
    if (!loaded) return;
    const ts = localUpdatedAt.current || new Date().toISOString();
    db.kv.put({ key: 'state', value: state, updatedAt: ts, dirty: dirty.current });
    if (!dirty.current) return;

    if (!navigator.onLine) {
      setSyncStatus('pending');
      return;
    }
    const timer = setTimeout(() => syncWithCloud(true), 1200);
    return () => clearTimeout(timer);
  }, [state, loaded, syncWithCloud]);

  // Reintenta sincronizar automáticamente al volver internet
  useEffect(() => {
    const onOnline = () => syncWithCloud();
    const onOffline = () => setSyncStatus(dirty.current ? 'pending' : 'offline');
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [syncWithCloud]);

  if (!loaded) return null;
  return (
    <StoreContext.Provider value={{ state, dispatch, syncStatus, lastSync, syncNow: () => syncWithCloud() }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
