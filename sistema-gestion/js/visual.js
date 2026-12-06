/* visual.js · colores por tarjeta, barras de progreso y fondo */
/* ================= v6 · colores por tarjeta, barras en mosaicos, fondo acuático ================= */
const ORDEN_COL = ["s", "p", "t", "q"];
function pintarTarjetas(id) {
  const v = $("vista");
  v.querySelectorAll(".vidrio").forEach((c, i) => c.classList.contains("mosaico") || (c.dataset.col = ORDEN_COL[i % 4]));
  const T = D.tareas, cntT = (e) => cnt(T, "estado", e), pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const barras = {
    inicio: () => {
      const hechas = cntT("completada"), curso = cntT("en curso"), av = Math.round((hechas + curso * 0.5) / T.length * 100);
      const ctrl = cnt(D.controles, "estado", "implementado"), ej = D.pruebas.filter((p) => p.resultado !== "pendiente").length;
      const tot = (Date.parse(D.proyecto.entrega) - Date.parse("2026-11-24")) / 864e5, pas = (Date.parse(HOY) - Date.parse("2026-11-24")) / 864e5;
      return [[av, "avance"], [pct(ctrl, D.controles.length), "implementado"], [pct(ej, D.pruebas.length), "ejecutadas"], [Math.round(pas / tot * 100), "tiempo usado"]];
    },
    plan: () => {
      const hitosOk = D.hitos.filter((h) => { const ts = T.filter((t) => t.hito === h.id); return ts.length && ts.every((t) => t.estado === "completada"); }).length;
      const atr = T.filter((t) => t.estado !== "completada" && t.termino < HOY).length;
      return [[pct(hitosOk, D.hitos.length), "hitos cerrados"], [pct(T.length - cntT("pendiente"), T.length), "iniciadas"], [pct(cntT("completada"), T.length), "completadas"], [pct(atr, T.length), "atrasadas"]];
    }
  }[id];
  if (barras) v.querySelectorAll(".mosaico").forEach((m, i) => { const b = barras()[i]; if (!b) return;
    m.insertAdjacentHTML("beforeend", `<div class="progreso" data-tip="${b[1]}: ${b[0]}%"><div style="width:${Math.max(b[0], 2)}%"></div><span>${b[0]}%</span></div>`); });
  conTip(v);
}
function fondoAcuatico() {
  const fx = document.querySelector(".fx");
  fx.insertAdjacentHTML("afterbegin", `<div class="superficie"></div><div class="rayos"></div><div class="causticas"></div><div class="palabra">nimbus</div>`);
  fx.insertAdjacentHTML("beforeend", [[18, 82, 0], [62, 90, 2.3], [84, 78, 4.6]].map(([x, y, d]) => `<span class="onda" style="left:${x}%;top:${y}%;animation-delay:${d}s"></span>`).join(""));
  $("burbujas").innerHTML = Array.from({ length: 26 }, (_, i) => { const t = 6 + (i * 7) % 26;
    return `<span class="burbuja" style="left:${(i * 37 + 5) % 100}%;width:${t}px;height:${t}px;animation-duration:${12 + (i * 5) % 14}s;animation-delay:-${(i * 1.7).toFixed(1)}s;opacity:${0.5 + (i % 5) / 10}"></span>`; }).join("");
}
