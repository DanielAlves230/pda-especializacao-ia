# DECISAO-ESCOPO.md

## O server

- **Projeto e domínio do catálogo (semana 2):** Controle de Estoque da Papelaria (domínio 7, próprio).
- **Que dado ou sistema ele toca:** um arquivo só, o `estoque.json` que o `main.py` da papelaria grava.
- **Escopo em que conecto:** `local`. O caminho do estoque só existe na minha máquina, e nenhum outro projeto precisa dele.

## Tool 1: `consultar_estoque`

- **Recebe:** `busca` (parte do nome, opcional) e `apenas_estoque_baixo` (sim ou não).
- **Devolve:** nome, preço, quantidade e se o estoque está baixo (menos de 5, a mesma regra do app). Também informa a posição, o preço e a quantidade de cadastros com nome fora do padrão, sem mostrar o nome.
- **Precisa poder:**
  1. Ler o `estoque.json`.
- **Não pode, mesmo que fosse prático:**
  1. Cadastrar, alterar ou apagar produto. Isso continua no app, feito por uma pessoa.
  2. Abrir outro arquivo, mesmo que o modelo peça.
  3. Devolver texto livre vindo do cadastro, como um nome com frase longa, `|`, `:` ou quebra de linha.
  4. Receber ou devolver texto sem limite de tamanho.
  5. Mostrar ao modelo o caminho do arquivo ou o detalhe de um erro.
  6. Rodar comando ou acessar a internet.
- **Como o código garante:**

| limite | onde está |
|---|---|
| Não grava, não roda comando, não usa rede | `src/` só importa `readFile`; um teste falha se aparecer função de escrita, `child_process` ou rede |
| Só abre um arquivo | o caminho vem da variável `ESTOQUE_ARQUIVO`, definida ao conectar; a tool não tem parâmetro de caminho |
| Entrada curta e sem caracteres estranhos | `textoCurto` em `src/estoque.ts`: até 60 caracteres, com lista de permitidos |
| Nome suspeito não chega ao modelo | `nomeConfiavel` aplica a mesma regra na saída |
| Nome não se mistura com número | a resposta é JSON, com um campo para cada dado |
| Resposta limitada | no máximo 50 produtos, com o total informado |
| Erro sem detalhe | o `catch` em `src/index.ts` devolve `isError` com mensagem fixa |

O limite vale para esta tool. O Claude Code tem ferramentas próprias de arquivo e terminal, e quem controla essas é a permissão que eu aprovo na sessão.

## Texto de terceiros

- **A tool devolve texto escrito por outra pessoa?** Sim, o nome do produto, digitado por quem cadastra.
- **Se esse texto trouxesse uma ordem escondida, o que o agente conseguiria fazer?** Por esta tool, nada além de ler o estoque. O risco é ele dar uma resposta errada ("não precisa repor") ou usar outras ferramentas da sessão, como o terminal. Por isso o nome é filtrado e eu não aprovo ação que não pedi.
- **A saída vai para algo que executa (HTML, SQL, terminal)?** Não. Vai só para a conversa.

## Parágrafo para o dono do negócio

Demos ao assistente de IA uma ferramenta para consultar o estoque da papelaria. Com ela, dá para perguntar "o que está acabando?" ou "quanto custa o caderno?" e receber a resposta na hora, sem abrir o programa. O assistente só consegue olhar: por essa ferramenta, ele não muda preço, não dá baixa em produto e não apaga nada, mesmo que alguém tente enganá-lo. Se um produto estiver com o nome estranho no cadastro, ele avisa em vez de confiar no que está escrito. Antes de uma compra grande, ainda vale conferir a prateleira.

## Qual risco ameaça mais este projeto

Prompt injection indireta. O nome do produto é um campo livre que qualquer pessoa com acesso ao cadastro preenche, e é justamente esse texto que o assistente lê para responder. O prejuízo seria concreto: vender o que não existe ou deixar de repor o que acabou. Output handling pesa menos, porque a resposta não vira página nem comando. Supply chain existe, mas o server usa só duas bibliotecas ao rodar, o SDK oficial e o `zod`.
