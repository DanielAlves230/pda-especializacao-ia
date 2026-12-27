import { readFile } from "node:fs/promises";

export const ESTOQUE_MINIMO = 5; // mesma regra do main.py da papelaria

export interface Produto {
  nome: string;
  preco: number;
  quantidade: number;
}

export async function carregarEstoque(caminho: string): Promise<Produto[]> {
  return JSON.parse(await readFile(caminho, "utf8"));
}

export function consultar(produtos: Produto[], busca: string, apenasBaixo: boolean): string {
  const encontrados = produtos.filter(
    (p) =>
      p.nome.toLowerCase().includes(busca.toLowerCase()) &&
      (!apenasBaixo || p.quantidade < ESTOQUE_MINIMO),
  );
  if (encontrados.length === 0) return `Nenhum produto encontrado para "${busca}".`;
  return encontrados
    .map((p) => `${p.nome} | R$ ${p.preco.toFixed(2)} | ${p.quantidade} unidade(s)`)
    .join("\n");
}
