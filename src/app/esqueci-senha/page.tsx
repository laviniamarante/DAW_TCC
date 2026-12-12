"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle, EnvelopeSimple } from "@phosphor-icons/react";
import { supabase } from "@/lib/supabase";
import estilos from "../recuperacao.module.css";

export default function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviando(true);

    try {
      await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/redefinir-senha`,
      });
    } catch {
      // O resultado é ignorado de propósito: a mensagem é sempre a mesma,
      // para não revelar se o e-mail está cadastrado.
    }

    setEnviando(false);
    setEnviado(true);
  }

  return (
    <main className={estilos.pagina}>
      <div className={estilos.cartao}>
        <p className={estilos.marca}>GerencIF · Gestão de Contratos</p>

        {enviado ? (
          <div className={estilos.sucesso}>
            <div className={estilos.icone}>
              <CheckCircle size={28} weight="bold" />
            </div>
            <h2 className={estilos.titulo}>Verifique seu e-mail</h2>
            <p className={estilos.mensagemSucesso}>
              Se o e-mail informado estiver cadastrado, você receberá as
              instruções para redefinir sua senha.
            </p>
          </div>
        ) : (
          <>
            <div className={estilos.icone}>
              <EnvelopeSimple size={28} weight="bold" />
            </div>
            <h2 className={estilos.titulo}>Recuperar senha</h2>
            <p className={estilos.subtitulo}>
              Informe o e-mail da sua conta para receber as instruções.
            </p>

            <form className={estilos.formulario} onSubmit={enviar}>
              <div className={estilos.campo}>
                <label htmlFor="email">E-mail</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Digite seu e-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className={estilos.botao}
                disabled={enviando}
              >
                {enviando ? "Enviando..." : "Enviar instruções"}
              </button>
            </form>
          </>
        )}

        <Link href="/" className={estilos.voltar}>
          <ArrowLeft size={16} weight="bold" />
          Voltar para o login
        </Link>
      </div>
    </main>
  );
}
