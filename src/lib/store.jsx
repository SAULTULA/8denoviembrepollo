import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import Dexie from 'dexie';
import { reducer } from './reducer.js';
import { seed } from './seed.js';

const db = new Dexie('polloman');
db.version(1).stores({ kv: 'key' });

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [loaded, setLoaded] = useState(false);
  const [state, dispatch] = useReducer(reducer, null, seed);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        navigator.storage?.persist?.();
        const row = await db.kv.get('state');
        if (alive && row) dispatch({ type: 'import', state: row.value });
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (loaded) db.kv.put({ key: 'state', value: state });
  }, [state, loaded]);

  if (!loaded) return null;
  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
