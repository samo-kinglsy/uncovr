import 'react-native-url-polyfill/auto';
import 'expo-sqlite/localStorage/install';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { isPilot } from '@/lib/pilot/mode';

let client: SupabaseClient | undefined;

// Route modules are imported eagerly. Do not start a session or read a user's
// tokens in the local pilot, even on a Mac with a configured .env.
export function getSupabase() {
  if (isPilot) throw new Error('Account operations are disabled in the local pilot.');
  if (client) return client;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env or run npm run pilot for device-only testing.'
    );
  }
  client = createClient(url, key, {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
  return client;
}
