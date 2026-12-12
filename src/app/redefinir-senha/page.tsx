"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle, LockKey } from "@phosphor-icons/react";
import { supabase } from "@/lib/supabase";
import { REGRAS_SENHA, validarSenha } from "@/lib/validarSenha";
import estilos from "../recuperacao.module.css";

export default function RedefinirSenha() {
  const [pronto, setPronto] = useState(false);
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [concluido, setConcluido] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === "PASSWORD_RECOVERY") setPronto(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");

    const pendencias = validarSenha(senha);
    if (pendencias.length > 0) {
      setErro(`A senha não atende à política: ${pendencias.join(", ")}.`);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: senha });

    if (error) {
      setErro("Não foi possível redefinir a senha. Solicite um novo link.");
      return;
    }

    await supabase.auth.signOut();
    setConcluido(true);
  }

  if (concluido) {
    return (
      <main className={estilos.pagina}>
        <div className={estilos.cartao}>
          <p className={estilos.marca}>GerencIF · Gestão de Contratos</p>
          <div className={estilos.sucesso}>
            <div className={estilos.icone}>
              <CheckCircle size={28} weight="bold" />
            </div>
            <h2 className={estilos.titulo}>Senha redefinida</h2>
            <p className={estilos.mensagemSucesso}>
              Sua senha foi alterada. Você já pode entrar com a nova senha.
            </p>
          </div>
          <Link href="/" className={estilos.voltar}>
            Ir para o login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={estilos.pagina}>
      <div className={estilos.cartao}>
        <p className={estilos.marca}>GerencIF · Gestão de Contratos</p>

        <div className={estilos.icone}>
          <LockKey size={28} weight="bold" />
        </div>
        <h2 className={estilos.titulo}>Definir nova senha</h2>

        {!pronto ? (
          <>
            <p className={estilos.subtitulo}>
              Validando o link... Se nada acontecer, o link pode ter expirado.
            </p>
            <Link href="/esqueci-senha" className={estilos.voltar}>
              Solicitar um novo link
            </Link>
          </>
        ) : (
          <>
            <p className={estilos.subtitulo}>
              Escolha uma nova senha para a sua conta.
            </p>

            <form className={estilos.formulario} onSubmit={salvar}>
              <div className={estilos.campo}>
                <label htmlFor="senha">Nova senha</label>
                <input
                  id="senha"
                  type="password"
                  placeholder="Digite a nova senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  required
                />
                <ul className={estilos.regras}>
                  {REGRAS_SENHA.map((regra) => (
                    <li
                      key={regra.texto}
                      className={
                        regra.valida(senha)
                          ? estilos.regraOk
                          : estilos.regraPendente
                      }
                    >
                      {regra.valida(senha) ? "✓" : "○"} {regra.texto}
                    </li>
                  ))}
                </ul>
              </div>

              {erro && <p className={estilos.erro}>{erro}</p>}

              <button type="submit" className={estilos.botao}>
                Salvar nova senha
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
