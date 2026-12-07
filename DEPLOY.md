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
7. Abra o link. Enquanto a planilha não estiver ligada, o site usa a lista de itens e as contribuições da pasta `dados/` do repositório (que já funcionam sozinhas — veja o README).

Pronto: a partir de agora, **cada alteração salva no GitHub atualiza o site automaticamente**. Na aba **Actions** do repositório dá para ver a publicação acontecendo (bolinha amarela = publicando, verde = pronto).

<details>
<summary>Alternativa: Cloudflare Pages (link nome.pages.dev)</summary>

Se preferir um link `.pages.dev`: crie conta grátis em pages.cloudflare.com → **Create a project → Connect to Git** → autorize o GitHub → escolha este repositório → *Framework preset*: **None**, *Build command*: vazio, *Build output directory*: `/` → **Save and Deploy**. Também atualiza sozinho a cada alteração no GitHub. Use um ou outro, não precisa dos dois.
</details>

## 2. Criar e ligar a planilha

1. Acesse sheets.google.com → **Em branco**. Dê o nome "Chá de casa – contribuições".
2. **Arquivo → Importar → Fazer upload** → envie `dados/itens.csv` (baixe do GitHub: abra o arquivo → botão **Download raw file**). Escolha **Substituir planilha atual** e "Separador: detectar automaticamente".
3. Renomeie a aba para **Itens** (clique duplo no nome da aba). Ajuste os itens, emojis, descrições e metas.
4. **Arquivo → Importar → Fazer upload** → envie `dados/contribuicoes.csv` → **Inserir nova página**. Renomeie a aba para **Contribuicoes**.
5. A aba Contribuicoes começa só com o cabeçalho — é assim mesmo.
6. (Recomendado) Selecione a coluna `item_id` → **Dados → Validação de dados** → *Menu suspenso (de um intervalo)* → `Itens!A2:A50` → e adicione também `casa`. Assim você escolhe o item numa lista.
7. **Arquivo → Compartilhar → Publicar na Web**:
   - Em "Link": escolha **Itens** + **Valores separados por vírgula (.csv)** → **Publicar** → **OK** → copie o link.
   - Troque para **Contribuicoes** + **.csv** → copie o segundo link.
   - Em "Conteúdo publicado e configurações", deixe marcado **Republicar automaticamente**.
8. No GitHub, edite `js/config.js` e cole os links:
   ```js
   planilhaItensCSV: "https://docs.google.com/spreadsheets/d/e/....../pub?gid=0&single=true&output=csv",
   planilhaContribuicoesCSV: "https://docs.google.com/spreadsheets/d/e/....../pub?gid=123456&single=true&output=csv",
   ```
   → **Commit changes**.
9. Em 1–2 minutos o site passa a ler a planilha em vez dos arquivos da pasta `dados/`.

> **Não compartilhe a planilha para edição** com ninguém além de vocês dois. "Publicar na Web" é só leitura.

## 3. Testar tudo antes de divulgar ✅

1. **Celular**: abra o link no seu celular (de preferência mandando para você mesmo no WhatsApp e abrindo por lá).
2. **Contribuição de teste**: escolha um item → R$ 1 → nome "Teste" → toque em **Copiar código Pix** e cole no app do banco: confira se aparece o recebedor certo e se **você precisa digitar o valor** → faça o Pix de R$ 1 (opcional — pode ser para sua própria conta, é o mesmo QR).
3. Toque em **Já fiz o Pix**: o WhatsApp deve abrir com a mensagem pronta para o número configurado. Confira o número.
4. A tela de **Obrigado** aparece no site.
5. **Planilha**: adicione a linha `hoje | Teste | cooktop | 1 | sim` na aba Contribuicoes.
6. Espere **~5 minutos** e recarregue o site: a barra do cooktop, o total, o ranking e o mural devem mostrar "Teste".
7. Teste "Cota completa": mude temporariamente a `meta` de um item para `1` → depois de ~5 min o item aparece como 🎉 Cota completa, sem botão. Volte a meta ao normal.
8. **Apague a linha de teste** da planilha.
9. Teste também no iPhone de alguém (o botão do WhatsApp e o "Copiar" funcionam diferente em cada celular).

> Ainda não testamos o site com a **sua** planilha publicada (só com os arquivos de exemplo). Os passos 5–6 são exatamente essa verificação. Se aparecer "Não conseguimos carregar a lista", confira se os links terminam em `output=csv` e se a planilha está publicada.

## 4. Dia a dia (dá para fazer tudo pelo celular)

**Registrar uma contribuição** (o mais comum):
1. Chegou a mensagem no WhatsApp → confira o Pix no extrato do banco.
2. Abra o app **Google Planilhas** → aba Contribuicoes → adicione uma linha no final: data, nome (como a pessoa pediu), item_id, valor, `sim`.
3. Em ~5 minutos aparece no site. Não precisa mexer no GitHub.

**Mudar itens/metas**: na aba Itens da planilha (também pelo app). Não mude o `id` de itens que já têm contribuições.

**Mudar textos, data, WhatsApp**: pelo navegador do celular, em github.com → repositório → `js/config.js` → ✏️ → **Commit changes**. (O app do GitHub não edita arquivos; use o site no navegador, em "modo computador" se ficar apertado.)

**Trocar fotos de itens**: envie a imagem para a pasta `img/` do repositório (**Add file → Upload files**) e coloque `img/nome-da-foto.jpg` na coluna `foto`.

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
3. **Planilha**: **Arquivo → Compartilhar → Publicar na Web → Interromper publicação**. Depois, se quiser, mova a planilha para a lixeira do Google Drive (baixe uma cópia antes, como lembrança: *Arquivo → Fazer download → Excel*).
4. **Cloudflare Pages** (só se usou): painel → projeto → **Settings → Delete project**.
5. **Domínio** (só se comprou): desative a renovação automática no registro.br e deixe expirar.
6. Opcional: remova a mensagem fixada/link dos grupos de WhatsApp e da bio do Instagram.
