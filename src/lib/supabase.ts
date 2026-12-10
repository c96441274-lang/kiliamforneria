import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabaseConfigError = !supabaseUrl
  ? 'Variável de ambiente VITE_SUPABASE_URL não configurada em .env.local.'
  : !supabaseKey
    ? 'Variável de ambiente VITE_SUPABASE_PUBLISHABLE_KEY (ou VITE_SUPABASE_ANON_KEY) não configurada em .env.local.'
    : null;

/**
 * Cliente Supabase oficial da aplicação.
 * Sessão armazenada exclusivamente em window.sessionStorage,
 * proibindo o uso de localStorage conforme especificação do projeto.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
      },
    })
  : null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      supabaseConfigError ??
        'Integração com o Supabase não configurada. Verifique o arquivo .env.local.',
    );
  }
  return supabase;
}
