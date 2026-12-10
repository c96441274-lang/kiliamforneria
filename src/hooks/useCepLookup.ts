import { useCallback, useEffect, useRef, useState } from 'react';
import { consultarCep, type EnderecoViaCep } from '../services/viacepService';

export function useCepLookup() {
  const [consultandoCep, setConsultandoCep] = useState(false);
  const [erroCep, setErroCep] = useState<string | null>(null);
  const [avisoCep, setAvisoCep] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const ultimoCepConsultadoRef = useRef<string>('');

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  /**
   * Marca um CEP já salvo (ex.: carregado do Supabase) para evitar consulta
   * automática que sobrescreveria dados editados manualmente pelo cliente.
   */
  const sincronizarCepInicial = useCallback((cepSalvo: string) => {
    ultimoCepConsultadoRef.current = cepSalvo.replace(/\D/g, '');
    setErroCep(null);
    setAvisoCep(null);
  }, []);

  const limparStatusCep = useCallback(() => {
    setErroCep(null);
    setAvisoCep(null);
  }, []);

  const buscarPorCep = useCallback(
    async (valorCep: string, aoEncontrar: (endereco: EnderecoViaCep) => void) => {
      const digits = valorCep.replace(/\D/g, '');

      if (digits.length < 8) {
        abortRef.current?.abort();
        setConsultandoCep(false);
        setErroCep(null);
        setAvisoCep(null);
        ultimoCepConsultadoRef.current = '';
        return;
      }

      if (digits === ultimoCepConsultadoRef.current) {
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      ultimoCepConsultadoRef.current = digits;

      setConsultandoCep(true);
      setErroCep(null);
      setAvisoCep(null);

      try {
        const resultado = await consultarCep(digits, controller.signal);
        if (controller.signal.aborted) return;

        if (resultado.ok) {
          aoEncontrar(resultado.endereco);
          setAvisoCep(
            resultado.endereco.logradouro
              ? 'Endereço preenchido via ViaCEP. Confira os dados e informe o número.'
              : 'CEP localizado. Complete manualmente o logradouro, bairro e número.',
          );
        } else {
          setErroCep(resultado.mensagem);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setErroCep(
          'Não foi possível consultar o CEP no momento. Preencha o endereço manualmente.',
        );
      } finally {
        if (!controller.signal.aborted) {
          setConsultandoCep(false);
        }
      }
    },
    [],
  );

  return {
    consultandoCep,
    erroCep,
    avisoCep,
    buscarPorCep,
    sincronizarCepInicial,
    limparStatusCep,
  };
}
