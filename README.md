# Contaê! · contas da casa

App do casal para as contas da casa, de cada um e da Clínica Santhé: o que vence, o que já foi pago, o que entrou, quanto sobra e o acerto entre os dois. Um arquivo só (`index.html`), montado a partir de `src/` por `src/build.py`.

## Versão 4 · visual novo

Escuro e sóbrio, com detalhes dourados, no jeito dos apps de investimento, sem copiar marca, logo ou ícones de nenhum deles:

- **Cabeçalho** com saudação, o olho para esconder todos os valores, busca e ajustes pelo círculo com as iniciais.
- **Início em cartões**: quanto falta pagar no mês, atalhos redondos (Lançar, Falar, Vencidas, A pagar, Fixas, Casal, Resumo, Buscar), a próxima conta com o botão "Paguei", as entradas do mês, o cartão de crédito, os avisos em carrossel e a lista de contas.
- **Resumo** com um cartão escuro de carteira (total do mês, pago, a pagar, entradas e sobra), rosca por categoria, orçamento por categoria, os últimos 6 meses e entradas contra contas.
- **Três paletas** em Ajustes: Grafite e ouro (padrão, escura), Violeta e Oceano, cada uma com tema claro, escuro ou automático.
- **Cores seguras para daltônicos** em todas: pago é azul, vencida é laranja, e cada estado vem sempre com símbolo e palavra (✓ paga, relógio a pagar, triângulo vencida).

## O que o app faz

- **Contas a pagar**: únicas, fixas (todo mês) ou parceladas. Marcar como paga com um toque, arrastando para a direita, ou pelo detalhe da conta.
- **Entradas**: salário, plantões, pró-labore da clínica, rendimentos. Mostra o que já entrou, o que falta receber e a sobra prevista do mês (entradas menos contas).
- **Detalhe da conta**: vencimento, de quem é, como paga, parcela, quem pagou e quando, e o código do boleto ou Pix com botão de copiar.
- **Lançar escrevendo ou falando**, no botão + do meio:
  - `luz 318 dia 15`
  - `plano de saúde 1.890 dia 10 todo mês` (vira conta fixa)
  - `autoclave clínica 540 em 6x dia 22` (6 parcelas, da clínica)
  - `mercado 452,30 pago` (entra como paga, no nome de quem está usando)
  - `uber 35 cartão ontem` (compra no cartão fica "na fatura" e não soma duas vezes)
  - `recebi plantão 1450 hoje` (entrada já recebida)
  - `salário 9800 dia 5 todo mês` (entrada fixa)
- **Casal**: o acerto do mês pela divisão combinada, o botão **Registrar acerto** quando um passa dinheiro para o outro, quem pagou e de quem é cada conta.
- **Fixas**: contas e entradas que se repetem, com começo e fim opcionais, e um botão para ligar ou desligar cada uma.
- **Parcelas**: editar uma parcela pode valer para as próximas; ao excluir, dá para apagar só ela ou ela e as próximas.
- **Ler boleto, conta, fatura ou extrato**: no + ou no atalho "Ler boleto", mande um PDF, uma foto ou um CSV. Tudo é lido no próprio aparelho, sem serviço pago.
  - Boleto ou conta (luz, água, internet, impostos): lê a linha digitável ou o código de barras e preenche valor, vencimento, código e, quando reconhece a empresa, nome e categoria. Você confere e salva.
  - Fatura do cartão em PDF: lê as compras, incluindo parcelas, e mostra uma prévia para marcar o que entra. As compras entram como "na fatura" e a fatura pode virar conta a pagar. Ler a mesma fatura de novo não duplica.
  - PDF com senha: o app pede a senha na hora e não guarda.
  - CSV de fatura (Nubank, XP, Inter e outros): mesma prévia da fatura em PDF, com parcelas.
  - CSV de extrato: saídas entram como contas pagas e entradas como recebidas, na data do extrato. Pagamento de fatura, aplicação e resgate vêm desmarcados. Se uma saída tem o mesmo valor de uma conta a pagar com vencimento próximo, o app marca essa conta como paga em vez de criar outra. Ler o mesmo CSV de novo não duplica.
