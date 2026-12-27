'use client';

import { createBrowserClient } from '@supabase/ssr';
import { getSupabasePublicConfig } from './config';

let browserClient: ReturnType<typeof createBrowserClient> | undefined;

export function createClient() {
  const config = getSupabasePublicConfig();

  if (!config) {
    throw new Error('Supabase Auth is not configured');
  }

  browserClient ??= createBrowserClient(config.url, config.key);
  return browserClient;
}
