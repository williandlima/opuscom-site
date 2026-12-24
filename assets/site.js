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
  // quem pede menos movimento: o desenho da abertura fica parado
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var svg = document.querySelector(".planta");
    if (svg && svg.pauseAnimations) svg.pauseAnimations();
  }
})();
