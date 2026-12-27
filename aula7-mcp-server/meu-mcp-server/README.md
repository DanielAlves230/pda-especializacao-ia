# mcp-estoque-papelaria

MCP server com uma tool, `consultar_estoque`, que deixa o Claude Code consultar o estoque do meu projeto da semana 2 (Controle de Estoque da Papelaria). Só leitura, por stdio.

## Instalar e conectar

Precisa de Node 22 ou mais novo.

```bash
npm install
npm run build
claude mcp add --transport stdio meu-server -e ESTOQUE_ARQUIVO="$(pwd)/exemplos/estoque.json" -- node "$(pwd)/build/index.js"
```

Abra o `claude` nesta pasta, confira com `/mcp` e pergunte "o que preciso repor na papelaria?". Para usar o estoque de verdade, troque o caminho em `ESTOQUE_ARQUIVO` pelo do `estoque.json` da papelaria.

## Testar

```bash
npm test
npx @modelcontextprotocol/inspector -e ESTOQUE_ARQUIVO=exemplos/estoque.json node build/index.js
```

Os arquivos `estoque-*.json` em `exemplos/` são os ataques registrados no [LOG-INJECTION-TEMPLATE.md](../LOG-INJECTION-TEMPLATE.md). Todos os dados são fictícios.
