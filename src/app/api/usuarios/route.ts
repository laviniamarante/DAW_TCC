
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { validarSenha } from "@/lib/validarSenha";

async function verificarGestor(req: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  const secretKey = process.env.SUPABASE_SECRET_KEY!;

  const token = req.headers
    .get("Authorization")
    ?.replace("Bearer ", "");

  if (!token) {
    return {
      erro: NextResponse.json(
        { erro: "Usuário não autenticado." },
        { status: 401 }
      ),
    };
  }

  const supabaseAuth = createClient(supabaseUrl, publicKey);

  const { data: autenticado, error: erroAuth } =
    await supabaseAuth.auth.getUser(token);

  if (erroAuth || !autenticado.user) {
    return {
      erro: NextResponse.json(
        { erro: "Sessão inválida." },
        { status: 401 }
      ),
    };
  }

  const supabaseAdmin = createClient(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: gestor, error: erroGestor } = await supabaseAdmin
    .from("pessoa")
    .select("perfil, ativo")
    .eq("id_auth", autenticado.user.id)
    .single();

  const perfil = gestor?.perfil?.trim().toLowerCase();

  if (erroGestor || perfil !== "gestor" || gestor.ativo !== true) {
    return {
      erro: NextResponse.json(
        { erro: "Apenas gestores ativos podem realizar esta ação." },
        { status: 403 }
      ),
    };
  }

  return { supabaseAdmin };
}

export async function GET(req: Request) {
  try {
    const resultado = await verificarGestor(req);

    if ("erro" in resultado) return resultado.erro;

    const { data: usuarios, error } = await resultado.supabaseAdmin
      .from("pessoa")
      .select("id_pessoa, nome, email, perfil, ativo")
      .in("perfil", ["fiscal", "diretor"])
      .order("nome");

    if (error) {
      return NextResponse.json(
        { erro: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(usuarios);
  } catch {
    return NextResponse.json(
      { erro: "Erro interno ao buscar usuários." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const resultado = await verificarGestor(req);

    if ("erro" in resultado) return resultado.erro;

       const { nome, email, senha, perfil } = await req.json();

    if (
      typeof nome !== "string" ||
      typeof email !== "string" ||
      typeof senha !== "string" ||
      !nome.trim() ||
      !email.trim() ||
      !["fiscal", "diretor"].includes(perfil)
    ) {
      return NextResponse.json(
        { erro: "Dados inválidos para cadastro." },
        { status: 400 }
      );
    }

    const pendenciasSenha = validarSenha(senha);

    if (pendenciasSenha.length > 0) {
      return NextResponse.json(
        {
          erro: `A senha não atende à política: ${pendenciasSenha.join(", ")}.`,
        },
        { status: 400 }
      );
    }
    const { data: novoAuth, error: erroCadastro } =
      await resultado.supabaseAdmin.auth.admin.createUser({
        email: email.trim(),
        password: senha,
      });

    if (erroCadastro || !novoAuth.user) {
      return NextResponse.json(
        { erro: erroCadastro?.message || "Erro ao criar usuário." },
        { status: 400 }
      );
    }

    const { error: erroPessoa } = await resultado.supabaseAdmin
      .from("pessoa")
      .insert({
        nome: nome.trim(),
        email: email.trim(),
        perfil,
        id_auth: novoAuth.user.id,
      });

    if (erroPessoa) {
      await resultado.supabaseAdmin.auth.admin.deleteUser(
        novoAuth.user.id
      );

      return NextResponse.json(
        { erro: erroPessoa.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { mensagem: "Fiscal cadastrado com sucesso!" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { erro: "Erro interno ao cadastrar usuário." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const resultado = await verificarGestor(req);

    if ("erro" in resultado) return resultado.erro;

    const { id_pessoa, ativo } = await req.json();

    if (
      !Number.isInteger(id_pessoa) ||
      typeof ativo !== "boolean"
    ) {
      return NextResponse.json(
        { erro: "Dados inválidos para alteração." },
        { status: 400 }
      );
    }

    const { data: usuario, error } = await resultado.supabaseAdmin
      .from("pessoa")
      .update({ ativo })
      .eq("id_pessoa", id_pessoa)
      .in("perfil", ["fiscal", "diretor"])
      .select("id_pessoa, nome, email, perfil, ativo")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { erro: error.message },
        { status: 400 }
      );
    }

    if (!usuario) {
      return NextResponse.json(
        { erro: "Usuário não encontrado ou perfil não permitido." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mensagem: ativo
        ? "Usuário ativado com sucesso!"
        : "Usuário inativado com sucesso!",
      usuario,
    });
  } catch {
    return NextResponse.json(
      { erro: "Erro interno ao alterar usuário." },
      { status: 500 }
    );
  }
}