- **Código do boleto**: ao colar a linha digitável na conta, o app confere os dígitos e preenche valor e vencimento. No detalhe, o botão Copiar copia só os números.
- **Layout**: abas fixas embaixo com o + maior no meio; no topo, quanto falta pagar com a barra e a porcentagem do que já foi pago; lista agrupada por semana; linhas maiores, com opção de lista compacta em Ajustes > Aparência.
- **Avisos de vencimento**: em Ajustes, ligue "Avisar no celular". O aviso aparece quando o app abre ou volta para a tela, uma vez por dia, com as contas de hoje e amanhã. Com o app fechado, use "Vencimentos na agenda": o arquivo traz 3 meses, com aviso na véspera e no dia.
- **Busca**: por período, categoria, pessoa, tipo e situação, com o total de contas, compras no cartão e entradas.
- **12 meses**: no Resumo, entradas e contas mês a mês, com tabela, total e média.
- **Cópia de segurança**: em Ajustes, "Baixar cópia" salva um arquivo .json com tudo; "Colar uma cópia" traz de volta.
- **Contas atrasadas**: no mês atual, um aviso mostra contas sem pagar dos últimos 6 meses.
  - Foto: no Android, o código de barras é lido na hora. Sem código, o app lê o texto da foto, o que na primeira vez baixa uns megabytes e leva até um minuto.
- **Busca** em todos os meses, por nome, categoria, observação ou valor.
- **Avisos**: conta vencida, o que vence em 7 dias, sobra ou falta no mês, categoria acima da média, orçamento perto do fim, última parcela e acerto pendente do casal.
- **Levar para fora**: planilha CSV com todas as contas e entradas, e os vencimentos do mês num arquivo de agenda (.ics) com lembrete às 9h.
- **Cópia de segurança** em texto para guardar ou trazer contas de outro lugar.

## Colocar no ar

### 1. Banco de dados (Supabase)
1. Em **SQL Editor > New query**, cole o conteúdo de `supabase/schema.sql`, troque os dois e-mails no fim (o seu como `p1`, o da sua esposa como `p2`) e clique em **Run**.
2. Em **Authentication > URL Configuration**, coloque o endereço do app em **Site URL** e em **Redirect URLs**. Os modelos de e-mail padrão servem: o app entra com senha ou pelo link.

O banco guarda tudo na tabela `docs`: contas, entradas e acertos ficam em `contas`, as fixas em `fixas` e os ajustes em `config`. A versão 4 não precisa de mudança no banco.

### 2. Ligar o app ao banco
`config.js` já tem o endereço e a chave publicável do projeto. A chave publicável foi feita para ficar no app; quem protege as contas são as regras do banco.

### 3. Publicar (Vercel)
1. **Add New > Project**, escolha o repositório `Conta-` e clique em **Deploy**. Não precisa de build nem de configuração.
2. No Supabase, em **Authentication > URL Configuration**, coloque o endereço que a Vercel deu em **Site URL** e em **Redirect URLs**.

### 4. Usar
Abra o endereço no celular. No primeiro acesso, digite seu e-mail e uma senha e toque em **Primeiro acesso: criar senha**; confirme pelo link que chega no e-mail e depois entre com e-mail e senha. Também dá para entrar só pelo link do e-mail. No iPhone, **Compartilhar > Adicionar à Tela de Início**. Sua esposa faz o mesmo com o e-mail dela.

## Bom saber
- Só os e-mails da tabela `membros` conseguem ler ou mudar as contas.
- O projeto grátis do Supabase hiberna depois de dias sem acesso e acorda sozinho no primeiro uso; com uso diário isso não acontece.
- Sem `config.js` preenchido, o app funciona só no aparelho (bom para testar).

## Código
O `index.html` é montado a partir de `src/` com `python3 src/build.py saida/`.
