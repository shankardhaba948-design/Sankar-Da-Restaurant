import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { RestaurantAppState } from '../types';

const SUPABASE_URL = 'https://hwwopilsriuobueuapzr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_fsFBQJug2iO6Cw1iGxiHUg_D4zXWABI';

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return client;
}

export async function signInAndSyncCloud(
  email: string,
  password: string,
  localState: RestaurantAppState
): Promise<{ remoteData: RestaurantAppState | null; uploadedInitial: boolean }> {
  const sb = getSupabaseClient();
  const { error: authError } = await sb.auth.signInWithPassword({ email, password });
  if (authError) throw authError;

  const { data, error } = await sb
    .from('restaurant_app_state')
    .select('data')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw error;

  if (data?.data) {
    return { remoteData: data.data as RestaurantAppState, uploadedInitial: false };
  }

  const { error: insertError } = await sb.from('restaurant_app_state').insert({
    id: 1,
    data: localState,
    updated_at: new Date().toISOString(),
  });
  if (insertError) throw insertError;
  return { remoteData: null, uploadedInitial: true };
}

export async function restoreCloudSession(): Promise<RestaurantAppState | null> {
  const sb = getSupabaseClient();
  const {
    data: { session },
  } = await sb.auth.getSession();
  if (!session) return null;

  const { data, error } = await sb
    .from('restaurant_app_state')
    .select('data')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw error;
  return (data?.data as RestaurantAppState) || null;
}

export async function pushCloudState(state: RestaurantAppState): Promise<void> {
  const sb = getSupabaseClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) throw new Error('Cloud login expired. Please connect again.');

  const { error } = await sb
    .from('restaurant_app_state')
    .upsert(
      {
        id: 1,
        data: state,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  if (error) throw error;
}

export async function signOutCloud(): Promise<void> {
  const sb = getSupabaseClient();
  await sb.auth.signOut();
}
