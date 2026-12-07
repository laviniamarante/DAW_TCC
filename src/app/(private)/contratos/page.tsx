
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

import {
  MagnifyingGlassIcon,
  FunnelIcon,
  CaretDownIcon,
  CalendarBlankIcon,
  CheckIcon,
} from "@phosphor-icons/react";

import { supabase } from "@/lib/supabase";
import styles from "./page.module.css";

interface Contrato {
  id_contrato: number;
  identificador_contrato: string;
  objeto_contrato: string | null;
  data_inicio: string | null;
  data_fim: string | null;

  empresa: {
    nome_contratada: string;
    natureza_contrato: string | null;
  } | null;

  situacao_contrato: {
    situacao: string;
  } | null;
}

const opcoesStatus = [
  { valor: "todos", texto: "Todos os status", classe: "pontoTodos" },
  { valor: "ativo", texto: "Ativos", classe: "pontoAtivo" },
  { valor: "vencido", texto: "Vencidos", classe: "pontoVencido" },
  { valor: "pendente", texto: "Pendentes", classe: "pontoPendente" },
  { valor: "inativo", texto: "Inativos", classe: "pontoInativo" },
];

export default function PaginaContratos() {
  const [valorBusca, setValorBusca] = useState("");
  const [buscaAtiva, setBuscaAtiva] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroAno, setFiltroAno] = useState("todos");

  const [menuStatusAberto, setMenuStatusAberto] = useState(false);
  const [menuAnoAberto, setMenuAnoAberto] = useState(false);

  const filtroStatusRef = useRef<HTMLDivElement>(null);
  const filtroAnoRef = useRef<HTMLDivElement>(null);

  const [contratos, setContratos] = useState<Contrato[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [inativando, setInativando] = useState<number | null>(null);

  // Formata as datas
  function formatarData(data: string | null) {
    if (!data) return "Não informado";

    const [ano, mes, dia] = data.split("-");

    return `${dia}/${mes}/${ano}`;
  }

  // Busca os contratos no Supabase
  useEffect(() => {
    async function buscarContratos() {
      const { data, error } = await supabase
        .from("contrato")
        .select(`
          id_contrato,
          identificador_contrato,
          objeto_contrato,
          data_inicio,
          data_fim,
          empresa (
            nome_contratada,
            natureza_contrato
          ),
          situacao_contrato (
            situacao
          )
        `);

      if (error) {
        console.error("Erro ao buscar contratos:", error);
        setCarregando(false);
        return;
      }

      setContratos(
        (data || []).map((contrato) => ({
          ...contrato,
          empresa: Array.isArray(contrato.empresa)
            ? contrato.empresa[0] || null
            : contrato.empresa,
          situacao_contrato: Array.isArray(
            contrato.situacao_contrato
          )
            ? contrato.situacao_contrato[0] || null
            : contrato.situacao_contrato,
        })) as Contrato[]
      );

      setCarregando(false);
    }

    buscarContratos();
  }, []);

  // Identifica automaticamente os anos dos contratos
  const anosDisponiveis = Array.from(
    new Set(
      contratos
        .map((contrato) => {
          if (!contrato.data_inicio) return null;

          return contrato.data_inicio.substring(0, 4);
        })
        .filter((ano): ano is string => ano !== null)
    )
  ).sort((a, b) => Number(b) - Number(a));

  // Fecha os menus ao clicar fora ou pressionar Esc
  useEffect(() => {
    function fecharMenus(event: MouseEvent) {
      const alvo = event.target as Node;

      if (
        filtroStatusRef.current &&
        !filtroStatusRef.current.contains(alvo)
      ) {
        setMenuStatusAberto(false);
      }

      if (
        filtroAnoRef.current &&
        !filtroAnoRef.current.contains(alvo)
      ) {
        setMenuAnoAberto(false);
      }
    }

    function fecharComEsc(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuStatusAberto(false);
        setMenuAnoAberto(false);
      }
    }

    document.addEventListener("mousedown", fecharMenus);
    document.addEventListener("keydown", fecharComEsc);

    return () => {
      document.removeEventListener("mousedown", fecharMenus);
      document.removeEventListener("keydown", fecharComEsc);
    };
  }, []);

  // Executa a busca por texto
  const realizarBusca = (
    e?: React.FormEvent<HTMLFormElement>
  ) => {
    e?.preventDefault();
    setBuscaAtiva(valorBusca.trim());
  };

  // Inativa um contrato
  async function inativarContrato(idContrato: number) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja inativar este contrato? Essa ação não excluirá seus dados."
    );

    if (!confirmar) return;

    setInativando(idContrato);

    try {
      const { data: situacao, error: erroSituacao } =
        await supabase
          .from("situacao_contrato")
          .select("id_situacao_contrato")
          .eq("situacao", "Inativo")
          .single();

      if (erroSituacao || !situacao) {
        throw new Error(
          "Não foi possível localizar a situação Inativo."
        );
      }

      const { error } = await supabase
        .from("contrato")
        .update({
          id_situacao_contrato: situacao.id_situacao_contrato,
        })
        .eq("id_contrato", idContrato);

      if (error) throw error;

      setContratos((atuais) =>
        atuais.map((contrato) =>
          contrato.id_contrato === idContrato
            ? {
                ...contrato,
                situacao_contrato: { situacao: "Inativo" },
              }
            : contrato
        )
      );

      alert("Contrato inativado com sucesso!");
    } catch (error) {
      console.error("Erro ao inativar contrato:", error);
      alert("Não foi possível inativar o contrato.");
    } finally {
      setInativando(null);
    }
  }

  // Reativa um contrato
  async function ativarContrato(idContrato: number) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja ativar novamente este contrato?"
    );

    if (!confirmar) return;

    setInativando(idContrato);

    try {
      const { data: situacao, error: erroSituacao } =
        await supabase
          .from("situacao_contrato")
          .select("id_situacao_contrato")
          .eq("situacao", "Ativo")
          .single();

      if (erroSituacao || !situacao) {
        throw new Error(
          "Não foi possível localizar a situação Ativo."
        );
      }

      const { error } = await supabase
        .from("contrato")
        .update({
          id_situacao_contrato: situacao.id_situacao_contrato,
        })
        .eq("id_contrato", idContrato);

      if (error) throw error;

      setContratos((atuais) =>
        atuais.map((contrato) =>
          contrato.id_contrato === idContrato
            ? {
                ...contrato,
                situacao_contrato: { situacao: "Ativo" },
              }
            : contrato
        )
      );

      alert("Contrato ativado com sucesso!");
    } catch (error) {
      console.error("Erro ao ativar contrato:", error);
      alert("Não foi possível ativar o contrato.");
    } finally {
      setInativando(null);
    }
  }

  // Aplica a busca e os filtros de status e ano
  const contratosFiltrados = contratos.filter((contrato) => {
    const textoBusca = buscaAtiva.toLowerCase();

    const correspondeBusca =
      contrato.identificador_contrato
        .toLowerCase()
        .includes(textoBusca) ||
      (contrato.objeto_contrato || "")
        .toLowerCase()
        .includes(textoBusca) ||
      (contrato.empresa?.nome_contratada || "")
        .toLowerCase()
        .includes(textoBusca);

    const correspondeStatus =
      filtroStatus === "todos" ||
      contrato.situacao_contrato?.situacao
        ?.trim()
        .toLowerCase() === filtroStatus;

    const anoContrato = contrato.data_inicio
      ? contrato.data_inicio.substring(0, 4)
      : null;

    const correspondeAno =
      filtroAno === "todos" ||
      anoContrato === filtroAno;

    return (
      correspondeBusca &&
      correspondeStatus &&
      correspondeAno
    );
  });

  const statusSelecionado =
    opcoesStatus.find(
      (opcao) => opcao.valor === filtroStatus
    ) || opcoesStatus[0];

  const anoSelecionado =
    filtroAno === "todos"
      ? "Todos os anos"
      : filtroAno;

  if (carregando) {
    return (
      <main className={styles.containerPrincipal}>
        <h2 className={styles.tituloPagina}>Contratos</h2>

        <p
          style={{
            textAlign: "center",
            color: "#666",
            padding: "20px",
          }}
        >
          Carregando contratos...
        </p>
      </main>
    );
  }

  return (
    <main className={styles.containerPrincipal}>
      <h2 className={styles.tituloPagina}>Contratos</h2>

      <p className={styles.subtitulo}>
        Acesse, pesquise e acompanhe os contratos para facilitar
        o gerenciamento e a consulta de informações.
      </p>

      {/* Painel de busca e filtragem */}
      <section className={styles.cartaoFiltros}>
        <form
          className={styles.grupoBusca}
          onSubmit={realizarBusca}
        >
          <div className={styles.containerCampoBusca}>
            <MagnifyingGlassIcon
              className={styles.iconeBusca}
            />

            <input
              type="text"
              placeholder="Buscar por nome ou número do contrato..."
              value={valorBusca}
              onChange={(e) => setValorBusca(e.target.value)}
              aria-label="Buscar contratos"
            />
          </div>

          <button
            type="submit"
            className={styles.botaoBusca}
          >
            <MagnifyingGlassIcon size={16} />
            Buscar
          </button>
        </form>

        {/* Filtro de status */}
        <div
          className={styles.containerSelecaoFiltro}
          ref={filtroStatusRef}
        >
          <button
            type="button"
            className={`${styles.botaoFiltro} ${
              menuStatusAberto
                ? styles.botaoFiltroAberto
                : ""
            }`}
            onClick={() => {
              setMenuAnoAberto(false);
              setMenuStatusAberto((aberto) => !aberto);
            }}
            aria-haspopup="listbox"
            aria-expanded={menuStatusAberto}
            aria-label="Filtrar contratos por status"
          >
            <FunnelIcon className={styles.iconeFiltro} />

            <span>{statusSelecionado.texto}</span>

            <CaretDownIcon
              className={`${styles.iconeSeta} ${
                menuStatusAberto
                  ? styles.iconeSetaAberta
                  : ""
              }`}
            />
          </button>

          {menuStatusAberto && (
            <div
              className={styles.menuOpcoesFiltro}
              role="listbox"
              aria-label="Opções de status"
            >
              {opcoesStatus.map((opcao) => {
                const selecionada =
                  filtroStatus === opcao.valor;

                return (
                  <button
                    key={opcao.valor}
                    type="button"
                    role="option"
                    aria-selected={selecionada}
                    className={`${styles.opcaoFiltro} ${
                      selecionada
                        ? styles.opcaoSelecionada
                        : ""
                    }`}
                    onClick={() => {
                      setFiltroStatus(opcao.valor);
                      setMenuStatusAberto(false);
                    }}
                  >
                    <span
                      className={`${styles.pontoStatus} ${
                        styles[opcao.classe]
                      }`}
                    />

                    <span className={styles.textoOpcaoFiltro}>
                      {opcao.texto}
                    </span>

                    {selecionada && (
                      <CheckIcon
                        className={
                          styles.iconeOpcaoSelecionada
                        }
                        weight="bold"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Novo filtro de ano */}
        <div
          className={styles.containerSelecaoFiltro}
          ref={filtroAnoRef}
        >
          <button
            type="button"
            className={`${styles.botaoFiltro} ${
              menuAnoAberto
                ? styles.botaoFiltroAberto
                : ""
            }`}
            onClick={() => {
              setMenuStatusAberto(false);
              setMenuAnoAberto((aberto) => !aberto);
            }}
            aria-haspopup="listbox"
            aria-expanded={menuAnoAberto}
            aria-label="Filtrar contratos por ano de início"
          >
            <CalendarBlankIcon
              className={styles.iconeFiltro}
            />

            <span>{anoSelecionado}</span>

            <CaretDownIcon
              className={`${styles.iconeSeta} ${
                menuAnoAberto
                  ? styles.iconeSetaAberta
                  : ""
              }`}
            />
          </button>

          {menuAnoAberto && (
            <div
              className={styles.menuOpcoesFiltro}
              role="listbox"
              aria-label="Opções de ano"
            >
              {[
                { valor: "todos", texto: "Todos os anos" },
                ...anosDisponiveis.map((ano) => ({
                  valor: ano,
                  texto: ano,
                })),
              ].map((opcao) => {
                const selecionada =
                  filtroAno === opcao.valor;

                return (
                  <button
                    key={opcao.valor}
                    type="button"
                    role="option"
                    aria-selected={selecionada}
                    className={`${styles.opcaoFiltro} ${
                      selecionada
                        ? styles.opcaoSelecionada
                        : ""
                    }`}
                    onClick={() => {
                      setFiltroAno(opcao.valor);
                      setMenuAnoAberto(false);
                    }}
                  >
                    <span className={styles.textoOpcaoFiltro}>
                      {opcao.texto}
                    </span>

                    {selecionada && (
                      <CheckIcon
                        className={
                          styles.iconeOpcaoSelecionada
                        }
                        weight="bold"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Lista de contratos */}
      <section className={styles.listaContratos}>
        {contratosFiltrados.length === 0 ? (
          <p
            style={{
              textAlign: "center",
              color: "#666",
              padding: "20px",
            }}
          >
            Nenhum contrato encontrado.
          </p>
        ) : (
          contratosFiltrados.map((contrato) => {
            const contratoInativo =
              contrato.situacao_contrato?.situacao
                ?.trim()
                .toLowerCase() === "inativo";

            return (
              <div
                key={contrato.id_contrato}
                className={styles.cartaoContrato}
              >
                <h3 className={styles.tituloContrato}>
                  {contrato.identificador_contrato ||
                    "Contrato sem identificador"}
                </h3>

                <p className={styles.subtituloContrato}>
                  {contrato.empresa?.nome_contratada ||
                    "Nome da empresa não informado"}
                </p>

                <div className={styles.naturezaContrato}>
                  <span>
                    Natureza do contrato:{" "}
                    {contrato.empresa?.natureza_contrato ||
                      "Não informada"}
                  </span>
                </div>

                <div className={styles.statusContrato}>
                  <span>
                    Status:{" "}
                    {contrato.situacao_contrato?.situacao ||
                      "Não informado"}
                  </span>
                </div>

                <div className={styles.datasContrato}>
                  <div className={styles.itemData}>
                    <CalendarBlankIcon size={18} />

                    <span>
                      Início: {formatarData(contrato.data_inicio)}
                    </span>
                  </div>

                  <div className={styles.itemData}>
                    <CalendarBlankIcon size={18} />

                    <span>
                      Término: {formatarData(contrato.data_fim)}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/detalhes/${contrato.id_contrato}`}
                  className={styles.botaoDetalhes}
                >
                  Ver detalhes
                </Link>

                {contratoInativo ? (
                  <button
                    type="button"
                    className={styles.botaoAtivar}
                    onClick={() =>
                      ativarContrato(contrato.id_contrato)
                    }
                    disabled={
                      inativando === contrato.id_contrato
                    }
                  >
                    {inativando === contrato.id_contrato
                      ? "Ativando..."
                      : "Ativar contrato"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.botaoInativar}
                    onClick={() =>
                      inativarContrato(contrato.id_contrato)
                    }
                    disabled={
                      inativando === contrato.id_contrato
                    }
                  >
                    {inativando === contrato.id_contrato
                      ? "Inativando..."
                      : "Inativar contrato"}
                  </button>
                )}
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}
