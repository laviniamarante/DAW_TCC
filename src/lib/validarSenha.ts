export const TAMANHO_MINIMO_SENHA = 12;

const SIMBOLOS = /[!@#$%^&*()_+\-=\[\]{};':"\\|<>?,./`~]/;

export const REGRAS_SENHA = [
  {
    texto: `Mínimo de ${TAMANHO_MINIMO_SENHA} caracteres`,
    valida: (s: string) => s.length >= TAMANHO_MINIMO_SENHA,
  },
  { texto: "Letra minúscula", valida: (s: string) => /[a-z]/.test(s) },
  { texto: "Letra maiúscula", valida: (s: string) => /[A-Z]/.test(s) },
  { texto: "Número", valida: (s: string) => /\d/.test(s) },
  { texto: "Símbolo (ex.: ! @ # $ %)", valida: (s: string) => SIMBOLOS.test(s) },
];

export function validarSenha(senha: string): string[] {
  return REGRAS_SENHA.filter((r) => !r.valida(senha)).map((r) => r.texto);
}