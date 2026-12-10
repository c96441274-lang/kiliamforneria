import { getSupabaseClient } from '../lib/supabase';
import type { Cliente } from '../types/database';

export type AtualizarClienteInput = Omit<Cliente, 'id' | 'data_cadastro' | 'data_atualizacao'>;

export async function buscarPerfilCliente(userId: string): Promise<Cliente | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('clientes')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Erro ao carregar dados do cliente: ${error.message}`);
  }

  return data as Cliente | null;
}

export async function salvarPerfilCliente(
  userId: string,
  dados: AtualizarClienteInput,
): Promise<Cliente> {
  const client = getSupabaseClient();
  const payload = {
    id: userId,
    nome: dados.nome.trim(),
    telefone: dados.telefone.trim(),
    cep: dados.cep.replace(/\D/g, ''),
    endereco: dados.endereco.trim(),
    numero: dados.numero.trim(),
    complemento: dados.complemento?.trim() || null,
    bairro: dados.bairro.trim(),
    cidade: dados.cidade.trim(),
    estado: dados.estado.trim().toUpperCase(),
  };

  const { data, error } = await client
    .from('clientes')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Não foi possível atualizar seu perfil: ${error.message}`);
  }

  return data as Cliente;
}
