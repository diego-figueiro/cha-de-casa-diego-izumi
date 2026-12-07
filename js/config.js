/* =====================================================================
   CONFIGURAÇÃO DO SITE — este é o único arquivo que você precisa editar
   para mudar textos, data, WhatsApp, Pix e o link da planilha.
   Dica: edite direto no GitHub (ícone de lápis) — o site atualiza sozinho.
   ===================================================================== */
window.CONFIG = {
  // ---------- Textos principais ----------
  casal: "Diego & Izumi",
  titulo: "Chá de Casa Nova",
  // Data do chá (texto livre). Deixe "" para esconder.
  data: "",                          // ex.: "Sábado, 14 de fevereiro de 2027 · 15h"
  mensagem:
    "A gente está montando o nosso cantinho e cada pedacinho dele vai ter um pouco de vocês. " +
    "Escolha um item, contribua com o valor que quiser via Pix e entre para o nosso mural de carinho! 💛",

  // ---------- WhatsApp que recebe o aviso "Já fiz o Pix" ----------
  // Somente números, com 55 + DDD + número. Ex.: "5511912345678"
  // Se ficar vazio, o WhatsApp abre e a pessoa escolhe o contato.
  whatsapp: "5561999916465",

  // ---------- Pix ----------
  pixImagem: "img/pix-qrcode.png",
  pixCopiaECola:
    "00020126420014br.gov.bcb.pix0120difigueiro@gmail.com5204000053039865802BR5912DIEGFIGUEIRO6009Sao Paulo610901227-20062230519daqr277734553875421630402AF",

  // ---------- Registro automático: Formulário Google ----------
  // Link "pré-preenchido" do formulário, gerado com item_id = ITEM, nome = NOME, valor = VALOR
  // (veja DEPLOY.md, seção 2). Vazio = o "Já fiz o Pix" só abre o WhatsApp, sem registrar nada.
  formularioLinkPreenchido: "https://docs.google.com/forms/d/e/1FAIpQLSdCFrtBxzR6REYheZSbHNwZeJFXymIRRyQpKHuxtrYfUC5-GQ/viewform?usp=pp_url&entry.1524620899=ITEM&entry.1587261050=NOME&entry.34750074=VALOR",

  // ---------- Planilha do Google (publicada na web como CSV) ----------
  // Contribuições: link da planilha de respostas do formulário. Pode ser o link de
  // "Compartilhar" (qualquer pessoa com o link = Leitor) — lido em tempo real — ou o link
  // "Publicar na web → CSV" (atualiza a cada ~5 min).
  // Itens: opcional (vazio = usa dados/itens.csv do repositório).
  // Vazios = o site usa os arquivos da pasta /dados.
  planilhaItensCSV: "",
  planilhaContribuicoesCSV: "https://docs.google.com/spreadsheets/d/1YKS6OYrEYtUjYalgkazxXaFUXLXg4RZFlYrhd7ZPoUQ/edit?usp=sharing",

  // ---------- Opções ----------
  valoresAtalho: [20, 50, 100],
  // Opção de contribuição livre (não tem meta, soma no total geral)
  itemLivre: {
    id: "casa",
    nome: "Para a casa toda",
    emoji: "🏡",
    descricao: "Valor livre para o que a casa mais precisar.",
  },
  // Opção em que o convidado escreve o próprio presente (ex.: "jogo de pratos")
  itemPersonalizado: {
    id: "outro",
    nome: "Escolha você o presente",
    emoji: "🎁",
    descricao: "Quer dar algo que não está na lista? Conte o que é e contribua com o valor que quiser.",
  },
  // Meta da barra geral "Nossa casa até agora". 0 = soma das metas dos itens.
  metaGeral: 30000,
  cartinhasNoInicio: 8,   // quantas cartinhas aparecem no carrossel do início
  tamanhoMural: 30,       // Quantas contribuições recentes aparecem no mural
};
