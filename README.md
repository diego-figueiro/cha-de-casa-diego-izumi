# 🏡 Chá de Casa Nova — Diego & Izumi

Site simples (só HTML, CSS e JavaScript) onde os convidados escolhem um item da casa, contribuem via **Pix** e entram no **mural** e deixam **cartinhas** para o casal.

- **Sem servidor, sem banco de dados, sem e-mail.** Um **Formulário Google** recebe os registros e a **planilha de respostas, publicada como CSV**, faz o papel de "banco de dados".
- Hospedagem gratuita no **GitHub Pages**: ao salvar qualquer mudança no GitHub, o site se atualiza sozinho em 1–2 minutos.
- Feito para celular (a maioria dos convidados vai abrir pelo WhatsApp).

> Para colocar no ar, siga o **[DEPLOY.md](DEPLOY.md)** (passo a passo para iniciantes).

---

## Como funciona

```
Convidado escolhe item → valor → nome (ou Anônimo)
   → vê o Pix (copia e cola + QR Code) com o valor em destaque
   → paga no app do banco → toca em "Confirmar contribuição"
   → o site registra no Formulário Google (status: aguardando)
   → WhatsApp abre com mensagem pronta para vocês → tela de "Obrigado!"

A barra sobe na parte listrada (⏳ aguardando confirmação)
Vocês conferem o extrato → escrevem "ok" ou "não" na coluna status
   → em ~5 minutos a barra fica verde (confirmado) ou desce (não recebido)
```

Não existe validação automática do Pix: o que o convidado registra aparece como **"aguardando confirmação"** até vocês marcarem `ok` ou `não`. Só o confirmado mostra a cartinha.

## Estrutura dos arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A página (estrutura e textos fixos da janela de contribuição) |
| `css/style.css` | Cores e visual (paleta terracota + verde-sálvia) |
| `js/config.js` | ⭐ **O único arquivo que vocês precisam editar**: nomes, data, WhatsApp, Pix, links da planilha |
| `js/app.js` | Lógica do site (lê a planilha, monta barras, cartinhas, mural e fluxo de contribuição) |
| `img/capa/` | Fotos do casal para a capa (recortadas em 2:1, sem dados de localização) |
| `img/pix-qrcode.png` | QR Code Pix (gerado a partir do código "copia e cola" do banco) |
| `dados/itens.csv` | Lista de itens (303 itens do checklist, com emoji, categoria, grupo e meta). Também é o modelo da aba **Itens** da planilha |
| `dados/contribuicoes.csv` | Contribuições do modo simples, sem formulário (começa vazio) |
| `dados/exemplo-contribuicoes.csv` | Linhas de exemplo, só para ver como preencher |

## Editando textos, data e WhatsApp (`js/config.js`)

Pelo GitHub (funciona no celular, pelo navegador): abra `js/config.js` → ícone de lápis ✏️ → edite → **Commit changes**.

| Campo | Exemplo | Observação |
|---|---|---|
| `data` | `"Sábado, 14 de fevereiro · 15h"` | Vazio = não mostra |
| `whatsapp` | `"5511912345678"` | 55 + DDD + número, só dígitos. Vazio = o WhatsApp abre e a pessoa escolhe o contato |
| `mensagem` | texto de boas-vindas | |
| `pixCopiaECola` | código do banco | Já preenchido com o código lido do seu QR Code |
| `formularioLinkPreenchido` | link pré-preenchido do formulário | Liga o registro automático do "Confirmar contribuição" |
| `planilhaContribuicoesCSV` | link `.../pub?...&output=csv` da aba de respostas | Vazio = usa `dados/contribuicoes.csv` |
| `planilhaItensCSV` | opcional | Vazio = usa `dados/itens.csv` |
| `valoresAtalho` | `[20, 50, 100]` | Botões de valor rápido nos itens da lista |
| `valoresAtalhoLivres` | `[25, 50, 100, 200]` | Botões em "Para a casa toda" e "Escolha você o presente" |
| `fotosCapa` | lista de `img/capa/...jpg` | Uma foto sorteada por visita no topo. Formato 2:1 (ex.: 1400×700) com os rostos no meio |
| `frases` / `frasesCompleto` | listas de textos | Frase sorteada acima da barra (antes e depois de 100%) |
| `metaGeral` | `20000` | Valor que enche a barra do início (100% aconchegante). Não aparece no site: só a porcentagem. Passando de 100%, a barra fica cheia e o site agradece o carinho extra |

