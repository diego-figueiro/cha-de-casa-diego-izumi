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

  // ---------- Planilha do Google (publicada na web como CSV) ----------
  // Cole aqui os dois links "Publicar na web → CSV" (um por aba).
  // Enquanto estiverem vazios, o site usa os arquivos de exemplo da pasta /dados.
  planilhaItensCSV: "",
  planilhaContribuicoesCSV: "",

  // ---------- Opções ----------
  valoresAtalho: [20, 50, 100],
  // Opção de contribuição livre (não tem meta, soma no total geral)
  itemLivre: {
    id: "casa",
    nome: "Para a casa toda",
    emoji: "🏡",
    descricao: "Valor livre para o que a casa mais precisar.",
  },
  tamanhoRanking: 10,     // Top N de quem mais contribuiu
  tamanhoMural: 30,       // Quantas contribuições recentes aparecem no mural
};
