// Server stdio: stdout é o canal do protocolo. Para depurar, use console.error.
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import { carregarEstoque, consultar } from "./estoque.js";

const arquivo = process.env.ESTOQUE_ARQUIVO;
if (!arquivo) {
  console.error("Defina ESTOQUE_ARQUIVO com o caminho do estoque.json da papelaria.");
  process.exit(1);
}

const server = new McpServer({ name: "mcp-estoque-papelaria", version: "0.1.0" });

server.registerTool(
  "consultar_estoque",
  {
    description:
      "Consulta o estoque da papelaria: nome, preço e quantidade de cada produto. " +
      "Use quando a pessoa perguntar se tem um produto, quanto custa, quantos restam " +
      "ou o que precisa ser reposto. Só lê: não cadastra, altera nem apaga.",
    inputSchema: z.object({
      busca: z.string().default("").describe("Parte do nome do produto. Ex.: caderno."),
      apenas_estoque_baixo: z
        .boolean()
        .default(false)
        .describe("true para trazer só produtos com menos de 5 unidades."),
    }),
  },
  async ({ busca, apenas_estoque_baixo }) => {
    const produtos = await carregarEstoque(arquivo);
    return { content: [{ type: "text", text: consultar(produtos, busca, apenas_estoque_baixo) }] };
  },
);

await server.connect(new StdioServerTransport());
