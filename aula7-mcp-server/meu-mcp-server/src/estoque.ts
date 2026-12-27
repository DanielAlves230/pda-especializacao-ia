import { readFile } from "node:fs/promises";
import * as z from "zod/v4";

export const ESTOQUE_MINIMO = 5; // mesma regra do main.py da papelaria
export const TAMANHO_MAXIMO = 60;
export const MAXIMO_DE_PRODUTOS = 50;

// Allow-list: letras, números, espaço e a pontuação comum em nome de produto.
// Ficam de fora "|", ":", quebra de linha, "<" e aspas, usados para imitar dados ou ordens.
const TEXTO_PERMITIDO = /^[\p{L}\p{M}\p{N} .,'()\/+\-&%ºª°]*$/u;

export const textoCurto = z.string().max(TAMANHO_MAXIMO).regex(TEXTO_PERMITIDO);

const arquivoDeEstoque = z.array(
  z.object({
    nome: z.string(),
    preco: z.number().nonnegative(),
    quantidade: z.number().int().nonnegative(),
  }),
);

export type Produto = z.infer<typeof arquivoDeEstoque>[number];

export async function carregarEstoque(caminho: string): Promise<Produto[]> {
  return arquivoDeEstoque.parse(JSON.parse(await readFile(caminho, "utf8")));
}

function nomeConfiavel(nome: string): boolean {
  return nome.trim() !== "" && textoCurto.safeParse(nome).success;
}

// "lapis" encontra "Lápis".
function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function consultar(produtos: Produto[], busca: string, apenasBaixo: boolean) {
  const termo = normalizar(busca);
  const confiaveis = produtos.filter((p) => nomeConfiavel(p.nome));
  const encontrados = confiaveis.filter(
    (p) =>
      normalizar(p.nome).includes(termo) && (!apenasBaixo || p.quantidade < ESTOQUE_MINIMO),
  );

  return {
    total_encontrado: encontrados.length,
    produtos: encontrados.slice(0, MAXIMO_DE_PRODUTOS).map(({ nome, preco, quantidade }) => ({
      nome,
      preco_reais: preco,
      quantidade,
      estoque_baixo: quantidade < ESTOQUE_MINIMO,
    })),
    // O nome recusado nunca sai daqui: só a posição, para a pessoa achar e corrigir.
    cadastros_com_nome_invalido: produtos.flatMap((p, i) =>
      nomeConfiavel(p.nome)
        ? []
        : [{ posicao_no_arquivo: i + 1, preco_reais: p.preco, quantidade: p.quantidade }],
    ).slice(0, MAXIMO_DE_PRODUTOS),
  };
}
