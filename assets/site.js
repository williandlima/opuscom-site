/* OpusCom — site: abas do passeio pelo produto e movimento reduzido. */
(function () {
  var abas = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function mostrar(aba, focar) {
    abas.forEach(function (a) {
      var sel = a === aba;
      a.setAttribute("aria-selected", sel ? "true" : "false");
      a.tabIndex = sel ? 0 : -1;
      document.getElementById(a.getAttribute("aria-controls")).hidden = !sel;
    });
    var chave = aba.id.replace("aba-", "");
    document.querySelectorAll("[data-legenda]").forEach(function (l) { l.hidden = l.getAttribute("data-legenda") !== chave; });
    if (focar) aba.focus();
  }
  abas.forEach(function (aba, i) {
    aba.addEventListener("click", function () { mostrar(aba, false); });
    aba.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowRight") n = abas[(i + 1) % abas.length];
      if (e.key === "ArrowLeft") n = abas[(i - 1 + abas.length) % abas.length];
      if (e.key === "Home") n = abas[0];
      if (e.key === "End") n = abas[abas.length - 1];
      if (n) { e.preventDefault(); mostrar(n, true); }
    });
  });
  // pedido de teste: envia sem sair da página e sempre mostra o que aconteceu
  var form = document.querySelector(".formulario");
  if (form && window.fetch && window.FormData) {
    var aviso = form.querySelector(".aviso-envio");
    var botao = form.querySelector('[type="submit"]');
    var email = form.action.split("/").pop();
    function falhou(motivo) {
      botao.disabled = false;
      aviso.textContent = "Não foi possível enviar agora." + (motivo ? " (" + motivo + ")" : "");
      var corpo = ["nome", "empresa", "email", "whatsapp", "pessoas"].map(function (n) {
        return n + ": " + form.elements[n].value;
      }).join("\n");
      var link = document.createElement("a");
      link.href = "mailto:" + email + "?subject=" + encodeURIComponent("Pedido de teste do OpusCom") + "&body=" + encodeURIComponent(corpo);
      link.textContent = "Enviar o pedido pelo seu e-mail para " + email;
      aviso.appendChild(link);
    }
    form.noValidate = true;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errado = form.querySelector(":invalid");
      if (errado) {
        aviso.textContent = "Preencha o campo \"" + form.querySelector('label[for="' + errado.id + '"]').textContent + "\".";
        errado.focus();
        return;
      }
      var envio = form.getAttribute("data-envio");  // script próprio (email/envio_opuscom.gs)
      var zap = form.getAttribute("data-zap");
      if (zap && !envio) {
        var rotulos = { nome: "Nome", empresa: "Empresa", email: "E-mail", whatsapp: "WhatsApp", pessoas: "Pessoas" };
        var texto = "Quero testar o OpusCom.\n" + Object.keys(rotulos).filter(function (n) { return form.elements[n].value; })
          .map(function (n) { return rotulos[n] + ": " + form.elements[n].value; }).join("\n");
        var endereco = "https://wa.me/" + zap + "?text=" + encodeURIComponent(texto);
        aviso.textContent = "Abrindo o WhatsApp. Lá, toque em enviar.";
        var link = document.createElement("a");
        link.href = endereco;
        link.textContent = "O WhatsApp não abriu? Toque aqui.";
        aviso.appendChild(link);
        window.location.href = endereco;
        return;
      }
      var dados = {};
      new FormData(form).forEach(function (v, k) { if (k !== "_next") dados[k] = v; });
      botao.disabled = true;
      aviso.textContent = "Enviando...";
      var limite = new Promise(function (_, nao) { setTimeout(function () { nao(new Error("sem resposta")); }, 20000); });
      var pedido = envio
        ? fetch(envio, { method: "POST", body: new URLSearchParams(dados) })  // sem cabeçalhos: o Apps Script não aceita pré-consulta
        : fetch("https://formsubmit.co/ajax/" + email, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(dados)
        });
      Promise.race([pedido, limite]).then(function (r) { return r.json(); }).then(function (j) {
        if (String(j.success) === "true") window.location.href = form.elements._next.value;
        else falhou(j.message);
      }).catch(function () { falhou(); });
    });
  }
  // quem pede menos movimento: o desenho da abertura fica parado
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var svg = document.querySelector(".planta");
    if (svg && svg.pauseAnimations) svg.pauseAnimations();
  }
})();
