import { getSyncQueue, popSyncItem } from './localDb';
import { supabase } from '../supabaseClient';

export async function flushQueue(clerkUserId) {
  const items = await getSyncQueue();
  for (const it of items) {
    const payload = JSON.parse(it.payload);
    try {
      if (it.action === 'upsert_todo') {
        const { data, error } = await supabase.from('todos').upsert(payload).eq('user_id', clerkUserId);
        if (error) throw error;
      } else if (it.action === 'delete_todo') {
        const { error } = await supabase.from('todos').delete().eq('id', payload.id).eq('user_id', clerkUserId);
        if (error) throw error;
      } else if (it.action === 'upsert_group') {
        const { data, error } = await supabase.from('groups').upsert(payload).eq('user_id', clerkUserId);
        if (error) throw error;
      } else if (it.action === 'delete_group') {
        const { error } = await supabase.from('groups').delete().eq('id', payload.id).eq('user_id', clerkUserId);
        if (error) throw error;
      }
      await popSyncItem(it.id);
    } catch(err) {
      console.warn('flushQueue item failed, leaving in queue', err && err.message ? err.message : err);
    }
  }
}