Mensagem que o convidado envia no WhatsApp:
> Oi Diego e Izumi! Acabei de contribuir com R$ 50,00 para o item Fogão. Meu nome: Maria. 💌 (cartinha, se a pessoa escreveu)

## Contribuições: formulário + planilha (barra "em andamento" e "confirmado")

Fluxo completo:

1. O convidado toca em **"Confirmar contribuição"** → o site envia, sem aparecer nada para ele, **item, nome e valor** para um **Formulário Google** e abre o WhatsApp com a mensagem pronta para vocês.
2. O formulário grava uma linha na **planilha de respostas**. Vocês acrescentam nela uma coluna **status**.
3. O site lê essa planilha (publicada como CSV) e mostra **cada item com duas cores na barra**:
   - verde cheio = **confirmado** (status `ok`)
   - listrado claro = **⏳ aguardando confirmação** (status vazio)
4. Vocês conferem o extrato e escrevem na coluna **status**:
   - `ok` → vira confirmado (e a cartinha, se houver, aparece no site)
   - `não` → o Pix não chegou: a linha some do site e a barra desce
   - vazio → continua "aguardando confirmação"

Quem acabou de contribuir já vê a própria contribuição na barra **na hora** (fica guardada no celular dele por até 1 hora). Para os outros convidados, aparece assim que recarregarem a página (a planilha é lida em tempo real).

### A planilha de respostas

O formulário cria as colunas sozinho. Fica assim (a coluna `status` vocês criam uma vez):

| Carimbo de data/hora | item_id | nome | valor | status |
|---|---|---|---|---|
| 07/12/2026 18:03:22 | cooktop | Maria | 50,00 | ok |
| 07/12/2026 18:10:05 | copos | Anônimo | 100,00 | |
| 07/12/2026 19:41:50 | sofa | João | 200,00 | não |

- Pode **adicionar linhas à mão** também (ex.: alguém pagou sem passar pelo site): preencha item_id, nome, valor e `ok`.
- `item_id` é o código do item (coluna `id` de `dados/itens.csv`), ou `casa` para valor livre.
- **Não edite as perguntas do formulário** depois de ligado (o Google cria colunas novas e o site deixa de achar os dados).
- **Nunca coloque telefone, CPF ou e-mail dos convidados na planilha** — ela fica pública (só leitura).

