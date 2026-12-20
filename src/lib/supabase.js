import { createClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL || 'https://jshouysznquecykcyblw.supabase.co';
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_YOcg2PmPSzVcAY1hxGgp4g_zvMqUxve';

export const BUSINESS_ID = 'local-8nov';
export const supabase = URL && KEY ? createClient(URL, KEY) : null;

export async function pullRemoteState() {
  if (!supabase || !navigator.onLine) return null;
  const { data, error } = await supabase
    .from('pollo_state')
    .select('data, updated_at')
    .eq('id', BUSINESS_ID)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function pushRemoteState(state, updatedAt) {
  if (!supabase || !navigator.onLine) return false;
  const { error } = await supabase
    .from('pollo_state')
    .upsert({ id: BUSINESS_ID, data: state, updated_at: updatedAt }, { onConflict: 'id' });
  if (error) throw error;
  return true;
}
