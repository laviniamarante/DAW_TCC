"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  FileTextIcon,
  CurrencyDollarIcon,
  UserIcon,
  BriefcaseIcon,
  LinkIcon,
} from "@phosphor-icons/react";

import { supabase } from "@/lib/supabase";
import styles from "./page.module.css";

type PessoaOpcao = {
  id_pessoa: number;
  nome: string;
};

type SituacaoOpcao = {
  id_situacao_contrato: number;
  situacao: string;
};

interface Empresa {
  natureza_contrato: string | null;
  nome_contratada: string | null;
  cnpj: string | null;
  email: string | null;
  telefone: string | null;
  endereco: string | null;
}

interface Verba {
  descricao: string;
  valor_disponivel: number | null;
  valor_utilizado: number | null;
}

interface Prorrogacao {
  id_prorrogacao: number;
  novo_prazo: number | null;
  novo_valor: number | null;
}

interface Pagamento {
  id_pagamento: number;
  descricao: string | null;
  valor_pago: number | null;
}

interface Notificacao {
  id_notificacao: number;
  titulo: string | null;
  descricao: string | null;
  tempo_envio: number | null;
  data_criacao: string | null;
  tipo_notificacao: { tipo: string } | null;
}

interface Contrato {
  id_contrato: number;
  id_empresa: number;
  id_verba: number;
  id_situacao_contrato: number | null;
  id_fiscal_titular: number | null;
  id_gestor_titular: number | null;
  id_gestor_substituto: number | null;

  identificador_contrato: string;
  vigencia: number | null;
  data_inicio: string | null;
  data_fim: string | null;
  prorrogavel: boolean | null;
  prazo_restante: number | null;
  numero_processo_celebracao: string | null;
  nota_empenho: string | null;
  natureza_contrato: string | null;
  portaria_fiscalizacao: string | null;
  objeto_contrato: string | null;
  fiscal_substituto: string | null;
  dados_licitacao: string | null;
  processo_gestao: string | null;
  data_celebracao: string | null;
  fonte_recurso: string | null;
  natureza_despesa: string | null;
  numero_evento: string | null;
  link_pasta_gestao: string | null;
  fiscal_titular: string | null;
  situacao_gov: string | null;
  endereco_postal: string | null;
  valor_global: number | null;
  uasg: string | null;
  valor_mensal: number | null;
  cpf_representante: string | null;
  conta_vinculada: string | null;
  link_processo_eletronico: string | null;
  gestor_titular: string | null;
  plano_interno: string | null;
  rg_representante: string | null;
  programa_trabalho: string | null;
  representante_legal: string | null;
  gestor_substituto: string | null;
  email_contato: string | null;
  link_pregao_srp: string | null;

  empresa: Empresa | null;
  verba: Verba | null;
  situacao_contrato: { situacao: string } | null;
  prorrogacao: Prorrogacao[] | null;
  pagamento: Pagamento[] | null;
  notificacao: Notificacao[] | null;
}

interface ComentarioFiscal {
  id_comentario: number;
  id_contrato: number;
  id_pessoa: number;
  comentario: string;
  data_criacao: string;
  status: string;
  data_resolucao: string | null;
  pessoa: { nome: string } | null;
}

interface PropsPagina {
  params: Promise<{ id: string }>;
}


type CampoProps = {
  label: string;
  value: string | number | boolean | null | undefined;
  type?: string;
  onChange?: (value: string) => void;
  options?: { value: string; label: string }[];
  disabled?: boolean;
};