O passo a passo para criar o formulário está no [DEPLOY.md](DEPLOY.md#2-criar-o-formulário-e-a-planilha-registro-automático).

### Itens
Os itens ficam em `dados/itens.csv` no repositório (edite pelo GitHub: ✏️ → Commit). Colunas:

| id | nome | categoria | grupo | emoji | foto | descricao | meta |
|---|---|---|---|---|---|---|---|
| fogao | Fogão | Cozinha | Eletros | 🔥 | | | 1500,00 |

- `id`: código curto, **sem espaço e sem acento** (liga a contribuição ao item). Não mude o id depois que houver contribuições.
- `categoria` (opcional): vira um botão de filtro (Experiências, Engraçados, Cozinha, Sala…), na ordem em que aparece no arquivo.
- `grupo` (opcional): subtítulo dentro da categoria (ex.: Utensílios básicos, Eletros).
- `foto` e `descricao`: não são usadas na lista compacta (deixe vazias).
- `meta`: `1500`, `1.500`, `1500,00` ou `R$ 1.500,00`. Como tem vírgula, coloque entre aspas no CSV: `"1.500,00"`.
- As opções **"Para a casa toda"** (id `casa`) e **"Escolha você o presente"** (id `outro`) são automáticas e aparecem primeiro. Na segunda, o convidado escreve o presente (ex.: jogo de pratos) e ele chega na planilha como `outro: Jogo de pratos`. Textos editáveis em `itemLivre` e `itemPersonalizado` no `config.js`.
- Se preferir editar os itens numa planilha, publique uma aba com essas colunas como CSV e cole o link em `planilhaItensCSV`.

### Sem formulário (modo simples, como antes)
Com `formularioLinkPreenchido` e `planilhaContribuicoesCSV` vazios, o site lê `dados/contribuicoes.csv` do repositório (colunas `data,nome,item_id,valor,status`) e o "Confirmar contribuição" só abre o WhatsApp.

### ⏱️ Atraso na atualização
- Com o **link de compartilhamento** da planilha (Qualquer pessoa com o link → **Leitor**), que é o que está configurado, o site lê a planilha **em tempo real**: basta recarregar a página.
- Se usar o link de **Publicar na Web**, o Google atualiza **a cada ~5 minutos**.
- Uma página que fica aberta recarrega os dados sozinha a cada 5 minutos.

## Testar no computador (opcional)

Precisa de Python instalado. Na pasta do projeto:

```powershell
python -m http.server 8080
```

Abra http://localhost:8080. (Abrir o `index.html` com duplo clique **não** funciona, porque o navegador bloqueia a leitura dos CSVs.)

## Segurança e privacidade (repositório público)

- O repositório precisa ser **público** para o GitHub Pages gratuito. Não há nenhuma senha, token ou chave secreta no código.
- O que fica público é só o que já estaria no QR Code Pix: a **chave Pix (e-mail)**, o nome do recebedor (DIEGFIGUEIRO), a cidade (São Paulo) e o CEP que o banco embute no código. Qualquer pessoa que escaneia o QR já vê isso.
- O número de WhatsApp de vocês aparece no link "Confirmar contribuição" (é necessário para o wa.me funcionar).
- O site só registra **item, valor e o nome que o próprio convidado escolheu mostrar** (com aviso explícito e opção "Anônimo"). Nada de telefone, e-mail ou CPF: o WhatsApp é aberto direto no celular da pessoa.
- Como o formulário é aberto, alguém com o link poderia registrar uma contribuição falsa. Ela só aparece como "aguardando confirmação" até vocês marcarem `não`.
- O link CSV publicado da planilha é público por natureza (qualquer pessoa com o link pode ler). Por isso: só nome, item e valor.
- O site tem `noindex` para não aparecer no Google.
- Os nomes vindos da planilha são exibidos como texto puro (não executam HTML/JS).

## Depois dos 2 meses
Veja a seção "Desativar e apagar tudo" no [DEPLOY.md](DEPLOY.md#7-desativar-e-apagar-tudo-depois-dos-2-meses).

## 💌 Cartinhas
- No passo do nome, o convidado pode deixar uma cartinha (até 500 caracteres). Ela vai para a coluna **mensagem** da planilha e também na mensagem do WhatsApp.
- **Só aparecem no site as cartinhas de contribuições com status `ok`** — assim vocês leem antes. Para esconder uma cartinha sem mexer na contribuição, apague o texto da célula `mensagem`.
- O início mostra as últimas 8 (arraste para o lado) e o botão **Ver todas as cartinhas**.
- Precisa de uma 4ª pergunta no formulário, chamada `mensagem` (tipo Parágrafo), e o link pré-preenchido com `MENSAGEM`. Sem ela, o campo da cartinha simplesmente não aparece.

## 🔄 Mudei algo e o celular ainda mostra a versão antiga
O navegador guarda os arquivos (cache). Ao mudar `js/app.js`, `js/config.js` ou `css/style.css`, troque o número `?v=...` nas linhas deles no `index.html` (qualquer número novo serve) — isso força todo mundo a baixar a versão nova.

## 🛒 Carrinho (vários itens, um Pix só)
- Na janela de valor, além de **Continuar**, tem **🛒 Adicionar ao carrinho**. Aparece uma barra embaixo ("🛒 3 itens · R$ 180 — Ver carrinho").
- No carrinho a pessoa remove itens e toca em **Finalizar**: nome e cartinha uma vez só, **um Pix com o total** e um **Confirmar contribuição**. Adicionar de novo o mesmo item troca o valor.
- Na planilha entra **uma linha por item**, todas com o mesmo código no fim do `item_id` (ex.: `copos #A7K2`). Esse código também vai na mensagem do WhatsApp, para vocês saberem que as linhas são do mesmo Pix — marquem `ok` em todas.
- A cartinha vai só na primeira linha (aparece uma vez no site).
- O carrinho fica guardado no celular da pessoa por 3 dias.
