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

  function baixarCSV(url, local) {
    var u = url && url.trim() ? url.trim() : local;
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
          id: norm(r.id), nome: r.nome, categoria: r.categoria || "", emoji: r.emoji || "🎁", foto: r.foto || "",
          descricao: r.descricao || "", meta: parseValor(r.meta),
          arrecadado: 0, pessoas: 0,
        };
      });
      var livre = C.itemLivre || { id: "casa", nome: "Para a casa toda", emoji: "🏡", descricao: "" };
      var itemLivre = { id: norm(livre.id), nome: livre.nome, emoji: livre.emoji, foto: "",
        descricao: livre.descricao, meta: 0, arrecadado: 0, pessoas: 0, livre: true };
      porId = {};
      itens.forEach(function (i) { porId[i.id] = i; });
      porId[itemLivre.id] = itemLivre;
      itens.push(itemLivre);

      contribs = res[1].map(function (r) {
        var conf = norm(r.confirmado);
        return {
          data: r.data || "", nome: (r.nome || "").trim() || ANON, itemId: norm(r.item_id || r.item),
          valor: parseValor(r.valor),
          ok: conf === "" || conf === "sim" || conf === "s" || conf === "x" || conf === "ok" || conf === "true",
        };
      }).filter(function (c) { return c.ok && c.valor > 0; });

      var pessoasPorItem = {};
      contribs.forEach(function (c) {
        var it = porId[c.itemId] || porId[norm(livre.id)]; // item desconhecido conta como "casa toda"
        it.arrecadado += c.valor;
        pessoasPorItem[it.id] = pessoasPorItem[it.id] || {};
        pessoasPorItem[it.id][ehAnonimo(c.nome) ? "anon" + Math.random() : norm(c.nome)] = 1;
        c.itemNome = it.nome;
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

  function ehAnonimo(n) { var x = norm(n); return x === "anonimo" || x === "anonima" || x === ""; }

  // ---------------- Renderização ----------------
  function barra(container, pct) {
    var p = Math.max(0, Math.min(100, pct));
    container.setAttribute("aria-valuenow", Math.round(p));
    requestAnimationFrame(function () { container.firstElementChild.style.width = p + "%"; });
  }

  function renderTudo() { renderTotal(); renderChips(); renderItens(); renderRanking(); renderMural(); }

  function renderTotal() {
    var meta = 0, arrec = 0;
    itens.forEach(function (i) { meta += i.meta; arrec += i.arrecadado; });
    var pessoas = {};
    contribs.forEach(function (c) { pessoas[ehAnonimo(c.nome) ? "a" + Math.random() : norm(c.nome)] = 1; });
    var pct = meta ? (arrec / meta) * 100 : 0;
    barra($("#total-bar"), pct);
    var s = $("#total-stats"); s.textContent = "";
    var a = el("span"); a.append(el("span", "pct", Math.floor(pct) + "% ")); s.append(a);
    var b = el("span"); b.append(el("b", null, brl(arrec)), " de " + brl(meta)); s.append(b);
    var np = Object.keys(pessoas).length;
    s.append(el("span", null, np ? "💛 " + plural(np, "pessoa contribuiu", "pessoas contribuíram") : "💛 Seja a primeira pessoa a contribuir!"));
  }

  function renderChips() {
    var cats = [];
    itens.forEach(function (i) { if (i.categoria && cats.indexOf(i.categoria) < 0) cats.push(i.categoria); });
    var box = $("#chips"); box.textContent = "";
    if (cats.length < 2) return;
    if (filtro && cats.indexOf(filtro) < 0) filtro = "";
    ["", "__abertos"].concat(cats).forEach(function (c) {
      var b = el("button", "chip" + (c === filtro ? " ativo" : ""), c === "" ? "Todos" : c === "__abertos" ? "Ainda faltam" : c);
      b.type = "button"; b.setAttribute("aria-pressed", c === filtro);
      b.addEventListener("click", function () { filtro = c; renderChips(); renderItens(); });
      box.append(b);
    });
  }

  function renderItens() {
    var lista = $("#lista-itens"); lista.textContent = "";
    itens.filter(function (it) {
      if (!filtro || it.livre) return true;
      if (filtro === "__abertos") return !(it.meta > 0 && it.arrecadado >= it.meta);
      return it.categoria === filtro;
    }).forEach(function (it) {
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
      if (!it.livre) {
        var pct = it.meta ? (it.arrecadado / it.meta) * 100 : 0;
        var pb = el("div", "progress"); pb.setAttribute("role", "progressbar");
        pb.setAttribute("aria-valuemin", "0"); pb.setAttribute("aria-valuemax", "100");
        pb.setAttribute("aria-label", "Progresso de " + it.nome);
        pb.append(el("span")); card.append(pb); barra(pb, pct);
        var st = el("div", "stats");
        st.append(el("span", "pct", Math.floor(Math.min(pct, 100)) + "%"));
        var a = el("span"); a.append(el("b", null, brl(it.arrecadado)), " arrecadados"); st.append(a);
        if (!completo) st.append(el("span", null, "Faltam " + brl(it.meta - it.arrecadado)));
        st.append(el("span", null, it.pessoas ? "👥 " + plural(it.pessoas, "pessoa ajudou", "pessoas ajudaram") : "Seja a primeira pessoa a ajudar!"));
        card.append(st);
      } else {
        var st2 = el("div", "stats");
        var a2 = el("span"); a2.append(el("b", null, brl(it.arrecadado)), " para a casa"); st2.append(a2);
        st2.append(el("span", null, it.pessoas ? "👥 " + plural(it.pessoas, "pessoa ajudou", "pessoas ajudaram") : "Seja a primeira pessoa a ajudar!"));
        card.append(st2);
      }
      if (completo) {
        card.classList.add("completo");
        card.append(el("div", "selo", "🎉 Cota completa! Obrigado!"));
      } else {
        var btn = el("button", "btn", it.livre ? "Contribuir com valor livre" : "Contribuir");
        btn.type = "button";
        btn.addEventListener("click", function () { abrir(it); });
        card.append(btn);
      }
      lista.append(card);
    });
  }

  function renderRanking() {
    var soma = {};
    contribs.forEach(function (c) {
      if (ehAnonimo(c.nome)) return; // anônimos não entram no Top 10
      var k = norm(c.nome);
      if (!soma[k]) soma[k] = { nome: c.nome, total: 0, n: 0 };
      soma[k].total += c.valor; soma[k].n++;
    });
    var top = Object.keys(soma).map(function (k) { return soma[k]; })
      .sort(function (a, b) { return b.total - a.total; })
      .slice(0, C.tamanhoRanking || 10);
    var ol = $("#ranking"); ol.textContent = "";
    if (!top.length) { ol.append(el("li", "vazio", "Ainda não há contribuições confirmadas. Seja a primeira pessoa! 💛")); return; }
    top.forEach(function (p, i) {
      var li = el("li");
      li.append(el("span", "pos", String(i + 1)));
      var q = el("span", "quem"); q.append(el("b", null, p.nome), el("small", null, plural(p.n, "contribuição", "contribuições")));
      li.append(q, el("span", "quanto", brl(p.total)));
      ol.append(li);
    });
  }

  function renderMural() {
    var ul = $("#mural"); ul.textContent = "";
    var lista = contribs.slice().reverse().slice(0, C.tamanhoMural || 30); // mais recentes primeiro (últimas linhas da planilha)
    if (!lista.length) { ul.append(el("li", "vazio", "O mural está esperando a primeira contribuição.")); return; }
    lista.forEach(function (c) {
      var it = porId[c.itemId];
      var li = el("li");
      li.append(el("span", "pos", it ? it.emoji : "🎁"));
      var q = el("span", "quem"); q.append(el("b", null, ehAnonimo(c.nome) ? ANON : c.nome), el("small", null, c.itemNome + (c.data ? " · " + c.data : "")));
      li.append(q, el("span", "quanto", brl(c.valor)));
      ul.append(li);
    });
  }

  // ---------------- Fluxo de contribuição ----------------
  function passo(n) {
    document.querySelectorAll(".passo").forEach(function (p) { p.hidden = p.getAttribute("data-passo") !== String(n); });
    $(".sheet").scrollTop = 0;
  }

  function abrir(it) {
    atual = { item: it, valor: 0, nome: atual.nome || "" };
    $("#sheet-emoji").textContent = it.emoji;
    $("#sheet-title").textContent = it.nome;
    $("#valor").value = ""; $("#valor-erro").hidden = true; $("#nome-erro").hidden = true;
    var at = $("#atalhos"); at.textContent = "";
    (C.valoresAtalho || [20, 50, 100]).forEach(function (v) {
      var b = el("button", null, brlCurto(v)); b.type = "button";
      b.addEventListener("click", function () { escolherValor(v, b); });
      at.append(b);
    });
    var falta = it.livre ? 0 : Math.round((it.meta - it.arrecadado) * 100) / 100;
    if (falta > 0) {
      var bf = el("button", "falta", "Completar a cota: " + brl(falta)); bf.type = "button";
      bf.addEventListener("click", function () { escolherValor(falta, bf); });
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
    var it = atual.item;
    var alvo = it.livre ? "a casa toda (valor livre)" : "o item " + it.nome;
    var msg = "Oi Diego e Izumi! Acabei de contribuir com " + brl(atual.valor) + " para " + alvo +
      ". Meu nome no ranking: " + atual.nome + ".";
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
    $("#ir-2").addEventListener("click", function () {
      atual.valor = parseValor($("#valor").value);
      if (atual.valor < 1) { $("#valor-erro").hidden = false; return; }
      passo(2);
    });
    $("#anonimo").addEventListener("change", function () {
      $("#nome").disabled = this.checked; $("#nome-erro").hidden = true;
    });
    $("#ir-3").addEventListener("click", function () {
      var anon = $("#anonimo").checked, n = $("#nome").value.trim();
      if (!anon && !n) { $("#nome-erro").hidden = false; return; }
      atual.nome = anon ? ANON : n;
      $("#valor-destaque").textContent = brl(atual.valor);
      var link = linkWhatsApp();
      $("#ja-fiz").href = link; $("#ja-fiz-2").href = link;
      passo(3);
    });
    $("#copiar").addEventListener("click", copiar);
    // Link real (<a target=_blank>) para não ser bloqueado no iPhone/WhatsApp; depois mostra o obrigado.
    $("#ja-fiz").addEventListener("click", function () {
      $("#obrigado-texto").textContent = "Sua contribuição de " + brl(atual.valor) + " para " + atual.item.nome +
        " significa muito pra gente" + (atual.nome !== ANON ? ", " + atual.nome : "") + "!";
      setTimeout(function () { passo(4); }, 300);
    });
    document.querySelectorAll("[data-voltar]").forEach(function (b) {
      b.addEventListener("click", function () { passo(b.getAttribute("data-voltar")); });
    });
    document.querySelectorAll("[data-fechar]").forEach(function (b) { b.addEventListener("click", fechar); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("#modal").hidden) fechar(); });
  }

  preencherTextos();
  ligarEventos();
  carregar();
  // Recarrega os dados a cada 5 minutos se a página ficar aberta.
  setInterval(function () { if ($("#modal").hidden) carregar(); }, 5 * 60 * 1000);
})();