function Campo({
  label,
  value,
  type = "text",
  onChange,
  options,
  disabled = false,
}: CampoProps) {
  const valor = value == null ? "" : String(value);

  const [aberto, setAberto] = useState(false);
  const referencia = useRef<HTMLDivElement>(null);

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

  if (options) {
    const opcaoSelecionada = options.find(
      (option) => option.value === valor
    );

    return (
      <div className={styles.campo}>
        <label>{label}</label>

        <div
          className={styles.selecaoPersonalizada}
          ref={referencia}
        >
          <button
            type="button"
            className={`${styles.botaoSelecao} ${
              aberto ? styles.selecaoAberta : ""
            }`}
            onClick={() => setAberto((atual) => !atual)}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={aberto}
          >
            <span>
              {opcaoSelecionada?.label || "Selecione uma opção"}
            </span>

            <span
              className={`${styles.setaSelecao} ${
                aberto ? styles.setaAberta : ""
              }`}
            />
          </button>

          {aberto && (
            <div
              className={styles.listaOpcoes}
              role="listbox"
            >
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={option.value === valor}
                  className={`${styles.opcaoSelecao} ${
                    option.value === valor
                      ? styles.opcaoSelecionada
                      : ""
                  }`}
                  onClick={() => {
                    onChange?.(option.value);
                    setAberto(false);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.campo}>
      <label>{label}</label>

      <input
        type={type}
        value={valor}
        maxLength={500}
        onChange={(event) => onChange?.(event.target.value)}
        disabled={disabled}
      />
    </div>
  );
}


function Cartao({
  titulo,
  icone,
  children,
  larguraTotal = false,
}: {
  titulo: string;
  icone: React.ReactNode;
  children: React.ReactNode;
  larguraTotal?: boolean;
}) {
  return (
    <section
      className={`${styles.cartao} ${
        larguraTotal ? styles.larguraTotal : ""
      }`}
    >
      <div className={styles.cabecalhoCartao}>
        {icone}
        <h3>{titulo}</h3>
      </div>
      {children}
    </section>
  );
}

function numeroOuNull(valor: string | number | null | undefined) {
  if (valor === "" || valor === null || valor === undefined) return null;
  const numero = Number(valor);
  return Number.isNaN(numero) ? null : numero;
}

function textoOuNull(valor: string | null | undefined) {
  if (valor === null || valor === undefined || valor.trim() === "") return null;
  return valor.trim();
}

export default function PaginaDetalhesContrato({ params }: PropsPagina) {
  const { id } = React.use(params);
  const idContrato = Number(id);

  const [contrato, setContrato] = useState<Contrato | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const [comentarios, setComentarios] = useState<ComentarioFiscal[]>([]);
  const [carregandoComentarios, setCarregandoComentarios] = useState(true);
  const [resolvendo, setResolvendo] = useState<number | null>(null);

  const [fiscais, setFiscais] = useState<PessoaOpcao[]>([]);
  const [gestores, setGestores] = useState<PessoaOpcao[]>([]);
  const [situacoes, setSituacoes] = useState<SituacaoOpcao[]>([]);

  useEffect(() => {
    
async function buscarDados() {
  setCarregando(true);

  const [
    resultadoContrato,
    resultadoFiscais,
    resultadoGestores,
    resultadoSituacoes,
  ] = await Promise.all([
    supabase
      .from("contrato")
      .select(`
        *,
        empresa (*),
        verba (*),
        situacao_contrato (*),
        prorrogacao (*),
        pagamento (*),
        notificacao (
          *,
          tipo_notificacao (tipo)
        )
      `)
      .eq("id_contrato", idContrato)
      .single(),

    supabase
      .from("pessoa")
      .select("id_pessoa, nome")
      .eq("perfil", "fiscal")
      .order("nome"),

    supabase
      .from("pessoa")
      .select("id_pessoa, nome")
      .eq("perfil", "gestor")
      .order("nome"),

    supabase
      .from("situacao_contrato")
      .select("id_situacao_contrato, situacao")
      .order("situacao"),
  ]);

  // Verifica se houve erro ao buscar o contrato.
  if (resultadoContrato.error) {
    console.error("Erro ao buscar contrato:", resultadoContrato.error);
    setContrato(null);
  } else {
    const dados = resultadoContrato.data as unknown as Contrato;

    // Exibe os responsáveis que estão registrados no contrato.
    console.log("Responsáveis do contrato:", {
      fiscal: dados.fiscal_titular,
      gestorTitular: dados.gestor_titular,
      gestorSubstituto: dados.gestor_substituto,
      idFiscal: dados.id_fiscal_titular,
      idGestorTitular: dados.id_gestor_titular,
      idGestorSubstituto: dados.id_gestor_substituto,
    });

    // Exibe as pessoas cadastradas no banco.
    console.log("Fiscais cadastrados:", resultadoFiscais.data);
    console.log("Gestores cadastrados:", resultadoGestores.data);

    const fiscaisDisponiveis = resultadoFiscais.data || [];
    const gestoresDisponiveis = resultadoGestores.data || [];

    // Procura o fiscal titular pelo nome.
    const fiscalEncontrado = fiscaisDisponiveis.find(
      (pessoa) =>
        pessoa.nome.trim().toLowerCase() ===
        dados.fiscal_titular?.trim().toLowerCase()
    );

    // Procura o gestor titular pelo nome.
    const gestorTitularEncontrado = gestoresDisponiveis.find(
      (pessoa) =>
        pessoa.nome.trim().toLowerCase() ===
        dados.gestor_titular?.trim().toLowerCase()
    );

    // Procura o gestor substituto pelo nome.
    const gestorSubstitutoEncontrado = gestoresDisponiveis.find(
      (pessoa) =>
        pessoa.nome.trim().toLowerCase() ===
        dados.gestor_substituto?.trim().toLowerCase()
    );

    // Preenche os IDs caso ainda não estejam registrados.
    setContrato({
      ...dados,

      id_fiscal_titular:
        dados.id_fiscal_titular ??
        fiscalEncontrado?.id_pessoa ??
        null,

      id_gestor_titular:
        dados.id_gestor_titular ??
        gestorTitularEncontrado?.id_pessoa ??
        null,

      id_gestor_substituto:
        dados.id_gestor_substituto ??
        gestorSubstitutoEncontrado?.id_pessoa ??
        null,
    });
  }

  // Atualiza a lista de fiscais.
  if (resultadoFiscais.error) {
    console.error("Erro ao buscar fiscais:", resultadoFiscais.error);
  } else {
    setFiscais(resultadoFiscais.data || []);
  }

  // Atualiza a lista de gestores.
  if (resultadoGestores.error) {
    console.error("Erro ao buscar gestores:", resultadoGestores.error);
  } else {
    setGestores(resultadoGestores.data || []);
  }

  // Atualiza as situações do contrato.
  if (resultadoSituacoes.error) {
    console.error("Erro ao buscar situações:", resultadoSituacoes.error);
  } else {
    setSituacoes(resultadoSituacoes.data || []);
  }

  setCarregando(false);
}

    if (Number.isFinite(idContrato)) {
      buscarDados();
    } else {
      setContrato(null);
      setCarregando(false);
    }
  }, [idContrato]);

  useEffect(() => {
    async function buscarComentarios() {
      setCarregandoComentarios(true);

      const { data, error } = await supabase
        .from("comentario_fiscal")
        .select(`
          *,
          pessoa!fk_comentario_pessoa (nome)
        `)
        .eq("id_contrato", idContrato)
        .order("data_criacao", { ascending: false });

      if (error) {
        console.error("Erro ao buscar comentários:", error);
        setComentarios([]);
      } else {
        setComentarios((data || []) as ComentarioFiscal[]);
      }

      setCarregandoComentarios(false);
    }

    buscarComentarios();
  }, [idContrato]);

  function atualizarContrato<K extends keyof Contrato>(
    campo: K,
    valor: Contrato[K]
  ) {
    setContrato((atual) => (atual ? { ...atual, [campo]: valor } : atual));
  }

  function atualizarEmpresa(campo: keyof Empresa, valor: string) {
    setContrato((atual) =>
      atual
        ? {
            ...atual,
            empresa: {
              natureza_contrato: atual.empresa?.natureza_contrato ?? null,
              nome_contratada: atual.empresa?.nome_contratada ?? null,
              cnpj: atual.empresa?.cnpj ?? null,
              email: atual.empresa?.email ?? null,
              telefone: atual.empresa?.telefone ?? null,
              endereco: atual.empresa?.endereco ?? null,
              [campo]: valor,
            },
          }
        : atual
    );
  }

  function atualizarVerba(
    campo: keyof Verba,
    valor: string
  ) {
    setContrato((atual) =>
      atual
        ? {
            ...atual,
            verba: {
              descricao: atual.verba?.descricao ?? "",
              valor_disponivel: atual.verba?.valor_disponivel ?? null,
              valor_utilizado: atual.verba?.valor_utilizado ?? null,
              [campo]:
                campo === "descricao" ? valor : numeroOuNull(valor),
            },
          }
        : atual
    );
  }

  function atualizarProrrogacao(
    idProrrogacao: number,
    campo: "novo_prazo" | "novo_valor",
    valor: string
  ) {
    setContrato((atual) =>
      atual
        ? {
            ...atual,
            prorrogacao: (atual.prorrogacao || []).map((item) =>
              item.id_prorrogacao === idProrrogacao
                ? { ...item, [campo]: numeroOuNull(valor) }
                : item
            ),
          }
        : atual
    );
  }

  function atualizarPagamento(
    idPagamento: number,
    campo: "descricao" | "valor_pago",
    valor: string
  ) {
    setContrato((atual) =>
      atual
        ? {
            ...atual,
            pagamento: (atual.pagamento || []).map((item) =>
              item.id_pagamento === idPagamento
                ? {
                    ...item,
                    [campo]:
                      campo === "valor_pago" ? numeroOuNull(valor) : valor,
                  }
                : item
            ),
          }
        : atual
    );
  }

  async function resolverComentario(idComentario: number) {
    const confirmar = window.confirm(
      "Você confirma que a alteração solicitada foi realizada?"
    );
    if (!confirmar) return;

    setResolvendo(idComentario);
    const dataResolucao = new Date().toISOString();

    const { error } = await supabase
      .from("comentario_fiscal")
      .update({
        status: "Resolvido",
        data_resolucao: dataResolucao,
      })
      .eq("id_comentario", idComentario)
      .eq("id_contrato", idContrato);

    if (error) {
      console.error("Erro ao resolver comentário:", error);
      window.alert("Não foi possível atualizar o comentário.");
    } else {
      setComentarios((anteriores) =>
        anteriores.map((item) =>
          item.id_comentario === idComentario
            ? { ...item, status: "Resolvido", data_resolucao: dataResolucao }
            : item
        )
      );
      window.alert("Comentário marcado como resolvido!");
    }

    setResolvendo(null);
  }

  async function salvarAlteracoes() {
    if (!contrato) return;

    setSalvando(true);
    setMensagem("");

    try {
      const linkValido = (valor: string | null) =>
        !valor || valor.trim() === "" || /^https?:\/\//i.test(valor.trim());

      if (
        !linkValido(contrato.link_pasta_gestao) ||
        !linkValido(contrato.link_processo_eletronico) ||
        !linkValido(contrato.link_pregao_srp)
      ) {
        setMensagem("Os links devem começar com http:// ou https://.");
        return;
      }
      // Atualiza os dados da empresa vinculada ao contrato.
      if (contrato.empresa) {
        const { error } = await supabase
          .from("empresa")
          .update({
            natureza_contrato: textoOuNull(contrato.empresa.natureza_contrato),
            nome_contratada: textoOuNull(contrato.empresa.nome_contratada),
            cnpj: textoOuNull(contrato.empresa.cnpj),
            email: textoOuNull(contrato.empresa.email),
            telefone: textoOuNull(contrato.empresa.telefone),
            endereco: textoOuNull(contrato.empresa.endereco),
          })
          .eq("id_empresa", contrato.id_empresa);

        if (error) throw new Error(`Empresa: ${error.message}`);
      }

      // Atualiza os dados da verba vinculada ao contrato.
      if (contrato.verba) {
        const { error } = await supabase
          .from("verba")
          .update({
            descricao: contrato.verba.descricao,
            valor_disponivel: numeroOuNull(contrato.verba.valor_disponivel),
            valor_utilizado: numeroOuNull(contrato.verba.valor_utilizado),
          })
          .eq("id_verba", contrato.id_verba);

        if (error) throw new Error(`Verba: ${error.message}`);
      }

      // Atualiza os dados principais do contrato.
      const dadosContrato = {
        identificador_contrato: textoOuNull(contrato.identificador_contrato),
        objeto_contrato: textoOuNull(contrato.objeto_contrato),
        vigencia: numeroOuNull(contrato.vigencia),
        data_inicio: textoOuNull(contrato.data_inicio),
        data_fim: textoOuNull(contrato.data_fim),
        prorrogavel: contrato.prorrogavel,
        prazo_restante: numeroOuNull(contrato.prazo_restante),
        data_celebracao: textoOuNull(contrato.data_celebracao),
        representante_legal: textoOuNull(contrato.representante_legal),
        numero_processo_celebracao: textoOuNull(
          contrato.numero_processo_celebracao,
        ),
        nota_empenho: textoOuNull(contrato.nota_empenho),
        portaria_fiscalizacao: textoOuNull(contrato.portaria_fiscalizacao),
        fiscal_substituto: textoOuNull(contrato.fiscal_substituto),
        dados_licitacao: textoOuNull(contrato.dados_licitacao),
        processo_gestao: textoOuNull(contrato.processo_gestao),
        fonte_recurso: textoOuNull(contrato.fonte_recurso),
        natureza_despesa: textoOuNull(contrato.natureza_despesa),
        numero_evento: textoOuNull(contrato.numero_evento),
        link_pasta_gestao: textoOuNull(contrato.link_pasta_gestao),
        fiscal_titular: textoOuNull(contrato.fiscal_titular),
        situacao_gov: textoOuNull(contrato.situacao_gov),
        endereco_postal: textoOuNull(contrato.endereco_postal),
        valor_global: numeroOuNull(contrato.valor_global),
        uasg: textoOuNull(contrato.uasg),
        valor_mensal: numeroOuNull(contrato.valor_mensal),
        cpf_representante: textoOuNull(contrato.cpf_representante),
        conta_vinculada: textoOuNull(contrato.conta_vinculada),
        link_processo_eletronico: textoOuNull(
          contrato.link_processo_eletronico,
        ),
        gestor_titular: textoOuNull(contrato.gestor_titular),
        plano_interno: textoOuNull(contrato.plano_interno),
        rg_representante: textoOuNull(contrato.rg_representante),
        programa_trabalho: textoOuNull(contrato.programa_trabalho),
        gestor_substituto: textoOuNull(contrato.gestor_substituto),
        email_contato: textoOuNull(contrato.email_contato),
        link_pregao_srp: textoOuNull(contrato.link_pregao_srp),
        id_fiscal_titular: contrato.id_fiscal_titular,
        id_gestor_titular: contrato.id_gestor_titular,
        id_gestor_substituto: contrato.id_gestor_substituto,
        id_situacao_contrato: contrato.id_situacao_contrato,
      };

      const { error: erroContrato } = await supabase
        .from("contrato")
        .update(dadosContrato)
        .eq("id_contrato", idContrato);

      if (erroContrato) throw new Error(`Contrato: ${erroContrato.message}`);

      // Atualiza somente as prorrogações que já existem.
      for (const item of contrato.prorrogacao || []) {
        const { error } = await supabase
          .from("prorrogacao")
          .update({
            novo_prazo: numeroOuNull(item.novo_prazo),
            novo_valor: numeroOuNull(item.novo_valor),
          })
          .eq("id_prorrogacao", item.id_prorrogacao)
          .eq("id_contrato", idContrato);

        if (error) throw new Error(`Prorrogação: ${error.message}`);
      }

      // Atualiza somente os pagamentos que já existem.
      for (const item of contrato.pagamento || []) {
        const { error } = await supabase
          .from("pagamento")
          .update({
            descricao: textoOuNull(item.descricao),
            valor_pago: numeroOuNull(item.valor_pago),
          })
          .eq("id_pagamento", item.id_pagamento)
          .eq("id_contrato", idContrato);

        if (error) throw new Error(`Pagamento: ${error.message}`);
      }

      // Atualiza a situação exibida localmente após o salvamento.
      const situacaoSelecionada = situacoes.find(
        (item) => item.id_situacao_contrato === contrato.id_situacao_contrato,
      );

      setContrato((atual) =>
        atual
          ? {
              ...atual,
              situacao_contrato: situacaoSelecionada
                ? { situacao: situacaoSelecionada.situacao }
                : null,
            }
          : atual,
      );

      setMensagem("Alterações salvas com sucesso!");
    } catch {
      console.error("Falha ao salvar as alterações do contrato.");
      setMensagem(
        "Não foi possível salvar as alterações. Verifique os dados informados e tente novamente.",
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <main className={styles.containerNaoEncontrado}>
        <p className={styles.mensagemCarregando}>Carregando contrato...</p>
      </main>
    );
  }

  if (!contrato) {
    return (
      <main className={styles.containerNaoEncontrado}>
        <h2>Contrato não encontrado</h2>
        <Link href="/contratos">Voltar para a lista</Link>
      </main>
    );
  }

  const opcoesFiscais = [
    { value: "", label: "Selecione um fiscal" },
    ...fiscais.map((pessoa) => ({
      value: String(pessoa.id_pessoa),
      label: pessoa.nome,
    })),
  ];

  const opcoesGestores = [
    { value: "", label: "Selecione um gestor" },
    ...gestores.map((pessoa) => ({
      value: String(pessoa.id_pessoa),
      label: pessoa.nome,
    })),
  ];

  const opcoesSituacoes = [
    { value: "", label: "Selecione uma situação" },
    ...situacoes.map((situacao) => ({
      value: String(situacao.id_situacao_contrato),
      label: situacao.situacao,
    })),
  ];

  function selecionarFiscal(valor: string) {
    const pessoa = fiscais.find((item) => String(item.id_pessoa) === valor);
    setContrato((atual) =>
      atual
        ? {
            ...atual,
            id_fiscal_titular: valor ? Number(valor) : null,
            fiscal_titular: pessoa?.nome || null,
          }
        : atual
    );
  }

  function selecionarGestor(valor: string, tipo: "titular" | "substituto") {
    const pessoa = gestores.find((item) => String(item.id_pessoa) === valor);
    setContrato((atual) =>
      atual
        ? tipo === "titular"
          ? {
              ...atual,
              id_gestor_titular: valor ? Number(valor) : null,
              gestor_titular: pessoa?.nome || null,
            }
          : {
              ...atual,
              id_gestor_substituto: valor ? Number(valor) : null,
              gestor_substituto: pessoa?.nome || null,
            }
        : atual
    );
  }

  return (
    <main className={styles.container}>
      <div className={styles.cabecalho}>
        <Link href="/inicial" className={styles.botaoVoltar}>
          <ArrowLeftIcon size={20} />
        </Link>

        <div className={styles.areaTitulo}>
          <h2>Editar Contrato</h2>
          <h4 className={styles.subtitulo}>
            Altere as informações e salve as modificações
          </h4>
        </div>
      </div>

      <div className={styles.gradeCartoes}>
        <Cartao titulo="Identificação do Contrato" icone={<FileTextIcon size={25} />} larguraTotal>
          <div className={styles.grupoCampos}>
            <Campo label="Objeto do Contrato" value={contrato.objeto_contrato} onChange={(v) => atualizarContrato("objeto_contrato", v)} />
            <Campo label="Identificador do Contrato" value={contrato.identificador_contrato} onChange={(v) => atualizarContrato("identificador_contrato", v)} />
            <Campo label="Vigência" type="number" value={contrato.vigencia} onChange={(v) => atualizarContrato("vigencia", numeroOuNull(v))} />
            <Campo label="Data de Início" type="date" value={contrato.data_inicio} onChange={(v) => atualizarContrato("data_inicio", v || null)} />
            <Campo label="Data de Fim" type="date" value={contrato.data_fim} onChange={(v) => atualizarContrato("data_fim", v || null)} />
            <Campo
              label="Prorrogável"
              value={contrato.prorrogavel}
              options={[
                { value: "true", label: "Sim" },
                { value: "false", label: "Não" },
              ]}
              onChange={(v) => atualizarContrato("prorrogavel", v === "true")}
            />
            <Campo label="Prazo Restante" type="number" value={contrato.prazo_restante} onChange={(v) => atualizarContrato("prazo_restante", numeroOuNull(v))} />
            <Campo label="Data de Celebração" type="date" value={contrato.data_celebracao} onChange={(v) => atualizarContrato("data_celebracao", v || null)} />
            <Campo label="Representante Legal" value={contrato.representante_legal} onChange={(v) => atualizarContrato("representante_legal", v)} />
          </div>
        </Cartao>

        <Cartao titulo="Empresa" icone={<BriefcaseIcon size={25} />}>
          <div className={styles.grupoCampos}>
            <Campo label="Razão Social" value={contrato.empresa?.natureza_contrato} onChange={(v) => atualizarEmpresa("natureza_contrato", v)} />
            <Campo label="Nome Fantasia" value={contrato.empresa?.nome_contratada} onChange={(v) => atualizarEmpresa("nome_contratada", v)} />
            <Campo label="CNPJ" value={contrato.empresa?.cnpj} onChange={(v) => atualizarEmpresa("cnpj", v)} />
            <Campo label="E-mail" type="email" value={contrato.empresa?.email} onChange={(v) => atualizarEmpresa("email", v)} />
            <Campo label="Telefone" value={contrato.empresa?.telefone} onChange={(v) => atualizarEmpresa("telefone", v)} />
            <Campo label="Endereço" value={contrato.empresa?.endereco} onChange={(v) => atualizarEmpresa("endereco", v)} />
          </div>
        </Cartao>

        <Cartao titulo="Classificação" icone={<BriefcaseIcon size={25} />}>
          <div className={styles.grupoCampos}>
 
            <Campo
              label="Situação do Contrato"
              value={contrato.id_situacao_contrato}
              options={opcoesSituacoes}
              onChange={(v) => atualizarContrato("id_situacao_contrato", v ? Number(v) : null)}
            />
            <Campo label="Situação no Gov" value={contrato.situacao_gov} onChange={(v) => atualizarContrato("situacao_gov", v)} />
          </div>
        </Cartao>

        <Cartao titulo="Processos e Documentos" icone={<LinkIcon size={25} />} larguraTotal>
          <div className={styles.grupoCampos}>
            <Campo label="Nº Processo de Celebração" value={contrato.numero_processo_celebracao} onChange={(v) => atualizarContrato("numero_processo_celebracao", v)} />
            <Campo label="Nota de Empenho" value={contrato.nota_empenho} onChange={(v) => atualizarContrato("nota_empenho", v)} />
            <Campo label="Dados da Licitação" value={contrato.dados_licitacao} onChange={(v) => atualizarContrato("dados_licitacao", v)} />
            <Campo label="Processo de Gestão" value={contrato.processo_gestao} onChange={(v) => atualizarContrato("processo_gestao", v)} />
            <Campo label="Portaria de Fiscalização" value={contrato.portaria_fiscalizacao} onChange={(v) => atualizarContrato("portaria_fiscalizacao", v)} />
            <Campo label="Link da Pasta de Gestão" type="url" value={contrato.link_pasta_gestao} onChange={(v) => atualizarContrato("link_pasta_gestao", v)} />
            <Campo label="Link do Processo Eletrônico" type="url" value={contrato.link_processo_eletronico} onChange={(v) => atualizarContrato("link_processo_eletronico", v)} />
            <Campo label="Link do Pregão SRP" type="url" value={contrato.link_pregao_srp} onChange={(v) => atualizarContrato("link_pregao_srp", v)} />
          </div>
        </Cartao>

        <Cartao titulo="Fiscalização e Gestão" icone={<UserIcon size={25} />}>
          <div className={styles.grupoCampos}>
            <Campo label="Fiscal Titular" value={contrato.id_fiscal_titular} options={opcoesFiscais} onChange={selecionarFiscal} />
            <Campo label="Fiscal Substituto" value={contrato.fiscal_substituto} onChange={(v) => atualizarContrato("fiscal_substituto", v)} />
            <Campo label="Gestor Titular" value={contrato.id_gestor_titular} options={opcoesGestores} onChange={(v) => selecionarGestor(v, "titular")} />
            <Campo label="Gestor Substituto" value={contrato.id_gestor_substituto} options={opcoesGestores} onChange={(v) => selecionarGestor(v, "substituto")} />
          </div>
        </Cartao>

        <Cartao titulo="Valores e Orçamento" icone={<CurrencyDollarIcon size={25} />}>
          <div className={styles.grupoCampos}>
            <Campo label="Valor Global" type="number" value={contrato.valor_global} onChange={(v) => atualizarContrato("valor_global", numeroOuNull(v))} />
            <Campo label="Valor Mensal" type="number" value={contrato.valor_mensal} onChange={(v) => atualizarContrato("valor_mensal", numeroOuNull(v))} />
            <Campo label="Fonte de Recurso" value={contrato.fonte_recurso} onChange={(v) => atualizarContrato("fonte_recurso", v)} />
            <Campo label="Natureza da Despesa" value={contrato.natureza_despesa} onChange={(v) => atualizarContrato("natureza_despesa", v)} />
            <Campo label="Número do Evento" value={contrato.numero_evento} onChange={(v) => atualizarContrato("numero_evento", v)} />
            <Campo label="UASG" value={contrato.uasg} onChange={(v) => atualizarContrato("uasg", v)} />
            <Campo label="Plano Interno" value={contrato.plano_interno} onChange={(v) => atualizarContrato("plano_interno", v)} />
            <Campo label="Programa de Trabalho" value={contrato.programa_trabalho} onChange={(v) => atualizarContrato("programa_trabalho", v)} />
            <Campo label="Conta Vinculada" value={contrato.conta_vinculada} onChange={(v) => atualizarContrato("conta_vinculada", v)} />
          </div>
        </Cartao>

        <Cartao titulo="Verba" icone={<CurrencyDollarIcon size={25} />}>
          <div className={styles.grupoCampos}>
            <Campo label="Descrição" value={contrato.verba?.descricao} onChange={(v) => atualizarVerba("descricao", v)} />
            <Campo label="Valor Disponível" type="number" value={contrato.verba?.valor_disponivel} onChange={(v) => atualizarVerba("valor_disponivel", v)} />
            <Campo label="Valor Utilizado" type="number" value={contrato.verba?.valor_utilizado} onChange={(v) => atualizarVerba("valor_utilizado", v)} />
          </div>
        </Cartao>

        <Cartao titulo="Representante Legal" icone={<UserIcon size={25} />}>
          <div className={styles.grupoCampos}>
            <Campo label="Representante Legal" value={contrato.representante_legal} onChange={(v) => atualizarContrato("representante_legal", v)} />
            <Campo label="CPF" value={contrato.cpf_representante} onChange={(v) => atualizarContrato("cpf_representante", v)} />
            <Campo label="RG" value={contrato.rg_representante} onChange={(v) => atualizarContrato("rg_representante", v)} />
            <Campo label="E-mail" type="email" value={contrato.email_contato} onChange={(v) => atualizarContrato("email_contato", v)} />
            <Campo label="Endereço Postal" value={contrato.endereco_postal} onChange={(v) => atualizarContrato("endereco_postal", v)} />
          </div>
        </Cartao>

        <Cartao titulo="Prorrogações" icone={<FileTextIcon size={25} />} larguraTotal>
          <div className={styles.grupoCampos}>
            {contrato.prorrogacao?.length ? (
              contrato.prorrogacao.map((item) => (
                <React.Fragment key={item.id_prorrogacao}>
                  <Campo label="Novo Prazo" type="number" value={item.novo_prazo} onChange={(v) => atualizarProrrogacao(item.id_prorrogacao, "novo_prazo", v)} />
                  <Campo label="Novo Valor" type="number" value={item.novo_valor} onChange={(v) => atualizarProrrogacao(item.id_prorrogacao, "novo_valor", v)} />
                </React.Fragment>
              ))
            ) : (
              <p>Nenhuma prorrogação cadastrada.</p>
            )}
          </div>
        </Cartao>

        <Cartao titulo="Pagamentos" icone={<CurrencyDollarIcon size={25} />} larguraTotal>
          <div className={styles.grupoCampos}>
            {contrato.pagamento?.length ? (
              contrato.pagamento.map((item) => (
                <React.Fragment key={item.id_pagamento}>
                  <Campo label="Descrição" value={item.descricao} onChange={(v) => atualizarPagamento(item.id_pagamento, "descricao", v)} />
                  <Campo label="Valor Pago" type="number" value={item.valor_pago} onChange={(v) => atualizarPagamento(item.id_pagamento, "valor_pago", v)} />
                </React.Fragment>
              ))
            ) : (
              <p>Nenhum pagamento cadastrado.</p>
            )}
          </div>
        </Cartao>

        <Cartao titulo="Notificações" icone={<FileTextIcon size={25} />} larguraTotal>
          <div className={styles.grupoCampos}>
            {contrato.notificacao?.length ? (
              contrato.notificacao.map((item) => (
                <React.Fragment key={item.id_notificacao}>
                  <Campo label="Tipo de Notificação" value={item.tipo_notificacao?.tipo} disabled />
                  <Campo label="Título" value={item.titulo} disabled />
                  <Campo label="Descrição" value={item.descricao} disabled />
                  <Campo label="Tempo de Envio" value={item.tempo_envio} disabled />
                  <Campo label="Data de Criação" value={item.data_criacao} disabled />
                </React.Fragment>
              ))
            ) : (
              <p>Nenhuma notificação cadastrada.</p>
            )}
          </div>
        </Cartao>

        <Cartao titulo="Comentários e solicitações dos fiscais" icone={<FileTextIcon size={25} />} larguraTotal>
          {carregandoComentarios ? (
            <p>Carregando comentários...</p>
          ) : comentarios.length > 0 ? (
            <div className={styles.listaComentarios}>
              {comentarios.map((item) => (
                <div key={item.id_comentario} className={styles.cardComentario}>
                  <div className={styles.topoComentario}>
                    <strong>Solicitação #{item.id_comentario}</strong>
                    <span className={item.status === "Resolvido" ? styles.statusResolvido : styles.statusPendente}>
                      {item.status}
                    </span>
                  </div>
                  <p className={styles.textoComentario}>{item.comentario}</p>
                  <div className={styles.informacoesComentario}>
                    <span>Fiscal: {item.pessoa?.nome || "Nome não disponível"}</span>
                    <span>Enviado em: {new Date(item.data_criacao).toLocaleString("pt-BR")}</span>
                  </div>
                  {item.status === "Resolvido" && item.data_resolucao && (
                    <p className={styles.dataResolucao}>
                      Resolvido em: {new Date(item.data_resolucao).toLocaleString("pt-BR")}
                    </p>
                  )}
                  {item.status !== "Resolvido" && (
                    <button
                      type="button"
                      className={styles.botaoResolver}
                      onClick={() => resolverComentario(item.id_comentario)}
                      disabled={resolvendo === item.id_comentario}
                    >
                      {resolvendo === item.id_comentario ? "Confirmando..." : "Confirmar como resolvido"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p>Nenhum comentário registrado para este contrato.</p>
          )}
        </Cartao>

        {mensagem && <p role="status">{mensagem}</p>}

        <button
          type="button"
          className={styles.botaoSalvar}
          onClick={salvarAlteracoes}
          disabled={salvando}
        >
          {salvando ? "Salvando..." : "Salvar Alterações"}
        </button>
      </div>
    </main>
  );
}
