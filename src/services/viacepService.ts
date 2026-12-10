export interface EnderecoViaCep {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
}

export type ViaCepResult = EnderecoViaCep;

export type ConsultarCepResultado =
  | { ok: true; endereco: EnderecoViaCep }
  | { ok: false; mensagem: string };

export async function consultarCep(
  cep: string,
  signal?: AbortSignal,
): Promise<ConsultarCepResultado> {
  const digits = cep.replace(/\D/g, '');
  if (digits.length !== 8) {
    return { ok: false, mensagem: 'Informe um CEP válido com 8 dígitos.' };
  }

  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, { signal });
  if (!response.ok) {
    return {
      ok: false,
      mensagem: 'Não foi possível consultar o serviço ViaCEP no momento.',
    };
  }

  const data = (await response.json()) as {
    erro?: boolean;
    cep?: string;
    logradouro?: string;
    bairro?: string;
    localidade?: string;
    uf?: string;
  };

  if (data.erro) {
    return { ok: false, mensagem: 'CEP não encontrado no ViaCEP.' };
  }

  return {
    ok: true,
    endereco: {
      cep: data.cep ?? digits,
      logradouro: data.logradouro ?? '',
      bairro: data.bairro ?? '',
      localidade: data.localidade ?? '',
      uf: (data.uf ?? '').toUpperCase(),
    },
  };
}

export async function buscarEnderecoPorCep(cep: string): Promise<ViaCepResult> {
  const res = await consultarCep(cep);
  if (!res.ok) {
    throw new Error(res.mensagem);
  }
  return res.endereco;
}
