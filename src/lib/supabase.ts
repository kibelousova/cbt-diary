import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Thought, ThoughtInsert, ThoughtUpdate } from './database.types';

export type { Thought, ThoughtInsert, ThoughtUpdate };

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY in environment variables.'
  );
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);
