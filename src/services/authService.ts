import { getSupabaseClient } from '../lib/supabase';

export interface CadastroClienteInput {
  nome: string;
  email: string;
  telefone: string;
  senha: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
}

export interface ResultadoCadastro {
  needsEmailConfirmation: boolean;
  email: string;
}

function traduzirErroAuth(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Este e-mail já está cadastrado. Tente fazer login ou recuperar sua senha.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada e clique no link de confirmação.';
  }
  if (lower.includes('password should be at least')) {
    return 'A senha não atende ao tamanho mínimo exigido.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.';
  }
  if (lower.includes('invalid email')) {
    return 'Formato de e-mail inválido.';
  }
  return message;
}

export async function cadastrarCliente(
  input: CadastroClienteInput,
): Promise<ResultadoCadastro> {
  const client = getSupabaseClient();

  const metadata = {
    nome: input.nome.trim(),
    telefone: input.telefone.trim(),
    cep: input.cep.replace(/\D/g, ''),
    endereco: input.endereco.trim(),
    numero: input.numero.trim(),
    complemento: input.complemento?.trim() || '',
    bairro: input.bairro.trim(),
    cidade: input.cidade.trim(),
    estado: input.estado.trim().toUpperCase(),
  };

  const { data, error } = await client.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.senha,
    options: {
      data: metadata,
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });

  if (error) {
    throw new Error(traduzirErroAuth(error.message));
  }

  if (!data.user) {
    throw new Error('Não foi possível concluir o cadastro. Tente novamente.');
  }

  // Algumas configurações do Supabase retornam user com identities vazias quando e-mail já existe
  if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error('Este e-mail já está cadastrado. Faça login para acessar sua conta.');
  }

  // Se houver sessão imediata (autoconfirm ativo), garante persistência explícita na tabela clientes
  if (data.session) {
    const { error: perfilError } = await client.from('clientes').upsert(
      {
        id: data.user.id,
        nome: metadata.nome,
        telefone: metadata.telefone,
        cep: metadata.cep,
        endereco: metadata.endereco,
        numero: metadata.numero,
        complemento: metadata.complemento || null,
        bairro: metadata.bairro,
        cidade: metadata.cidade,
        estado: metadata.estado,
      },
      { onConflict: 'id' },
    );

    if (perfilError) {
      throw new Error(
        `Conta criada no Auth, mas houve falha ao salvar dados em clientes: ${perfilError.message}`,
      );
    }

    return {
      needsEmailConfirmation: false,
      email: input.email.trim().toLowerCase(),
    };
  }

  return {
    needsEmailConfirmation: true,
    email: input.email.trim().toLowerCase(),
  };
}

export async function entrarComEmailSenha(email: string, password: string) {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(traduzirErroAuth(error.message));
  }

  return data;
}

export async function reenviarConfirmacaoEmail(email: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.auth.resend({
    type: 'signup',
    email: email.trim().toLowerCase(),
    options: {
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });

  if (error) {
    throw new Error(traduzirErroAuth(error.message));
  }
}

export async function solicitarRecuperacaoSenha(email: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/login`,
  });

  if (error) {
    throw new Error(traduzirErroAuth(error.message));
  }
}

export async function atualizarSenhaUsuario(novaSenha: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.auth.updateUser({
    password: novaSenha,
  });

  if (error) {
    throw new Error(traduzirErroAuth(error.message));
  }
}

export async function sairSessao(): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.auth.signOut();
  if (error) {
    throw new Error(traduzirErroAuth(error.message));
  }
}
