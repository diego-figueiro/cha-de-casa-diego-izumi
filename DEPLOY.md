# 🚀 Como colocar o site no ar (passo a passo para iniciantes)

Escolhemos o **GitHub Pages**: é gratuito, o código já está no GitHub e **toda alteração salva no GitHub publica o site sozinha** (em 1–2 minutos). Não precisa criar conta em outro serviço.

Seu link final será:

**`https://diego-figueiro.github.io/cha-de-casa-diego-izumi/`**

> Tudo abaixo pode ser feito pelo navegador do computador. Os passos do dia a dia (seção 4) funcionam no celular.

---

## 0. Antes de publicar: preencher o básico

Abra o repositório no GitHub → pasta `js` → `config.js` → ícone de lápis ✏️ e preencha:

- `whatsapp`: já preenchido (`5561999916465`). Para trocar: `"55" + DDD + número`, só dígitos.
- `data`: data e hora do chá (ex.: `"Sábado, 14 de fevereiro de 2027 · 15h"`).
- Revise a `mensagem` de boas-vindas.

Clique em **Commit changes…** → **Commit changes**.

## 1. Ligar o GitHub Pages (link público gratuito)

1. Abra `https://github.com/diego-figueiro/cha-de-casa-diego-izumi`.
2. Confirme que o repositório é **Public** (aparece ao lado do nome). O Pages gratuito só funciona em repositório público — e isso é seguro aqui, veja "Segurança" no README.
3. Clique em **Settings** (engrenagem, no topo) → no menu da esquerda, **Pages**.
4. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
5. Em **Branch**, escolha **main** e a pasta **/ (root)** → **Save**.
6. Espere 1–2 minutos e recarregue a página de Settings → Pages. Vai aparecer: *"Your site is live at https://diego-figueiro.github.io/cha-de-casa-diego-izumi/"*.
7. Abra o link. ✅ (Já está ligado: https://diego-figueiro.github.io/cha-de-casa-diego-izumi/)

Pronto: a partir de agora, **cada alteração salva no GitHub atualiza o site automaticamente**. Na aba **Actions** do repositório dá para ver a publicação acontecendo (bolinha amarela = publicando, verde = pronto).

<details>
<summary>Alternativa: Cloudflare Pages (link nome.pages.dev)</summary>

Se preferir um link `.pages.dev`: crie conta grátis em pages.cloudflare.com → **Create a project → Connect to Git** → autorize o GitHub → escolha este repositório → *Framework preset*: **None**, *Build command*: vazio, *Build output directory*: `/` → **Save and Deploy**. Também atualiza sozinho a cada alteração no GitHub. Use um ou outro, não precisa dos dois.
</details>

## 2. Criar o formulário e a planilha (registro automático)

Faça no **computador** (uns 10 minutos, uma vez só). Use a conta Google de vocês.

**2.1 Criar o formulário**
1. Acesse **forms.google.com** → **Em branco**.
2. Título: `Chá de casa – contribuições`.
3. Crie **3 perguntas do tipo "Resposta curta"**, com estes títulos **exatamente** (minúsculas, sem acento):
   1. `item_id`
   2. `nome`
   3. `valor`
   (Não marque "Obrigatória".)
4. Aba **Configurações** → **Respostas**:
   - "Coletar endereços de e-mail": **Não coletar**.
   - "Restringir a usuários do (…)" / "Exigir login": **desligado**.
   - "Limitar a 1 resposta": **desligado**.

**2.2 Ligar à planilha**
1. Aba **Respostas** → **Vincular ao Planilhas** (ícone verde) → **Criar uma nova planilha** → **Criar**.
2. Na planilha que abriu, na primeira linha, na primeira coluna vazia depois de `valor` (coluna **E**), escreva: `status`.

**2.3 Deixar o site ler a planilha**

Jeito mais simples (o que estamos usando, **tempo real**): botão **Compartilhar** → "Acesso geral": **Qualquer pessoa com o link** → papel **Leitor** (⚠️ nunca "Editor") → **Copiar link**. Cole esse link em `planilhaContribuicoesCSV`. O site converte sozinho para CSV e lê na hora — sem os ~5 minutos de atraso.

Alternativa (**Publicar na Web**, atualiza a cada ~5 min):
1. Na planilha: **Arquivo → Compartilhar → Publicar na Web**.
2. Em "Link": escolha a aba **Respostas ao formulário 1** e o formato **Valores separados por vírgula (.csv)** → **Publicar** → **OK** → **copie o link** (termina em `output=csv`).
3. Em "Conteúdo publicado e configurações", deixe marcado **Republicar automaticamente quando houver alterações**.

> Não compartilhe a planilha para edição com ninguém além de vocês dois. "Publicar na Web" é só leitura.

**2.4 Pegar o link pré-preenchido do formulário**
1. Volte ao formulário → menu **⋮** (três pontinhos, canto superior direito) → **Obter link pré-preenchido**.
2. Preencha as respostas **exatamente** assim (em maiúsculas):
   - item_id: `ITEM`
   - nome: `NOME`
   - valor: `VALOR`
3. Clique **Gerar link** (ou **Receber link**) → **Copiar link**. Ele é parecido com:
   `https://docs.google.com/forms/d/e/1FAIp.../viewform?usp=pp_url&entry.123=ITEM&entry.456=NOME&entry.789=VALOR`

**2.5 Colar os dois links no site**
- No GitHub: `js/config.js` → ✏️ e cole:
  ```js
  formularioLinkPreenchido: "https://docs.google.com/forms/d/e/....../viewform?usp=pp_url&entry...=ITEM&entry...=NOME&entry...=VALOR",
  planilhaContribuicoesCSV: "https://docs.google.com/spreadsheets/d/e/....../pub?gid=...&single=true&output=csv",
  ```
  → **Commit changes**.
- **Ou só mande os dois links para o Claude** que ele cola e publica.

## 3. Testar tudo antes de divulgar ✅

1. Abra o site no celular (de preferência pelo link mandado no WhatsApp).
2. Escolha um item → R$ 1 → nome "Teste" → **Copiar código Pix** → cole no app do banco e confira o recebedor (DIEGFIGUEIRO) → pague (opcional).
3. Toque em **Já fiz o Pix**: o WhatsApp abre com a mensagem pronta para o número de vocês.
4. Volte ao site: no **seu** celular, a barra do item já mostra o trecho listrado "⏳ aguardando confirmação".
5. Abra a planilha: em segundos aparece uma linha nova com `item_id`, `nome`, `valor`. ✅ O registro automático funciona.
6. Escreva `ok` na coluna **status** dessa linha. Em ~5 minutos, abra o site em **outro** aparelho: a parte da barra fica verde e "Teste" entra no Top 10.
7. Troque para `não` → em ~5 minutos a contribuição some do site e a barra desce.
8. **Apague a linha de teste** da planilha (clique no número da linha → botão direito → Excluir linha).

> Se a linha não aparecer na planilha (passo 5), confira se o link pré-preenchido foi gerado com `ITEM`, `NOME`, `VALOR` e se o formulário não exige login. Se o site mostrar "Não conseguimos carregar a lista", confira se o link da planilha termina em `output=csv`.

## 4. Dia a dia (pelo celular)

**Confirmar contribuições** (o mais comum):
1. Chegou mensagem no WhatsApp → confira o Pix no extrato.
2. App **Google Planilhas** → planilha de respostas → coluna **status** da linha: `ok` (recebido) ou `não` (não chegou).
3. Em ~5 minutos o site atualiza. Não precisa mexer no GitHub.

**Alguém pagou sem usar o site?** Adicione uma linha no final com item_id, nome, valor e `ok`.

**Mudar itens/metas/fotos**: em `dados/itens.csv` no GitHub (✏️ → Commit). Fotos novas: **Add file → Upload files** na pasta `img/itens/`.

**Mudar textos, data, WhatsApp**: `js/config.js` no GitHub (✏️ → Commit). No celular use o navegador (o app do GitHub não edita arquivos).

## 5. Divulgar o link

- **Encurte se quiser** (opcional): o link do GitHub é longo, mas funciona. Dá para mandar só ele mesmo.
- **Mensagem sugerida para o WhatsApp**:
  > 🏡💛 Estamos montando a nossa casa e preparamos uma listinha especial para o nosso Chá de Casa Nova! Escolha um item e contribua com o valor que quiser via Pix: https://diego-figueiro.github.io/cha-de-casa-diego-izumi/
- **Instagram**: coloque o link na bio ou use o figurinha "Link" nos Stories.
- **QR Code do site para o convite**: no **Google Chrome** (computador ou celular), abra o site → menu ⋮ → **Compartilhar → Criar QR code** (ou no computador: clique com o botão direito na página → *Criar QR code para esta página*) → **Baixar**. Coloque a imagem no convite. Teste escaneando antes de imprimir.
- Dica: ao mandar no WhatsApp, o link pode demorar alguns segundos para mostrar a prévia. É normal.

## 6. (Opcional) Domínio próprio .com.br

**Não é necessário** — o link gratuito funciona para todo mundo. Só faça se quiser algo como `diegoeizumi.com.br`.

1. **Onde comprar**: no **registro.br** (o órgão oficial do .br). Custo aproximado: **R$ 40 por ano** (valor informado por várias fontes; confira o preço atual no site antes de pagar). Precisa de CPF e conta no registro.br. Registradores parceiros às vezes cobram menos no 1º ano, mas mais na renovação.
2. **Ligar ao GitHub Pages**:
   1. No GitHub: **Settings → Pages → Custom domain** → digite `www.seudominio.com.br` → **Save**.
   2. No registro.br: no domínio → **Configurar zona DNS** (use os DNS do Registro.br) → adicione:
      - Registro **CNAME**: nome `www` → valor `diego-figueiro.github.io`
      - Registros **A** para o domínio sem www (`@`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   3. Espere a propagação (de minutos a algumas horas).
   4. Volte em **Settings → Pages** e marque **Enforce HTTPS** (o certificado é gratuito e automático; pode levar até 24 h para a opção ficar disponível).
3. **Na hora de desativar**: basta **não renovar** — desligue a renovação automática no registro.br.

## 7. Desativar e apagar tudo depois dos 2 meses

1. **Site**: GitHub → repositório → **Settings → Pages** → em *Source* escolha **None** (ou "Unpublish site"). O link para de funcionar na hora.
2. **Repositório** (se quiser apagar o código também): **Settings** → role até **Danger Zone** → **Delete this repository** → digite o nome para confirmar. (Ou **Archive** / torne privado, se quiser guardar.)
3. **Formulário**: aba **Respostas** → desligue **Aceitando respostas**. Depois, se quiser, mova o formulário para a lixeira do Drive.
4. **Planilha**: **Arquivo → Compartilhar → Publicar na Web → Interromper publicação**. Depois, se quiser, mova a planilha para a lixeira do Google Drive (baixe uma cópia antes, como lembrança: *Arquivo → Fazer download → Excel*).
5. **Cloudflare Pages** (só se usou): painel → projeto → **Settings → Delete project**.
6. **Domínio** (só se comprou): desative a renovação automática no registro.br e deixe expirar.
7. Opcional: remova a mensagem fixada/link dos grupos de WhatsApp e da bio do Instagram.
