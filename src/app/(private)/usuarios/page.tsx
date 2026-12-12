
"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  UserCircle,
  MagnifyingGlass,
  UserPlus,
  X,
} from "@phosphor-icons/react";
import { supabase } from "@/lib/supabase";
import estilos from "./page.module.css";
import { REGRAS_SENHA, validarSenha } from "@/lib/validarSenha";

interface Usuario {
  id_pessoa: number;
  nome: string;
  email: string;
  perfil: "fiscal" | "diretor";
  ativo: boolean;
}

export default function PaginaUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [alterandoId, setAlterandoId] = useState<number | null>(null);
  const [perfil, setPerfil] = useState<"fiscal" | "diretor">("fiscal");
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");


function SelecaoPerfil({
  perfil,
  setPerfil,
}: {
  perfil: "fiscal" | "diretor";
  setPerfil: (perfil: "fiscal" | "diretor") => void;
}) {
  const [aberto, setAberto] = useState(false);
  const referencia = useRef<HTMLDivElement>(null);

  const opcoes = [
    { value: "fiscal", label: "Fiscal" },
    { value: "diretor", label: "Diretor Geral" },
  ];

  useEffect(() => {
    function fecharAoClicarFora(event: MouseEvent) {
      if (
        referencia.current &&
        !referencia.current.contains(event.target as Node)
      ) {
        setAberto(false);
      }
    }

    document.addEventListener("mousedown", fecharAoClicarFora);

    return () => {
      document.removeEventListener("mousedown", fecharAoClicarFora);
    };
  }, []);

  const opcaoSelecionada = opcoes.find(
    (opcao) => opcao.value === perfil
  );

  return (
    <div className={estilos.campoFormulario}>
      <label>Perfil do usuário</label>

      <div
        className={estilos.selecaoPersonalizada}
        ref={referencia}
      >
        <button
          type="button"
          className={`${estilos.botaoSelecao} ${
            aberto ? estilos.selecaoAberta : ""
          }`}
          onClick={() => setAberto((atual) => !atual)}
          aria-haspopup="listbox"
          aria-expanded={aberto}
        >
          <span>{opcaoSelecionada?.label}</span>

          <span
            className={`${estilos.setaSelecao} ${
              aberto ? estilos.setaAberta : ""
            }`}
          />
        </button>

        {aberto && (
          <div className={estilos.listaOpcoes} role="listbox">
            {opcoes.map((opcao) => (
              <button
                key={opcao.value}
                type="button"
                role="option"
                aria-selected={opcao.value === perfil}
                className={`${estilos.opcaoSelecao} ${
                  opcao.value === perfil
                    ? estilos.opcaoSelecionada
                    : ""
                }`}
                onClick={() => {
                  setPerfil(opcao.value as "fiscal" | "diretor");
                  setAberto(false);
                }}
              >
                {opcao.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


  async function obterToken() {
    const { data: sessao } = await supabase.auth.getSession();
    const token = sessao.session?.access_token;

    if (!token) {
      throw new Error("Você precisa estar autenticado.");
    }

    return token;
  }

  async function buscarUsuarios() {
    try {
      setCarregando(true);
      setErro("");

      const token = await obterToken();

      const resposta = await fetch("/api/usuarios", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro ao buscar usuários.");
      }

      setUsuarios(dados);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao buscar usuários."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    buscarUsuarios();
  }, []);

  const usuariosFiltrados = usuarios.filter((usuario) =>
    `${usuario.nome} ${usuario.email} ${usuario.perfil}`
      .toLowerCase()
      .includes(busca.toLowerCase())
  );



  async function cadastrarUsuario(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setErro("");

      const pendencias = validarSenha(senha);
      if (pendencias.length > 0) {
        setErro(`A senha não atende à política: ${pendencias.join(", ")}.`);
        return;
      }

      const token = await obterToken();

      const resposta = await fetch("/api/usuarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome,
          email,
          senha,
          perfil,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro ao cadastrar usuário.");
      }

      setNome("");
      setEmail("");
      setSenha("");
      setModalAberto(false);
      setPerfil("fiscal");


      await buscarUsuarios();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao cadastrar usuário."
      );
    }
  }

  async function alterarSituacao(usuario: Usuario) {
    const novaSituacao = !usuario.ativo;

    const confirmacao = window.confirm(
      novaSituacao
        ? `Deseja realmente ativar o usuário ${usuario.nome}?`
        : `Deseja realmente inativar o usuário ${usuario.nome}?`
    );

    if (!confirmacao) return;

    try {
      setErro("");
      setAlterandoId(usuario.id_pessoa);

      const token = await obterToken();

      const resposta = await fetch("/api/usuarios", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_pessoa: usuario.id_pessoa,
          ativo: novaSituacao,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.erro || "Erro ao alterar situação do usuário."
        );
      }

      setUsuarios((listaAtual) =>
        listaAtual.map((item) =>
          item.id_pessoa === usuario.id_pessoa
            ? { ...item, ativo: novaSituacao }
            : item
        )
      );
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao alterar situação do usuário."
      );
    } finally {
      setAlterandoId(null);
    }
  }

  return (
    <main className={estilos.containerPrincipal}>
      <div className={estilos.cabecalho}>
        <div>
          <h2 className={estilos.tituloPagina}>Usuários</h2>
          <p className={estilos.subtitulo}>
            Gerencie os fiscais e diretores cadastrados para acesso ao
            aplicativo mobile.
          </p>
        </div>

        <button
          className={estilos.botaoCadastrar}
          onClick={() => setModalAberto(true)}
        >
          <UserPlus size={20} weight="bold" />
          Cadastrar fiscal ou diretor
        </button>
      </div>

      <section className={estilos.areaUsuarios}>
        <div className={estilos.topoLista}>
          <div>
            <h3 className={estilos.tituloLista}>Usuários cadastrados</h3>
            <p className={estilos.descricaoLista}>
              {usuarios.length} usuários registrados
            </p>
          </div>

          <div className={estilos.campoBusca}>
            <MagnifyingGlass size={20} />
            <input
              type="text"
              placeholder="Buscar por nome ou e-mail"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>

        <div className={estilos.tabelaContainer}>
          {erro && <p style={{ color: "red", marginBottom: "12px" }}>{erro}</p>}

          {carregando ? (
            <p>Carregando usuários...</p>
          ) : (
            <>
              <table className={estilos.tabela}>
                <thead>
                  <tr>
                    <th>Usuário</th>
                    <th>E-mail</th>
                    <th>Perfil</th>
                    <th>Situação</th>
                    <th className={estilos.colunaAcao}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {usuariosFiltrados.map((usuario) => (
                    <tr key={usuario.id_pessoa}>
                      <td>
                        <div className={estilos.usuarioTabela}>
                          <UserCircle
                            size={38}
                            weight="regular"
                            className={estilos.iconeUsuario}
                          />
                          <span>{usuario.nome}</span>
                        </div>
                      </td>

                      <td>{usuario.email}</td>

                      <td>
                        {usuario.perfil === "diretor"
                          ? "Diretor Geral"
                          : "Fiscal"}
                      </td>

                      <td>
                        <span
                          style={{
                            color: usuario.ativo ? "#16834A" : "#C0392B",
                            fontWeight: 600,
                          }}
                        >
                          {usuario.ativo ? "Ativo" : "Inativo"}
                        </span>
                      </td>

                      <td className={estilos.colunaAcao}>
                        <button
                          type="button"
                          disabled={alterandoId === usuario.id_pessoa}
                          onClick={() => alterarSituacao(usuario)}
                          style={{
                            border: "none",
                            borderRadius: "6px",
                            padding: "8px 12px",
                            cursor:
                              alterandoId === usuario.id_pessoa
                                ? "not-allowed"
                                : "pointer",
                            opacity:
                              alterandoId === usuario.id_pessoa ? 0.6 : 1,
                            background: usuario.ativo ? "#FCE8E6" : "#E3F4E9",
                            color: usuario.ativo ? "#B42318" : "#16834A",
                            fontWeight: 600,
                          }}
                        >
                          {alterandoId === usuario.id_pessoa
                            ? "Aguarde..."
                            : usuario.ativo
                              ? "Inativar"
                              : "Ativar"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {usuariosFiltrados.length === 0 && (
                <div className={estilos.mensagemVazia}>
                  <UserCircle size={42} />
                  <p>Nenhum usuário encontrado.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {modalAberto && (
        <div className={estilos.overlayModal}>
          <div className={estilos.modal}>
            <div className={estilos.cabecalhoModal}>
              <div>
                <h3>Cadastrar fiscal ou diretor</h3>
                <p>Preencha os dados do novo usuário.</p>
              </div>

              <button
                className={estilos.botaoFechar}
                onClick={() => setModalAberto(false)}
                type="button"
              >
                <X size={22} />
              </button>
            </div>

            <form className={estilos.formulario} onSubmit={cadastrarUsuario}>
              <div className={estilos.campoFormulario}>
                <label htmlFor="nome">Nome completo</label>
                <input
                  id="nome"
                  type="text"
                  placeholder="Digite o nome do fiscal"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
              </div>

              <div className={estilos.campoFormulario}>
                <label htmlFor="email">E-mail</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Digite o e-mail institucional"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <SelecaoPerfil perfil={perfil} setPerfil={setPerfil} />

              <div className={estilos.campoFormulario}>
                <label htmlFor="senha">Senha</label>
                <input
                  id="senha"
                  type="password"
                  placeholder="Digite a senha de acesso"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  minLength={12}
                  required
                />
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: "8px 0 0",
                    fontSize: "0.85rem",
                  }}
                >
                  {REGRAS_SENHA.map((regra) => (
                    <li
                      key={regra.texto}
                      style={{
                        color: regra.valida(senha) ? "#16834A" : "#888",
                      }}
                    >
                      {regra.valida(senha) ? "✓" : "○"} {regra.texto}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={estilos.botoesModal}>
                <button
                  type="button"
                  className={estilos.botaoCancelar}
                  onClick={() => setModalAberto(false)}
                >
                  Cancelar
                </button>

                <button type="submit" className={estilos.botaoSalvar}>
                  Cadastrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
