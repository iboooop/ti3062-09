/* arranque.js · arranque del sistema: router de secciones e inicio */
let actual = "inicio";
function ir(id) { if (typeof ajusteReal === "function") ajusteReal(); actual = id; menu(id); if (id !== "impl") pararFlujo(); const R = Object.assign({ inicio, plan, impl, cloud, nist }, MODULOS_V8); R[id] ? R[id]() : generico(MODS.find((m) => m.id === id)); if (id === "impl") { implExtra(); implExtra2(); } (HOOKS[id] || []).forEach((f) => f()); pintarTarjetas(id); scrollTo(0, 0); }
document.querySelectorAll("[data-msg]").forEach((b) => (b.onclick = () => aviso(b.dataset.msg + " (mockup)")));
$("pNombre").textContent = D.proyecto.tienda; $("dias").textContent = dias(HOY, D.proyecto.entrega);

/* temas: ahora sí cambian toda la página */
const TEMAS = [["playa", "#ffb3d1", "#8cc9f5"], ["nube", "#ffcde5", "#a2d0ea"], ["musgo", "#819b7e", "#8c9d8d"], ["agua", "#e3c6d6", "#8fb4de"], ["caramelo", "#f4cfe0", "#a9cdef"], ["brisa", "#f6c8de", "#a2cae8"], ["salvia", "#d5a7b4", "#b0beaf"], ["lago", "#ecc3d6", "#89aeda"], ["rocio", "#e8b6c9", "#a6c8e0"], ["matcha", "#e8c4cf", "#a4c38c"]];
$("temas").innerHTML = TEMAS.map(([k, a, b]) => `<button data-t="${k}" title="${k}" style="background:linear-gradient(135deg,${a} 0 50%,${b} 50%)"></button>`).join("");
const marcarTema = () => document.querySelectorAll("#temas button").forEach((b) => b.classList.toggle("on", b.dataset.t === document.documentElement.dataset.tema));
$("temas").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; document.documentElement.dataset.tema = b.dataset.t; marcarTema(); ir(actual); };
marcarTema();

/* fondo */
$("ciudad").innerHTML = [34, 58, 28, 76, 44, 0, 0, 0, 0, 0, 0, 0, 50, 70, 32, 84, 40].map((h, i) => h ? `<i style="width:${44 + (i * 29) % 46}px;height:${h}%"></i>` : `<span style="width:50px"></span>`).join("");
$("burbujas").innerHTML = Array.from({ length: 9 }, (_, i) => `<span class="burbuja" style="left:${(i * 37 + 7) % 100}%;width:${10 + (i * 7) % 22}px;height:${10 + (i * 7) % 22}px;animation-duration:${14 + (i * 5) % 12}s;animation-delay:-${i * 2.3}s"></span>`).join("");
addEventListener("resize", () => { if ($("gantt")) gantt(); if ($("hitos")) dibujarHitos(); });
pie();
fondoAcuatico();
ir(/#(\w+)/.exec(location.hash)?.[1] || "inicio");
