import { getSupabaseClient } from '../lib/supabase';
import type { Pizza } from '../types/database';

function traduzirErroBanco(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = String((err as { message: string }).message);
    if (msg.includes('PGRST205') || msg.includes('Could not find the table')) {
      return 'As tabelas do banco ainda não foram aplicadas no Supabase. Execute os scripts em supabase/migrations/ e supabase/seed.sql no SQL Editor do projeto.';
    }
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      return 'Não foi possível conectar ao servidor do Supabase. Verifique sua conexão com a internet.';
    }
    return msg;
  }
  return fallback;
}

export async function listarPizzasDisponiveis(): Promise<Pizza[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('pizzas')
    .select('*')
    .eq('disponibilidade', true)
    .order('destaque', { ascending: false })
    .order('categoria', { ascending: true })
    .order('nome', { ascending: true });

  if (error) {
    throw new Error(traduzirErroBanco(error, 'Erro ao carregar o cardápio.'));
  }

  return (data ?? []).map((item) => ({
    ...item,
    preco: Number(item.preco),
  })) as Pizza[];
}

export async function listarPizzasDestaque(): Promise<Pizza[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('pizzas')
    .select('*')
    .eq('disponibilidade', true)
    .eq('destaque', true)
    .order('nome', { ascending: true })
    .limit(3);

  if (error) {
    throw new Error(traduzirErroBanco(error, 'Erro ao carregar os destaques do cardápio.'));
  }

  return (data ?? []).map((item) => ({
    ...item,
    preco: Number(item.preco),
  })) as Pizza[];
}
