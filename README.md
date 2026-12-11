# Contaê! · contas da casa

App do casal para as contas da casa, de cada um e da Clínica Santhé: o que vence, o que já foi pago, quem pagou e o acerto entre os dois. Um arquivo só (`index.html`), sem build, como o Plantaê!.

## O que tem

- **Pulso do mês**: quanto falta pagar, o anel do que já foi pago e o que está vencido.
- **Linha do mês**: os dias do mês com uma barra para cada dia que tem conta. Barra cheia é paga, contorno é a pagar, listrada com triângulo é vencida. Toque num dia para ver só as contas dele.
- **Radar**: avisos prontos, como conta vencida, o que vence em 7 dias, categoria acima da média dos 3 meses anteriores, orçamento quase no fim e última parcela chegando.
- **Lançar escrevendo ou falando**: na barra de baixo, escreva como numa conversa.
  - `luz 318 dia 15`
  - `plano de saúde 1.890 dia 10 todo mês` (vira conta fixa)
  - `autoclave clínica 540 em 6x dia 22` (cria 6 parcelas, da Clínica)
  - `mercado 452,30 pago` (já entra como paga, no nome de quem está usando)
  - `inss da esposa 303,60 dia 15`
  - `uber 35 cartão ontem` (compra no cartão fica "na fatura" e não soma duas vezes)
- **Arrastar**: conta para a direita marca como paga; para a esquerda abre para editar.
- **Casal**: o acerto do mês (quem deve quanto a quem pela divisão combinada), quem pagou e de quem é cada conta.
- **Fixas**: contas que se repetem todo mês e entram sozinhas com o valor previsto.
- Cores seguras para daltônicos: azul para pago, laranja para atenção, e sempre forma e palavra junto da cor.

## Colocar no ar (uma vez, uns 15 minutos)

### 1. Banco de dados (Supabase, plano grátis)
1. Crie uma conta em supabase.com e um projeto novo (região São Paulo).
2. Em **SQL Editor > New query**, cole o conteúdo de `supabase/schema.sql`, troque os dois e-mails no fim (o seu como `p1`, o da sua esposa como `p2`) e clique em **Run**.
3. Em **Authentication > Emails > Templates**, nos modelos **Magic Link** e **Confirm signup**, acrescente uma linha com `Seu código: {{ .Token }}`. Assim dá para entrar digitando o código, o que ajuda quando o app está instalado na tela inicial do iPhone.
4. Em **Project Settings > API**, copie a **Project URL** e a chave **anon public**.

### 2. Ligar o app ao banco
Abra `config.js` aqui no GitHub, clique no lápis, cole a URL e a chave nos dois campos e salve (Commit changes).

### 3. Publicar (Vercel)
1. Em vercel.com, **Add New > Project**, escolha o repositório `Conta-` e clique em **Deploy**. Não precisa mudar nada.
2. Volte no Supabase em **Authentication > URL Configuration** e coloque o endereço que a Vercel deu (por exemplo `https://conta-xxxx.vercel.app`) em **Site URL** e em **Redirect URLs**.

### 4. Usar
Abra o endereço no celular, digite seu e-mail e entre pelo link ou pelo código. No iPhone, **Compartilhar > Adicionar à Tela de Início**. Sua esposa faz o mesmo com o e-mail dela.

## Bom saber
- Só os e-mails da tabela `membros` conseguem ler ou mudar as contas. Para trocar um e-mail, edite essa tabela no Supabase.
- O projeto grátis do Supabase pausa depois de 7 dias sem nenhum acesso; com uso diário isso não acontece.
- **Ajustes > Cópia de segurança** copia todas as contas como texto. Serve também para trazer as contas que vocês testaram na página do Claude.
- Sem `config.js` preenchido, o app funciona só no aparelho (bom para testar).
