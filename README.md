# 🏡 Chá de Casa Nova — Diego & Izumi

Site simples (só HTML, CSS e JavaScript) onde os convidados escolhem um item da casa, contribuem via **Pix** e entram no **ranking/mural de carinho**.

- **Sem servidor, sem banco de dados, sem e-mail.** Uma **Planilha Google publicada como CSV** faz o papel de "banco de dados".
- Hospedagem gratuita no **GitHub Pages**: ao salvar qualquer mudança no GitHub, o site se atualiza sozinho em 1–2 minutos.
- Feito para celular (a maioria dos convidados vai abrir pelo WhatsApp).

> Para colocar no ar, siga o **[DEPLOY.md](DEPLOY.md)** (passo a passo para iniciantes).

---

## Como funciona

```
Convidado escolhe item → escolhe valor → escolhe nome (ou Anônimo)
   → vê o Pix (copia e cola + QR Code) com o valor em destaque
   → paga no app do banco → toca em "Já fiz o Pix"
   → WhatsApp abre com mensagem pronta para vocês → tela de "Obrigado!"

Vocês conferem o extrato → adicionam uma linha na aba "Contribuicoes"
   → em alguns minutos as barras, o ranking e o mural se atualizam
```

Não existe validação automática do Pix: **só aparece no site o que vocês colocarem na planilha.**

## Estrutura dos arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A página (estrutura e textos fixos da janela de contribuição) |
| `css/style.css` | Cores e visual (paleta terracota + verde-sálvia) |
| `js/config.js` | ⭐ **O único arquivo que vocês precisam editar**: nomes, data, WhatsApp, Pix, links da planilha |
| `js/app.js` | Lógica do site (lê a planilha, monta barras, ranking e fluxo de contribuição) |
| `img/pix-qrcode.png` | QR Code Pix (gerado a partir do código "copia e cola" do banco) |
| `img/itens/*.jpg` | Fotos de exemplo dos itens (licenças livres — veja [CREDITOS.md](CREDITOS.md)) |
| `dados/itens.csv` | Lista de itens (25 itens com fotos e metas). Também é o modelo da aba **Itens** da planilha |
| `dados/contribuicoes.csv` | Contribuições confirmadas (começa vazio). Também é o modelo da aba **Contribuicoes** |
| `dados/exemplo-contribuicoes.csv` | Linhas de exemplo, só para ver como preencher |

## Editando textos, data e WhatsApp (`js/config.js`)

Pelo GitHub (funciona no celular, pelo navegador): abra `js/config.js` → ícone de lápis ✏️ → edite → **Commit changes**.

| Campo | Exemplo | Observação |
|---|---|---|
| `data` | `"Sábado, 14 de fevereiro · 15h"` | Vazio = não mostra |
| `whatsapp` | `"5511912345678"` | 55 + DDD + número, só dígitos. Vazio = o WhatsApp abre e a pessoa escolhe o contato |
| `mensagem` | texto de boas-vindas | |
| `pixCopiaECola` | código do banco | Já preenchido com o código lido do seu QR Code |
| `planilhaItensCSV` / `planilhaContribuicoesCSV` | links `.../pub?gid=...&output=csv` | Vazio = usa os arquivos de exemplo da pasta `dados/` |
| `valoresAtalho` | `[20, 50, 100]` | Botões de valor rápido |

Mensagem que o convidado envia no WhatsApp:
> Oi Diego e Izumi! Acabei de contribuir com R$ 50,00 para o item Fogão. Meu nome no ranking: Maria.

## A planilha (o "banco de dados")

Crie uma Planilha Google com **duas abas**, com estes nomes e colunas exatamente (a primeira linha é o cabeçalho):

### Aba `Itens`

| id | nome | categoria | emoji | foto | descricao | meta |
|---|---|---|---|---|---|---|
| cooktop | Cooktop | Cozinha | 🔥 | img/itens/cooktop.jpg | Para os jantares a dois. | 1200 |
| copos | Kit de copos | Cozinha | 🥂 | img/itens/copos.jpg | Para brindar cada conquista. | 150 |

- `id`: código curto, **sem espaço e sem acento** (é ele que liga a contribuição ao item). Não mude o id depois que houver contribuições.
- `categoria` (opcional): vira um botão de filtro no topo da lista (Cozinha, Sala, Decoração…). Escreva igual em todos os itens da mesma categoria.
- `foto` (opcional): link de uma imagem (ex.: `img/itens/fogao.jpg` enviada para o repositório, ou um link público). Se vazio, usa o emoji.
- `meta`: pode ser `1500`, `1.500`, `1500,00` ou `R$ 1.500,00`.
- A ordem das linhas é a ordem no site. A opção **"Para a casa toda" (valor livre)** é automática (id `casa`) — não precisa estar na aba.

