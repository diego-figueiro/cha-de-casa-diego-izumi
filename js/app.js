/* Chá de Casa Nova — lógica do site (sem servidor, sem banco de dados).
   Lê duas planilhas CSV (itens e contribuições) e monta barras, ranking e mural. */
(function () {
  "use strict";
  var C = window.CONFIG || {};
  var $ = function (s) { return document.querySelector(s); };
  var ANON = "Anônimo";

  // ---------------- Utilidades ----------------
  var fmtBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function brl(v) { return fmtBRL.format(v || 0).replace(/\s/g, " "); }
  function brlCurto(v) { return v % 1 === 0 ? "R$ " + v.toLocaleString("pt-BR") : brl(v); }

  // Converte "R$ 1.234,56", "50,00", "50", "1.500", "1500.5" em número.
  function parseValor(txt) {
    if (txt == null) return 0;
    var s = String(txt).replace(/R\$|\s| /g, "").trim();
    if (!s) return 0;
    if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    var n = parseFloat(s);
    return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
  }

  // Normaliza texto para comparar (sem acento, minúsculo).
  function norm(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  }

  // Parser de CSV (aceita aspas, vírgulas e quebras de linha dentro de campos).
  function parseCSV(text) {
    var rows = [], row = [], field = "", q = false;
    text = String(text).replace(/^﻿/, "");
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
        else field += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    rows = rows.filter(function (r) { return r.some(function (x) { return x.trim() !== ""; }); });
    if (!rows.length) return [];
    var head = rows[0].map(norm);
    return rows.slice(1).map(function (r) {
      var o = {};
      head.forEach(function (h, j) { o[h] = (r[j] || "").trim(); });
      return o;
    });
  }

  // Aceita o link "Compartilhar" da planilha (.../d/ID/edit...) e converte para CSV em tempo real.
  function linkParaCSV(url) {
    var m = String(url).match(/docs\.google\.com\/spreadsheets\/d\/([\w-]{20,})\/(?:edit|view|htmlview)?/);
    if (!m || m[1] === "e") return url;
    var gid = String(url).match(/[#&?]gid=(\d+)/);
    return "https://docs.google.com/spreadsheets/d/" + m[1] + "/export?format=csv" + (gid ? "&gid=" + gid[1] : "");
  }

  function baixarCSV(url, local) {
    var u = url && url.trim() ? linkParaCSV(url.trim()) : local;
    u += (u.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now(); // evita cache
    return fetch(u, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " em " + u);
      return r.text();
    }).then(function (t) {
      if (/^\s*<(!doctype|html)/i.test(t)) throw new Error("O link não é um CSV publicado: " + u);
      return parseCSV(t);
    });
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text; // textContent = seguro contra HTML malicioso
    return e;
  }
  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }

  // ---------------- Estado ----------------
  var itens = [], contribs = [], porId = {}, filtro = "";
  var atual = { item: null, valor: 0, nome: "" };

  // ---------------- Textos fixos ----------------
  function preencherTextos() {
    if (C.casal) { $("#casal").textContent = C.casal; $("#casal-rodape").textContent = C.casal; }
    if (C.titulo) $("#titulo").textContent = C.titulo;
    if (C.data) { $("#data").textContent = C.data; $("#data").hidden = false; }
    if (C.mensagem) $("#mensagem").textContent = C.mensagem;
    document.title = (C.titulo || "Chá de Casa Nova") + " · " + (C.casal || "");
    $("#pix-img").src = C.pixImagem || "img/pix-qrcode.png";
    $("#pix-codigo").value = C.pixCopiaECola || "";
  }

  // ---------------- Carregar dados ----------------
  function carregar() {
    return Promise.all([
      baixarCSV(C.planilhaItensCSV, "dados/itens.csv"),
      baixarCSV(C.planilhaContribuicoesCSV, "dados/contribuicoes.csv"),
    ]).then(function (res) {
      itens = res[0].filter(function (r) { return r.id && r.nome; }).map(function (r) {
        return {
          id: norm(r.id), nome: r.nome, categoria: r.categoria || "", grupo: r.grupo || "", emoji: r.emoji || "🎁", foto: r.foto || "",
          descricao: r.descricao || "", meta: parseValor(r.meta),
          arrecadado: 0, pendente: 0, pessoas: 0,
        };
      });
      var livre = C.itemLivre || { id: "casa", nome: "Para a casa toda", emoji: "🏡", descricao: "" };
      var itemLivre = { id: norm(livre.id), nome: livre.nome, emoji: livre.emoji, foto: "",
        descricao: livre.descricao, meta: 0, arrecadado: 0, pendente: 0, pessoas: 0, livre: true };
      porId = {};
      itens.forEach(function (i) { porId[i.id] = i; });
      var pers = C.itemPersonalizado || { id: "outro", nome: "Escolha você o presente", emoji: "🎁", descricao: "" };
      var itemPers = { id: norm(pers.id), nome: pers.nome, emoji: pers.emoji, foto: "",
        descricao: pers.descricao, meta: 0, arrecadado: 0, pendente: 0, pessoas: 0, livre: true, personalizado: true };
      porId[itemLivre.id] = itemLivre;
      porId[itemPers.id] = itemPers;
      itens = [itemLivre, itemPers].concat(itens); // opções livres aparecem primeiro

      // Cada linha da planilha: status vazio = em andamento, "ok" = confirmado, "não" = descartado.
      contribs = res[1].map(lerContribuicao).filter(function (c) { return c.estado !== "descartado" && c.valor > 0; });
      contribs = contribs.concat(meusPendentesAindaNaoNaPlanilha(contribs));

      var pessoasPorItem = {};
      contribs.forEach(function (c) {
        var it = porId[c.itemId] || porId[norm(livre.id)]; // item desconhecido conta como "casa toda"
        if (c.estado === "confirmado") it.arrecadado += c.valor; else it.pendente += c.valor;
        pessoasPorItem[it.id] = pessoasPorItem[it.id] || {};
        pessoasPorItem[it.id][ehAnonimo(c.nome) ? "anon" + Math.random() : norm(c.nome)] = 1;
        c.itemNome = c.presente ? c.presente : it.nome;
      });
      itens.forEach(function (i) { i.pessoas = Object.keys(pessoasPorItem[i.id] || {}).length; });
      renderTudo();
      $("#erro").hidden = true;
      $("#atualizado").textContent = "atualizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    }).catch(function (e) {
      console.error(e);
      var box = $("#erro");
      box.textContent = "Não conseguimos carregar a lista agora. Atualize a página em instantes. 🙏";
      box.hidden = false;
    });
  }

  var SIM = ["ok", "sim", "s", "x", "confirmado", "confirmada", "true", "pago"];
  var NAO = ["nao", "n", "no", "cancelado", "cancelada", "descartado", "nao recebido", "false"];

  function lerContribuicao(r) {
    var estado;
    if ("status" in r) {               // planilha nova (formulário): vazio = em andamento
      var s = norm(r.status);
      estado = SIM.indexOf(s) >= 0 ? "confirmado" : NAO.indexOf(s) >= 0 ? "descartado" : "pendente";
    } else {                           // formato antigo: coluna "confirmado" (vazio = confirmado)
      var cf = norm(r.confirmado);
      estado = cf === "" || SIM.indexOf(cf) >= 0 ? "confirmado" : "descartado";
    }
    var data = r.data || r["carimbo de data/hora"] || r.timestamp || r["carimbo de data/hora (timestamp)"] || "";
    // Presente escolhido pelo convidado chega como "outro: Jogo de pratos"
    var bruto = String(r.item_id || r.item || "").trim(), presente = "", codigo = "";
    var mc = bruto.match(/\s*#([A-Za-z0-9]{3,6})$/); // código do carrinho (vários itens, um Pix)
    if (mc) { codigo = mc[1].toUpperCase(); bruto = bruto.slice(0, mc.index).trim(); }
    var mp = bruto.match(/^([^:]+):\s*(.+)$/);
    if (mp) { bruto = mp[1]; presente = mp[2].trim().slice(0, 60); }
    return {
      data: String(data).split(" ")[0], nome: (r.nome || "").trim() || ANON,
      itemId: norm(bruto), presente: presente, valor: parseValor(r.valor), estado: estado, codigo: codigo,
      mensagem: String(r.mensagem || r.cartinha || r.recado || "").trim().slice(0, 600),
    };
  }

  // ---------- Pendentes deste aparelho (retorno imediato para quem acabou de contribuir) ----------
  var CHAVE_LOCAL = "cha-casa-pendentes";
  function lerLocais() {
    try { return JSON.parse(localStorage.getItem(CHAVE_LOCAL) || "[]"); } catch (e) { return []; }
  }
  function salvarLocais(l) { try { localStorage.setItem(CHAVE_LOCAL, JSON.stringify(l)); } catch (e) {} }
  function meusPendentesAindaNaoNaPlanilha(daPlanilha) {
    if (!formularioAtivo()) return [];
    var agora = Date.now(), usados = {};
    var locais = lerLocais().filter(function (p) { return agora - p.ts < 60 * 60 * 1000; }); // guarda por até 1 h
    var restantes = locais.filter(function (p) {
      // já chegou na planilha? (mesmo item, nome e valor)
      for (var i = 0; i < daPlanilha.length; i++) {
        var c = daPlanilha[i];
        if (!usados[i] && c.itemId === p.itemId && norm(c.presente) === norm(p.presente) && norm(c.nome) === norm(p.nome) && Math.abs(c.valor - p.valor) < 0.01) {
          usados[i] = 1; return false;
        }
      }
      return true;
    });
    salvarLocais(restantes);
    return restantes.map(function (p) {
      return { data: "agora", nome: p.nome, itemId: p.itemId, presente: p.presente || "", valor: p.valor, estado: "pendente" };
    });
  }

  function ehAnonimo(n) { var x = norm(n); return x === "anonimo" || x === "anonima" || x === ""; }

  // ---------------- Renderização ----------------
  // Barra com duas partes: confirmado (cheia) + em andamento (listrada).
  function novaBarra(rotulo, grande) {
    var pb = el("div", "progress" + (grande ? " big" : ""));
    pb.setAttribute("role", "progressbar"); pb.setAttribute("aria-valuemin", "0"); pb.setAttribute("aria-valuemax", "100");
    if (rotulo) pb.setAttribute("aria-label", rotulo);
    pb.append(el("span", "conf"), el("span", "pend"));
    return pb;
  }
  function barra(container, pctConf, pctPend) {
    var c = Math.max(0, Math.min(100, pctConf));
    var p = Math.max(0, Math.min(100 - c, pctPend || 0));
    container.setAttribute("aria-valuenow", Math.round(c));
    container.setAttribute("aria-valuetext", Math.floor(c) + "%" + (p ? ", mais " + Math.floor(p) + "% aguardando confirmação" : ""));
    requestAnimationFrame(function () {
      container.querySelector(".conf").style.width = c + "%";
      container.querySelector(".pend").style.width = p + "%";
    });
  }
  function textoPendente(v) {
    var s = el("span", "pend-txt"); s.append("⏳ + ", el("b", null, brl(v)), " aguardando confirmação"); return s;
  }

  function renderTudo() { renderTotal(); renderOpcoes(); renderChips(); renderItens(); renderCartinhas(); renderMural(); }

  // Um emoji a cada 5% (0–4%, 5–9%, … 95–99%, 100%+): obra no começo, depois cada vez mais feliz.
  var EMOJIS_ACONCHEGO = ["🚧", "🏗️", "🔨", "🙂", "😊", "😀", "😃", "😄", "😁", "🤗",
    "😍", "🥰", "💕", "💖", "💗", "💞", "😻", "🥹", "🤩", "🤩✨", "🥳🎉"];
  function sortear(lista) { return lista[Math.floor(Math.random() * lista.length)]; }

  // Foto da capa sorteada a cada visita.
  (function () {
    var fotos = C.fotosCapa || [], box = $("#hero-foto");
    if (!fotos.length || !box) return;
    var src = sortear(fotos), img = new Image();
    img.onload = function () { box.style.backgroundImage = "url('" + src + "')"; $(".hero").classList.add("com-foto"); };
    img.src = src;
  })();

  function renderTotal() {
    var meta = 0, arrec = 0, pend = 0;
    itens.forEach(function (i) { meta += i.meta; arrec += i.arrecadado; pend += i.pendente; });
    if (Number(C.metaGeral) > 0) meta = Number(C.metaGeral); // meta geral definida no config.js
    var pessoas = {};
    contribs.forEach(function (c) { pessoas[ehAnonimo(c.nome) ? "a" + Math.random() : norm(c.nome)] = 1; });
    // Mostra só porcentagem ("aconchegante"), nunca valores: a meta fica em segredo.
    var pct = meta ? (arrec / meta) * 100 : 0, pctP = meta ? (pend / meta) * 100 : 0;
    function arred(x) { return x <= 0 ? 0 : Math.max(1, Math.floor(x)); }
    barra($("#total-bar"), pct, pctP);
    var s = $("#total-stats"); s.textContent = "";
    var cor = pct >= 100 ? "festa" : pct > 50 ? "coracao" : pct >= 15 ? "feliz" : "ixi";
    var nivel = [cor, EMOJIS_ACONCHEGO[Math.min(20, Math.floor(Math.min(pct, 100) / 5))]];
    var tp = $("#total-pct"); tp.textContent = arred(pct) + "%"; tp.className = "total-pct nivel-" + nivel[0];
    var te = $("#total-emoji"); te.textContent = nivel[1]; te.classList.remove("pula"); void te.offsetWidth; te.classList.add("pula");
    var frases = (pct >= 100 ? C.frasesCompleto : C.frases) || [];
    var fr = $("#total-frase"), modo = pct >= 100 ? "100" : "andamento";
    if (fr && frases.length && fr.dataset.modo !== modo) { fr.dataset.modo = modo; fr.textContent = sortear(frases); }
    if (pct >= 100) s.append(el("span", null, "✨ Passamos dos 100%!"));
    if (pend > 0) s.append(el("span", "pend-txt", "⏳ + " + arred(pctP) + "% a caminho (aguardando confirmação)"));
    var np = Object.keys(pessoas).length;
    s.append(el("span", null, np ? "💛 " + plural(np, "pessoa contribuiu", "pessoas contribuíram") : "💛 Seja a primeira pessoa a contribuir!"));
    $("#legenda").hidden = !(pend > 0);
  }

  function renderChips() {
    var cats = [];
    itens.forEach(function (i) { if (i.categoria && cats.indexOf(i.categoria) < 0) cats.push(i.categoria); });
    var box = $("#chips"); box.textContent = "";
    if (cats.length < 2) return;
    if (filtro && cats.indexOf(filtro) < 0) filtro = "";
    [""].concat(cats).forEach(function (c) {
      var b = el("button", "chip" + (c === filtro ? " ativo" : ""), c === "" ? "Todos" : c);
      b.type = "button"; b.setAttribute("aria-pressed", c === filtro);
      b.addEventListener("click", function () { filtro = c; renderChips(); renderItens(); });
      box.append(b);
    });
  }

  function falta(it) { return it.livre ? 0 : Math.max(0, Math.round((it.meta - it.arrecadado - it.pendente) * 100) / 100); }

  // Início: as duas opções livres + o cartão que leva à lista de sugestões.
  function renderOpcoes() {
    var g = $("#opcoes-grid"); g.textContent = "";
    itens.filter(function (it) { return it.livre; }).forEach(function (it) { g.append(cardItem(it)); });
    var sugestoes = itens.filter(function (it) { return !it.livre; });
    var abertas = sugestoes.filter(function (it) { return falta(it) > 0; }).length;
    var card = el("a", "card item opcao-lista"); card.href = "#sugestoes";
    var top = el("div", "item-top");
    top.append(el("div", "item-emoji", "📋"));
    var tt = el("div"); tt.append(el("h3", null, "Escolher da nossa lista"));
    tt.append(el("div", "meta", plural(sugestoes.length, "sugestão pronta", "sugestões prontas") + (abertas < sugestoes.length ? " · " + abertas + " ainda abertas" : "")));
    top.append(tt); card.append(top);
    var prev = el("div", "previa");
    var vistos = {};
    sugestoes.forEach(function (it) { if (!vistos[it.categoria] && Object.keys(vistos).length < 8) { vistos[it.categoria] = 1; prev.append(el("span", null, it.emoji)); } });
    card.append(prev);
    card.append(el("p", "desc", "Da cozinha à lavanderia: panelas, toalhas, eletros, móveis… Itens de todos os valores, de R$ 15 a R$ 3.500."));
    card.append(el("span", "btn", "Ver as sugestões →"));
    g.append(card);
  }

  function renderItens() {
    var lista = $("#lista-itens"); lista.textContent = "";
    var q = norm($("#busca") ? $("#busca").value : "");
    var visiveis = itens.filter(function (it) {
      if (it.livre) return false; // opções livres ficam no início
      if (q && norm(it.nome + " " + it.categoria + " " + it.grupo).indexOf(q) < 0) return false;
      if (!filtro) return true;
      return it.categoria === filtro;
    });
    if (!visiveis.length) { lista.append(el("p", "vazio", "Nenhum item encontrado. Que tal usar “Escolha você o presente”? 🎁")); return; }
    var ultimo = null;
    visiveis.forEach(function (it) {
      var titulo = (filtro ? "" : it.categoria) + (it.grupo ? (filtro ? "" : " · ") + it.grupo : "");
      if (titulo && titulo !== ultimo) { lista.append(el("h3", "grupo-h", titulo)); ultimo = titulo; }
      lista.append(linhaItem(it));
    });
  }

  // Versão compacta para a lista grande de sugestões.
  function linhaItem(it) {
    var completo = it.meta > 0 && it.arrecadado >= it.meta;
    var row = el("article", "linha" + (completo ? " completo" : ""));
    row.append(el("div", "linha-emoji", it.emoji));
    var meio = el("div", "linha-meio");
    meio.append(el("h4", null, it.nome));
    var pct = it.meta ? (it.arrecadado / it.meta) * 100 : 0;
    var pb = novaBarra("Progresso de " + it.nome); meio.append(pb);
    barra(pb, pct, it.meta ? (it.pendente / it.meta) * 100 : 0);
    var info = brl(it.arrecadado) + " de " + brl(it.meta);
    var sm = el("small", null, info);
    if (it.pendente > 0) sm.append(el("span", "pend-txt", " · ⏳ +" + brl(it.pendente)));
    meio.append(sm);
    row.append(meio);
    if (completo) row.append(el("span", "linha-ok", "🎉 Completa"));
    else {
      var b = el("button", "btn btn-mini", "Contribuir"); b.type = "button";
      b.setAttribute("aria-label", "Contribuir para " + it.nome);
      b.addEventListener("click", function () { abrir(it); });
      row.append(b);
    }
    return row;
  }

  function cardItem(it) {
      var card = el("article", "card item" + (it.livre ? " livre" : ""));
      var top = el("div", "item-top");
      if (it.foto) {
        var fig = el("div", "item-foto"), img = el("img");
        img.src = it.foto; img.alt = it.nome; img.loading = "lazy";
        img.onerror = function () { fig.remove(); }; // foto quebrada: fica só o emoji
        fig.append(img); card.append(fig);
      }
      var emo = el("div", "item-emoji", it.emoji);
      var tt = el("div"); tt.append(el("h3", null, it.nome));
      tt.append(el("div", "meta", it.livre ? "Valor livre · sem meta" : "Meta: " + brl(it.meta)));
      top.append(emo, tt); card.append(top);
      if (it.descricao) card.append(el("p", "desc", it.descricao));

      var completo = !it.livre && it.meta > 0 && it.arrecadado >= it.meta;
      var ajudou = it.pessoas ? "👥 " + plural(it.pessoas, "pessoa ajudou", "pessoas ajudaram") : "Seja a primeira pessoa a ajudar!";
      var st = el("div", "stats");
      if (!it.livre) {
        var pct = it.meta ? (it.arrecadado / it.meta) * 100 : 0;
        var pb = novaBarra("Progresso de " + it.nome); card.append(pb);
        barra(pb, pct, it.meta ? (it.pendente / it.meta) * 100 : 0);
        st.append(el("span", "pct", Math.floor(Math.min(pct, 100)) + "%"));
        var a = el("span"); a.append(el("b", null, brl(it.arrecadado)), " confirmados"); st.append(a);
        if (it.pendente > 0) st.append(textoPendente(it.pendente));
        if (!completo && falta(it) > 0) st.append(el("span", null, "Faltam " + brl(falta(it))));
      } else {
        var a2 = el("span"); a2.append(el("b", null, brl(it.arrecadado)), it.personalizado ? " em presentes escolhidos" : " para a casa"); st.append(a2);
        if (it.pendente > 0) st.append(textoPendente(it.pendente));
      }
      st.append(el("span", null, ajudou));
      card.append(st);
      if (completo) {
        card.classList.add("completo");
        card.append(el("div", "selo", "🎉 Cota completa! Obrigado!"));
      } else {
        if (!it.livre && falta(it) === 0) card.append(el("div", "selo selo-quase", "⏳ Quase lá! Aguardando confirmação dos últimos Pix."));
        var btn = el("button", "btn", it.personalizado ? "Escolher meu presente" : it.livre ? "Contribuir com valor livre" : "Contribuir");
        btn.type = "button";
        btn.addEventListener("click", function () { abrir(it); });
        card.append(btn);
      }
      return card;
  }

  // Cartinhas: só as de contribuições confirmadas (assim vocês aprovam antes de aparecer).
  function cartinhas() {
    return contribs.filter(function (c) { return c.estado === "confirmado" && c.mensagem; }).reverse();
  }
  function cardCartinha(c) {
    var it = porId[c.itemId];
    var card = el("article", "cartinha");
    card.append(el("p", "cartinha-texto", c.mensagem));
    var ass = el("div", "cartinha-ass");
    ass.append(el("b", null, "— " + (ehAnonimo(c.nome) ? ANON : c.nome)));
    // Compra do carrinho: a cartinha é uma só, mas mostra todos os itens daquele Pix (mesmo código).
    var doPix = c.codigo ? contribs.filter(function (o) { return o.codigo === c.codigo && norm(o.nome) === norm(c.nome); }) : [c];
    var itensTxt = doPix.map(function (o) { var i2 = porId[o.itemId]; return (i2 ? i2.emoji + " " : "") + (o.presente || o.itemNome); }).join(" + ");
    ass.append(el("small", null, itensTxt + (c.data ? " · " + c.data : "")));
    card.append(ass);
    return card;
  }
  function renderCartinhas() {
    var lista = cartinhas(), car = $("#carrossel"), todas = $("#todas-cartinhas");
    car.textContent = ""; todas.textContent = "";
    if (!lista.length) {
      car.append(el("p", "vazio", "Ainda não tem cartinhas. Deixe a primeira ao contribuir! 💛"));
      $("#ver-cartinhas").hidden = true; $("#cart-dica").hidden = true;
      todas.append(el("p", "vazio", "Ainda não tem cartinhas."));
      return;
    }
    lista.slice(0, C.cartinhasNoInicio || 8).forEach(function (c) { car.append(cardCartinha(c)); });
    lista.forEach(function (c) { todas.append(cardCartinha(c)); });
    $("#ver-cartinhas").hidden = false;
    $("#ver-cartinhas").textContent = "Ver todas as cartinhas (" + lista.length + ")";
    $("#cart-dica").hidden = lista.length < 2;
  }

  function renderMural() {
    var ul = $("#mural"); ul.textContent = "";
    var lista = contribs.slice().reverse().slice(0, C.tamanhoMural || 30); // mais recentes primeiro (últimas linhas)
    if (!lista.length) { ul.append(el("li", "vazio", "O mural está esperando a primeira contribuição.")); return; }
    lista.forEach(function (c) {
      var it = porId[c.itemId];
      var li = el("li", c.estado === "pendente" ? "pendente" : null);
      li.append(el("span", "pos", it ? it.emoji : "🎁"));
      var q = el("span", "quem");
      q.append(el("b", null, ehAnonimo(c.nome) ? ANON : c.nome));
      q.append(el("small", null, (c.presente ? c.presente + " (presente escolhido)" : c.itemNome) + (c.data ? " · " + c.data : "")));
      if (c.estado === "pendente") q.append(el("span", "tag", "⏳ aguardando confirmação"));
      li.append(q, el("span", "quanto", brl(c.valor)));
      ul.append(li);
    });
  }

  // ---------------- Carrinho (vários itens, um Pix só) ----------------
  var CHAVE_CARRINHO = "cha-casa-carrinho";
  function lerCarrinho() {
    try {
      var c = JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || "[]");
      return c.filter(function (x) { return Date.now() - (x.ts || 0) < 3 * 24 * 60 * 60 * 1000; }); // guarda por 3 dias
    } catch (e) { return []; }
  }
  function salvarCarrinho(c) { try { localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(c)); } catch (e) {} renderCarrinhoBarra(); }
  function totalCarrinho(c) { return c.reduce(function (t, x) { return t + x.valor; }, 0); }
  function nomeNoCarrinho(x) { return x.presente || x.nome; }
  function adicionarAoCarrinho() {
    var c = lerCarrinho(), it = atual.item;
    var chave = it.id + "|" + norm(atual.presente);
    c = c.filter(function (x) { return x.itemId + "|" + norm(x.presente) !== chave; }); // mesmo item: troca o valor
    c.push({ itemId: it.id, nome: it.nome, emoji: it.emoji, presente: atual.presente || "", valor: atual.valor, ts: Date.now() });
    salvarCarrinho(c);
    fechar();
    toast("🛒 " + nomeNoCarrinho(c[c.length - 1]) + " adicionado ao carrinho!");
  }
  function renderCarrinhoBarra() {
    var c = lerCarrinho(), bar = $("#carrinho-barra");
    bar.hidden = !c.length;
    document.body.classList.toggle("com-carrinho", !!c.length);
    if (!c.length) return;
    $("#cb-n").textContent = plural(c.length, "item", "itens");
    $("#cb-total").textContent = brl(totalCarrinho(c));
  }
  function renderCarrinhoLista() {
    var c = lerCarrinho(), ul = $("#carrinho-lista"); ul.textContent = "";
    if (!c.length) { fechar(); return; }
    c.forEach(function (x, i) {
      var li = el("li");
      li.append(el("span", "ce", x.emoji));
      var n = el("span", "cn"); n.append(el("b", null, nomeNoCarrinho(x)));
      if (x.presente) n.append(el("small", null, "presente escolhido"));
      li.append(n, el("span", "cv", brl(x.valor)));
      var rm = el("button", "cx", "×"); rm.type = "button"; rm.setAttribute("aria-label", "Remover " + nomeNoCarrinho(x));
      rm.addEventListener("click", function () { var l = lerCarrinho(); l.splice(i, 1); salvarCarrinho(l); renderCarrinhoLista(); });
      li.append(rm); ul.append(li);
    });
    $("#carrinho-total").textContent = brl(totalCarrinho(c));
    $("#sheet-title").textContent = "Carrinho · " + plural(c.length, "item", "itens");
  }
  function abrirCarrinho() {
    atual = { item: { id: "carrinho", nome: "seu carrinho", emoji: "🛒" }, valor: 0, nome: atual.nome || "", presente: "", carrinho: null };
    $("#sheet-emoji").textContent = "🛒";
    renderCarrinhoLista();
    if (!lerCarrinho().length) return;
    passo("c");
    $("#modal").hidden = false;
    document.body.classList.add("travado");
  }
  function codigoCompra() {
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)];
    return s;
  }

  // ---------------- Fluxo de contribuição ----------------
  function passo(n) {
    document.querySelectorAll(".passo").forEach(function (p) { p.hidden = p.getAttribute("data-passo") !== String(n); });
    $(".sheet").scrollTop = 0;
  }

  function abrir(it) {
    atual = { item: it, valor: 0, nome: atual.nome || "", presente: "" };
    $("#presente-campo").hidden = !it.personalizado; $("#presente").value = ""; $("#presente-erro").hidden = true;
    $("#cartinha-campo").hidden = !cartinhaAtiva();
    $("#cartinha").value = ""; $("#cartinha-n").textContent = "0";
    $("#sheet-emoji").textContent = it.emoji;
    $("#sheet-title").textContent = it.nome;
    $("#valor").value = ""; $("#valor-erro").hidden = true; $("#nome-erro").hidden = true;
    var at = $("#atalhos"); at.textContent = "";
    var vals = (it.livre || it.personalizado) && C.valoresAtalhoLivres ? C.valoresAtalhoLivres : (C.valoresAtalho || [20, 50, 100]);
    at.style.setProperty("--n", vals.length);
    vals.forEach(function (v) {
      var b = el("button", null, brlCurto(v)); b.type = "button";
      b.addEventListener("click", function () { escolherValor(v, b); });
      at.append(b);
    });
    var f = falta(it);
    if (f > 0) {
      var bf = el("button", "falta", "Completar a cota: " + brl(f)); bf.type = "button";
      bf.addEventListener("click", function () { escolherValor(f, bf); });
      at.append(bf);
    }
    passo(1);
    $("#modal").hidden = false;
    document.body.classList.add("travado");
  }

  function escolherValor(v, botao) {
    atual.valor = v;
    $("#valor").value = v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    document.querySelectorAll("#atalhos button").forEach(function (b) { b.classList.toggle("ativo", b === botao); });
    $("#valor-erro").hidden = true;
  }

  function fechar() {
    $("#modal").hidden = true;
    document.body.classList.remove("travado");
  }

  function linkWhatsApp() {
    var num = String(C.whatsapp || "").replace(/\D/g, "");
    if (atual.carrinho) {
      var linhas = atual.carrinho.map(function (x) { return "• " + brl(x.valor) + " – " + nomeNoCarrinho(x); }).join("\n");
      var m = "Oi Diego e Izumi! Acabei de fazer um Pix de " + brl(atual.valor) + " para estes itens:\n" + linhas +
        "\n\nMeu nome: " + atual.nome + ". (código " + atual.codigo + ")" + (atual.mensagem ? "\n\n💌 " + atual.mensagem : "");
      return "https://wa.me/" + num + "?text=" + encodeURIComponent(m);
    }
    var it = atual.item;
    var alvo = it.personalizado ? "um presente que eu escolhi: " + atual.presente
      : it.livre ? "a casa toda (valor livre)" : "o item " + it.nome;
    var msg = "Oi Diego e Izumi! Acabei de contribuir com " + brl(atual.valor) + " para " + alvo +
      ". Meu nome: " + atual.nome + "." + (atual.mensagem ? "\n\n💌 " + atual.mensagem : "");
    var num = String(C.whatsapp || "").replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }

  function copiar() {
    var txt = C.pixCopiaECola || "";
    var ok = function () { toast("Código Pix copiado! Agora cole no app do seu banco."); };
    var plano_b = function () {
      var ta = $("#pix-codigo");
      ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length);
      try { document.execCommand("copy") ? ok() : toast("Selecione o código acima e copie manualmente."); }
      catch (e) { toast("Selecione o código acima e copie manualmente."); }
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, plano_b);
    else plano_b();
  }

  // ---------------- Registro automático no Formulário Google ----------------
  // config.js -> formularioLinkPreenchido: link "pré-preenchido" do formulário, gerado com
  // item_id = ITEM, nome = NOME, valor = VALOR. Daqui tiramos o endereço e o código de cada campo.
  var form = null;
  function formularioAtivo() {
    if (form !== null) return !!form.url;
    form = {};
    var link = String(C.formularioLinkPreenchido || "").trim();
    var m = link.match(/^(https:\/\/docs\.google\.com\/forms\/(?:u\/\d+\/)?d\/e\/[\w-]+)\/viewform\?(.+)$/);
    if (!m) { if (link) console.warn("formularioLinkPreenchido inválido"); return false; }
    var campos = {};
    m[2].split("&").forEach(function (par) {
      var kv = par.split("="), k = decodeURIComponent(kv[0] || ""), v = norm(decodeURIComponent((kv[1] || "").replace(/\+/g, " ")));
      if (/^entry\.\d+$/.test(k)) campos[v] = k;
    });
    if (!campos.item || !campos.nome || !campos.valor) { console.warn("Link pré-preenchido sem ITEM/NOME/VALOR"); return false; }
    form = { url: m[1] + "/formResponse", item: campos.item, nome: campos.nome, valor: campos.valor, mensagem: campos.mensagem || "" };
    return true;
  }

  function registrarNoFormulario() {
    if (!formularioAtivo() || atual.enviado) return !!atual.enviado;
    atual.enviado = true; // evita registro duplicado se tocar duas vezes
    if (atual.carrinho) {
      var locaisC = lerLocais();
      atual.carrinho.forEach(function (x, i) {
        var cp = new URLSearchParams();
        cp.append(form.item, x.itemId + (x.presente ? ": " + x.presente : "") + " #" + atual.codigo);
        cp.append(form.nome, atual.nome);
        cp.append(form.valor, x.valor.toFixed(2).replace(".", ","));
        if (i === 0 && form.mensagem && atual.mensagem) cp.append(form.mensagem, atual.mensagem); // cartinha só uma vez
        enviarForm(cp);
        locaisC.push({ itemId: x.itemId, presente: x.presente, nome: atual.nome, valor: x.valor, ts: Date.now() });
      });
      salvarLocais(locaisC);
      salvarCarrinho([]);
      carregar();
      return true;
    }
    var corpo = new URLSearchParams();
    corpo.append(form.item, atual.item.id + (atual.presente ? ": " + atual.presente : ""));
    corpo.append(form.nome, atual.nome);
    corpo.append(form.valor, atual.valor.toFixed(2).replace(".", ","));
    if (form.mensagem && atual.mensagem) corpo.append(form.mensagem, atual.mensagem);
    enviarForm(corpo);
    var locais = lerLocais();
    locais.push({ itemId: atual.item.id, presente: atual.presente, nome: atual.nome, valor: atual.valor, ts: Date.now() });
    salvarLocais(locais);
    carregar(); // já mostra a barra subindo neste aparelho
    return true;
  }

  function enviarForm(corpo) {
    try {
      fetch(form.url, { method: "POST", mode: "no-cors", keepalive: true, body: corpo })
        .catch(function () { if (navigator.sendBeacon) navigator.sendBeacon(form.url, corpo); });
    } catch (e) { if (navigator.sendBeacon) navigator.sendBeacon(form.url, corpo); }
  }

  function cartinhaAtiva() { return formularioAtivo() && !!form.mensagem; }

  var toastTimer;
  function toast(t) {
    var e = $("#toast"); e.textContent = t; e.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { e.hidden = true; }, 3200);
  }

  function ligarEventos() {
    $("#valor").addEventListener("input", function () {
      atual.valor = parseValor(this.value);
      document.querySelectorAll("#atalhos button").forEach(function (b) { b.classList.remove("ativo"); });
    });
    function passo1Ok() {
      if (atual.item.personalizado) {
        atual.presente = $("#presente").value.replace(/[\s:#]+/g, " ").trim();
        if (atual.presente.length < 2) { $("#presente-erro").hidden = false; $("#presente").focus(); return false; }
      }
      atual.valor = parseValor($("#valor").value);
      if (atual.valor < 1) { $("#valor-erro").hidden = false; return false; }
      return true;
    }
    $("#ir-2").addEventListener("click", function () { if (passo1Ok()) passo(2); });
    $("#add-carrinho").addEventListener("click", function () { if (passo1Ok()) adicionarAoCarrinho(); });
    $("#carrinho-barra").addEventListener("click", abrirCarrinho);
    $("#finalizar").addEventListener("click", function () {
      var c = lerCarrinho(); if (!c.length) return;
      atual.carrinho = c; atual.valor = Math.round(totalCarrinho(c) * 100) / 100; atual.codigo = codigoCompra();
      atual.item = { id: "carrinho", nome: plural(c.length, "item", "itens") + " do carrinho", emoji: "🛒" };
      $("#cartinha-campo").hidden = !cartinhaAtiva();
      $("#cartinha").value = ""; $("#cartinha-n").textContent = "0"; $("#nome-erro").hidden = true;
      passo(2);
    });
    $("#anonimo").addEventListener("change", function () {
      $("#nome").disabled = this.checked; $("#nome-erro").hidden = true;
    });
    $("#ir-3").addEventListener("click", function () {
      var anon = $("#anonimo").checked, n = $("#nome").value.trim();
      if (!anon && !n) { $("#nome-erro").hidden = false; return; }
      atual.nome = anon ? ANON : n;
      atual.mensagem = cartinhaAtiva() ? $("#cartinha").value.trim().slice(0, 500) : "";
      $("#valor-destaque").textContent = brl(atual.valor);
      var link = linkWhatsApp();
      $("#ja-fiz").href = link; $("#ja-fiz-2").href = link;
      passo(3);
    });
    $("#copiar").addEventListener("click", copiar);
    // Link real (<a target=_blank>) para não ser bloqueado no iPhone/WhatsApp; depois mostra o obrigado.
    $("#ja-fiz").addEventListener("click", function () {
      $("#obrigado-texto").textContent = "Sua contribuição de " + brl(atual.valor) + " para " + (atual.presente || atual.item.nome) +
        " significa muito pra gente" + (atual.nome !== ANON ? ", " + atual.nome : "") + "!";
      var registrou = registrarNoFormulario();
      $("#obrigado-status").textContent = registrou
        ? "Ela já aparece no site como ⏳ “aguardando confirmação” e vira ✅ confirmada assim que conferirmos o Pix no extrato. Para os outros convidados, pode levar alguns minutos para aparecer."
        : "Sua contribuição vai aparecer nas barras e no mural assim que conferirmos o Pix no extrato. Isso pode levar algumas horas — tenha paciência com a gente! 😊";
      setTimeout(function () { passo(4); }, 300);
    });
    document.querySelectorAll("[data-voltar]").forEach(function (b) {
      b.addEventListener("click", function () {
        var alvo = b.getAttribute("data-voltar");
        passo(alvo === "1" && atual.carrinho ? "c" : alvo);
      });
    });
    document.querySelectorAll("[data-fechar]").forEach(function (b) { b.addEventListener("click", fechar); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("#modal").hidden) fechar(); });
  }

  // ---------------- Duas telas: início e lista (#lista) ----------------
  // O botão "voltar" do celular volta da lista para o início.
  // Telas: início, #sugestoes (lista) e #cartinhas. O "voltar" do celular volta ao início.
  var telaAtual = "inicio";
  function mostrarTela() {
    var h = location.hash, tela = h === "#sugestoes" ? "lista" : h === "#cartinhas" ? "cartinhas" : "inicio";
    var anterior = telaAtual; telaAtual = tela;
    if (tela !== "inicio" && anterior !== tela) veioDoInicio = anterior === "inicio";
    $("#inicio").hidden = tela !== "inicio"; $(".hero").hidden = tela !== "inicio";
    $("#lista").hidden = tela !== "lista"; $("#tela-cartinhas").hidden = tela !== "cartinhas";
    if (tela !== "inicio") { window.scrollTo({ top: 0, behavior: "instant" }); return; }
    var alvo = h && h.length > 1 ? document.getElementById(h.slice(1)) : null;
    if (!alvo && anterior === "lista") alvo = $("#opcoes");
    if (!alvo && anterior === "cartinhas") alvo = $(".cartinhas-home");
    if (alvo) setTimeout(function () { alvo.scrollIntoView({ behavior: "instant", block: "start" }); }, 30);
  }
  var veioDoInicio = false;
  function voltarInicio(e) {
    e.preventDefault();
    if (veioDoInicio) history.back(); // mantém o "voltar" do celular coerente
    else location.hash = "";
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", mostrarTela);
  document.querySelectorAll("[data-voltar-inicio]").forEach(function (a) { a.addEventListener("click", voltarInicio); });
  $("#busca").addEventListener("input", renderItens);
  $("#cartinha").addEventListener("input", function () { $("#cartinha-n").textContent = this.value.length; });

  // QR Code aberto só em telas grandes (no celular o importante é o copia e cola)
  $("#qr").open = window.matchMedia("(min-width: 620px)").matches;

  preencherTextos();
  ligarEventos();
  mostrarTela();
  renderCarrinhoBarra();
  carregar();
  // Recarrega os dados a cada 5 minutos se a página ficar aberta.
  setInterval(function () { if ($("#modal").hidden) carregar(); }, 5 * 60 * 1000);
})();
