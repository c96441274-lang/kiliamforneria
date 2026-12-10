export function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Regra de Negócio RN02:
 * Mínimo de 8 caracteres combinando letras e números.
 */
export function validarSenhaForte(senha: string): boolean {
  return senha.length >= 8 && /[A-Za-z]/.test(senha) && /\d/.test(senha);
}

export function validarCep(cep: string): boolean {
  return cep.replace(/\D/g, '').length === 8;
}

export function validarTelefone(telefone: string): boolean {
  const digits = telefone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 11;
}

export function validarEstadoUF(uf: string): boolean {
  return /^[A-Za-z]{2}$/.test(uf.trim());
}