### Aba `Contribuicoes`

| data | nome | item_id | valor | confirmado |
|---|---|---|---|---|
| 05/12/2026 | Maria | cooktop | 50 | sim |
| 05/12/2026 | Anônimo | copos | 100 | sim |
| 06/12/2026 | João | casa | 30 | sim |

- Uma linha por Pix confirmado no extrato. **Adicione sempre no final** (o mural mostra as últimas linhas primeiro).
- `nome`: exatamente como a pessoa pediu na mensagem do WhatsApp (o ranking soma por nome; "Anônimo" nunca entra no Top 10, mas aparece no mural e nas barras).
- `item_id`: o `id` da aba Itens, ou `casa` para valor livre. (Dica: em *Dados → Validação de dados* crie uma lista suspensa com os ids para não errar.)
- `confirmado`: `sim` (ou vazio) = conta; `não` = ignorado (útil para anotar algo pendente).
- **Nunca coloque telefone, CPF ou e-mail dos convidados na planilha** — ela fica pública.

**Sem planilha (alternativa ainda mais simples):** enquanto os links da planilha estiverem vazios no `config.js`, o site lê `dados/itens.csv` e `dados/contribuicoes.csv` direto do repositório. Dá para registrar contribuições editando `dados/contribuicoes.csv` no GitHub (✏️ → adicionar uma linha → Commit). Aparece no site em 1–2 minutos. A planilha é mais confortável no celular; escolha o que preferir.

Para começar rápido: na planilha nova, *Arquivo → Importar → Fazer upload* e envie `dados/itens.csv` (escolha "Substituir a planilha atual" ou "Inserir nova página"); depois importe `dados/contribuicoes.csv` como nova página. Renomeie as abas para `Itens` e `Contribuicoes` (a aba de contribuições começa só com o cabeçalho).

### Ligando a planilha ao site
1. Na planilha: **Arquivo → Compartilhar → Publicar na Web**.
2. Em "Link", escolha a aba **Itens** e o formato **Valores separados por vírgula (.csv)** → **Publicar** → copie o link.
3. Repita para a aba **Contribuicoes** (são dois links diferentes; muda o `gid=`).
4. Cole cada link no `js/config.js` (`planilhaItensCSV` e `planilhaContribuicoesCSV`) e salve.
5. Deixe marcado "Republicar automaticamente quando houver alterações".

### ⏱️ Atraso na atualização
O Google atualiza a versão publicada da planilha **a cada ~5 minutos** (às vezes um pouco mais). Então, depois de adicionar uma linha, espere alguns minutos e recarregue o site. O site também recarrega os dados sozinho a cada 5 minutos se ficar aberto. Isso está avisado no próprio site.

## Testar no computador (opcional)

Precisa de Python instalado. Na pasta do projeto:

```powershell
python -m http.server 8080
```

Abra http://localhost:8080. (Abrir o `index.html` com duplo clique **não** funciona, porque o navegador bloqueia a leitura dos CSVs.)

## Segurança e privacidade (repositório público)

- O repositório precisa ser **público** para o GitHub Pages gratuito. Não há nenhuma senha, token ou chave secreta no código.
- O que fica público é só o que já estaria no QR Code Pix: a **chave Pix (e-mail)**, o nome do recebedor (DIEGFIGUEIRO), a cidade (São Paulo) e o CEP que o banco embute no código. Qualquer pessoa que escaneia o QR já vê isso.
- O número de WhatsApp de vocês aparece no link "Já fiz o Pix" (é necessário para o wa.me funcionar).
- **Nenhum dado dos convidados** passa pelo site: o WhatsApp é aberto direto no celular da pessoa e nada é gravado. Os nomes do ranking são os que os próprios convidados escolheram mostrar (com aviso explícito e opção "Anônimo").
- O link CSV publicado da planilha é público por natureza (qualquer pessoa com o link pode ler). Por isso: só nome, item e valor.
- O site tem `noindex` para não aparecer no Google.
- Os nomes vindos da planilha são exibidos como texto puro (não executam HTML/JS).

## Depois dos 2 meses
Veja a seção "Desativar e apagar tudo" no [DEPLOY.md](DEPLOY.md#7-desativar-e-apagar-tudo-depois-dos-2-meses).
