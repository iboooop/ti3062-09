// login.js — secuencia de inicio de Nimbus Vault (mockup)
// encendido → arranque con sonido → inicio de sesión con personaje 3D
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const $ = (s) => document.querySelector(s);
const etapa = (id) => {
  document.querySelectorAll(".etapa").forEach((e) => e.classList.remove("visible"));
  $("#" + id).classList.add("visible");
};

/* =========================================================
   1 · SONIDO DE ARRANQUE (sintetizado, original)
   Los navegadores no dejan sonar audio sin un clic previo:
   por eso existe el botón de encendido.
   ========================================================= */
function sonidoArranque() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const salida = ctx.createGain();
  salida.gain.value = 0.32;
  // eco suave para que suene "espacioso"
  const eco = ctx.createDelay(); eco.delayTime.value = 0.23;
  const ecoGain = ctx.createGain(); ecoGain.gain.value = 0.32;
  eco.connect(ecoGain); ecoGain.connect(eco);
  salida.connect(ctx.destination); salida.connect(eco); ecoGain.connect(ctx.destination);

  const nota = (freq, t, dur, tipo = "sine", vol = 0.5) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = freq;
    g.gain.setValueAtTime(0, ctx.currentTime + t);
    g.gain.linearRampToValueAtTime(vol, ctx.currentTime + t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + dur);
    o.connect(g); g.connect(salida);
    o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + dur + 0.05);
  };
  // colchón de fondo (acorde suave)
  [261.6, 329.6, 392.0, 493.9].forEach((f) => nota(f, 0, 3.2, "triangle", 0.07));
  // campanitas ascendentes
  const melodia = [523.3, 659.3, 784.0, 987.8, 1174.7, 1568.0];
  melodia.forEach((f, i) => { nota(f, 0.15 + i * 0.16, 1.6, "sine", 0.32); nota(f * 2, 0.15 + i * 0.16, 0.6, "sine", 0.06); });
  // acorde final brillante
  [784.0, 987.8, 1318.5].forEach((f) => nota(f, 1.25, 2.4, "sine", 0.2));
}

function clic() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 1320; g.gain.value = 0.08;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.13);
  } catch (e) {}
}

/* =========================================================
   2 · ARRANQUE: log de servicios que "inician"
   ========================================================= */
const LOG = [
  ["conectando con la nube", "ok"],
  ["verificando accesos seguros", "ok"],
  ["protegiendo tus datos", "ok"],
  ["cifrando respaldos", "listo"],
  ["activando registro de actividad", "activo"],
  ["cargando tu espacio", "listo"],
];

function arrancar() {
  etapa("arranque");
  sonidoArranque();
  const ul = $("#log");
  ul.innerHTML = "";
  LOG.forEach(([txt, est], i) => {
    setTimeout(() => {
      const li = document.createElement("li");
      li.innerHTML = `<span>▸ ${txt}</span><b>${est}</b>`;
      ul.appendChild(li);
    }, 600 + i * 520);
  });
  setTimeout(() => { etapa("login"); iniciar3D(); }, 600 + LOG.length * 520 + 900);
}

/* =========================================================
   3 · NIMBI 3.0 — androide estilo anime (diseño original)
   pelo largo con degradado, audífonos de aros luminosos,
   falda medusa, puños mecánicos y botas mecha
   ========================================================= */
const cara = { estado: "normal", hasta: 0, dx: 0, dy: 0, mirarForm: false };
window.nimbiCara = (estado, ms = 1800) => { cara.estado = estado; cara.hasta = performance.now() + ms; };

/* ---------- cara de robot: pantalla LED (de Nimbi 2) ---------- */
const OJOS = {
  normal:   ["..###..", ".#####.", "#######", "#######", "#######", ".#####.", "..###.."],
  parpadeo: [".......", ".......", ".......", "#######", ".......", ".......", "......."],
  feliz:    [".......", "...#...", "..#.#..", ".#...#.", "#.....#", ".......", "......."],
  error:    ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"],
  estrella: ["...#...", "..###..", "#######", ".#####.", "..###..", ".##.##.", "#.....#"],
};
const BOCAS = {
  normal:   ["#...#", ".###."],
  feliz:    ["#...#", ".###."],
  error:    [".....", "#####"],
  estrella: ["#...#", ".###."],
};
function crearPantalla() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const T = 9; // tamaño de cada pixel
  const pix = (patron, cx, cy, color) => {
    g.fillStyle = color;
    patron.forEach((fila, y) => [...fila].forEach((ch, x) => {
      if (ch === "#") g.fillRect(cx + x * T, cy + y * T, T - 1, T - 1);
    }));
  };
  function dibujar(t) {
    let est = performance.now() < cara.hasta ? cara.estado : "normal";
    const parpadea = est === "normal" && (t % 3.6) < 0.14;
    g.clearRect(0, 0, 256, 128);
    const fondo = g.createLinearGradient(0, 0, 0, 128);
    fondo.addColorStop(0, "#2b4656"); fondo.addColorStop(1, "#162630");
    g.fillStyle = fondo; g.fillRect(0, 0, 256, 128);
    // líneas de pantalla
    g.fillStyle = "rgba(255,255,255,.04)"; for (let y = 0; y < 128; y += 4) g.fillRect(0, y, 256, 2);
    const dx = cara.mirarForm ? 2 : cara.dx, dy = cara.mirarForm ? 0 : cara.dy;
    const ojos = parpadea ? OJOS.parpadeo : OJOS[est] || OJOS.normal;
    const col = est === "error" ? "#ff8fa8" : est === "estrella" ? "#ffe58a" : "#a8f5e8";
    g.shadowColor = col; g.shadowBlur = 10;
    pix(ojos, 46 + dx * T, 18 + dy * T, col);
    pix(ojos, 147 + dx * T, 18 + dy * T, col);
    g.shadowBlur = 0;
    if (est === "normal" && !parpadea) { g.fillStyle = "#ffffff"; g.fillRect(46 + (2 + dx) * T, 18 + (2 + dy) * T, T - 1, T - 1); g.fillRect(147 + (2 + dx) * T, 18 + (2 + dy) * T, T - 1, T - 1); }
    pix(BOCAS[est] || BOCAS.normal, 106, 92, est === "error" ? "#ff8fa8" : "#a8f5e8");
    if (est === "feliz" || est === "estrella") { g.fillStyle = "rgba(255,150,190,.75)"; g.fillRect(28, 82, 30, 10); g.fillRect(198, 82, 30, 10); }
    tex.needsUpdate = true;
  }
  return { tex, dibujar };
}

/* ---------- cara pintada estilo cyber chibi ---------- */
function crearCaraCyber() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const TINTA = "#1d2433";
  function ojo(cx, cy, est, dx, dy, t, lado) {
    const parpadea = est === "normal" && (t % 3.8) < 0.13;
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = TINTA;
    if (parpadea || est === "feliz") {
      g.lineWidth = 12; g.beginPath();
      if (est === "error") { pix(P.equis, xi, y, tinta); pix(P.equis, xd, y, tinta); }
    else if (est === "feliz") { g.moveTo(cx - 46, cy + 14); g.quadraticCurveTo(cx, cy - 34, cx + 46, cy + 14); }
      else { g.moveTo(cx - 50, cy + 4); g.quadraticCurveTo(cx, cy + 18, cx + 50, cy + 4); }
      g.stroke(); return;
    }
    if (est === "error") {
      g.lineWidth = 13; g.beginPath();
      g.moveTo(cx - 30 * lado, cy - 30); g.lineTo(cx + 26 * lado, cy); g.lineTo(cx - 30 * lado, cy + 30); g.stroke(); return;
    }
    // ojo grande: blanco con contorno grueso
    g.save();
    g.beginPath(); g.ellipse(cx, cy, 70, 62, 0, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.clip();
    const ix = cx + dx * 16 + lado * 6, iy = cy + 2 + dy * 9;
    const iris = g.createRadialGradient(ix - 10, iy - 14, 4, ix, iy, 48);
    iris.addColorStop(0, "#3b4b6e"); iris.addColorStop(0.75, "#0e1422"); iris.addColorStop(1, "#2a8fd0");
    g.beginPath(); g.ellipse(ix, iy, 50, 58, 0, 0, Math.PI * 2); g.fillStyle = iris; g.fill();
    if (est === "estrella") {
      g.fillStyle = "#ffe58a"; g.beginPath();
      for (let k = 0; k < 10; k++) { const r = k % 2 ? 11 : 27, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(ix + Math.cos(a) * r, iy + Math.sin(a) * r); }
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,.95)";
    g.beginPath(); g.ellipse(ix - 16, iy - 20, 10, 13, -0.5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(ix + 14, iy + 18, 5, 0, Math.PI * 2); g.fill();
    g.restore();
    // contorno + delineado afilado hacia afuera (pestañas en punta)
    g.lineWidth = 10; g.beginPath(); g.ellipse(cx, cy, 70, 62, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, 70, 62, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.fillStyle = TINTA;
    [[-18, 0], [-6, 10], [6, 22]].forEach(([oy, ext]) => {
      g.beginPath();
      g.moveTo(cx + lado * 64, cy + oy - 8); g.lineTo(cx + lado * (94 + ext * 0.3), cy + oy - 18 + ext * 0.2); g.lineTo(cx + lado * 66, cy + oy + 4);
      g.fill();
    });
  }
  function dibujar(t) {
    const est = performance.now() < cara.hasta ? cara.estado : "normal";
    const dx = cara.mirarForm ? 1.3 : cara.dx, dy = cara.mirarForm ? 0.2 : cara.dy;
    g.clearRect(0, 0, 512, 256);
    g.fillStyle = est === "error" ? "rgba(255,110,140,.5)" : "rgba(255,140,160,.32)";
    g.beginPath(); g.ellipse(120, 186, 30, 12, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(392, 186, 30, 12, 0, 0, Math.PI * 2); g.fill();
    ojo(160, 116, est, dx, dy, t, -1); ojo(352, 116, est, dx, dy, t, 1);
    // nariz
    g.fillStyle = "rgba(200,110,90,.55)"; g.beginPath(); g.ellipse(256, 176, 6, 4, 0, 0, Math.PI * 2); g.fill();
    // boca pequeña en "v"
    g.strokeStyle = "#5a2e3a"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath();
    if (est === "error") { g.moveTo(240, 210); g.quadraticCurveTo(256, 198, 272, 210); }
    else if (est === "normal") { g.moveTo(240, 200); g.lineTo(256, 210); g.lineTo(272, 200); }
    else { g.moveTo(236, 198); g.quadraticCurveTo(256, 222, 276, 198); }
    g.stroke();
    tex.needsUpdate = true;
  }
  return { tex, dibujar };
}

/* ---------- cara pintada antigua (ya no se usa) ---------- */
function crearCara(colores) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  function ojo(cx, cy, est, dx, dy, t) {
    const parpadea = est === "normal" && (t % 3.6) < 0.14;
    g.lineCap = "round"; g.lineJoin = "round";
    if (parpadea || est === "feliz") {                // ojos cerrados / ^ ^
      g.strokeStyle = "#4a3550"; g.lineWidth = 11;
      g.beginPath();
      if (est === "error") { pix(P.equis, xi, y, tinta); pix(P.equis, xd, y, tinta); }
    else if (est === "feliz") { g.moveTo(cx - 34, cy + 10); g.quadraticCurveTo(cx, cy - 30, cx + 34, cy + 10); }
      else { g.moveTo(cx - 34, cy); g.quadraticCurveTo(cx, cy + 16, cx + 34, cy); }
      g.stroke(); return;
    }
    if (est === "error") {                            // > <
      g.strokeStyle = "#4a3550"; g.lineWidth = 10;
      const s = cx < 256 ? 1 : -1;
      g.beginPath(); g.moveTo(cx - 26 * s, cy - 24); g.lineTo(cx + 22 * s, cy); g.lineTo(cx - 26 * s, cy + 24); g.stroke(); return;
    }
    // ojo grande anime
    g.save();
    g.beginPath(); g.ellipse(cx, cy, 44, 56, 0, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.clip();
    const ix = cx + dx * 8, iy = cy + 4 + dy * 6;
    const iris = g.createLinearGradient(0, iy - 40, 0, iy + 40);
    iris.addColorStop(0, colores.iris1); iris.addColorStop(1, colores.iris2);
    g.beginPath(); g.ellipse(ix, iy, 36, 48, 0, 0, Math.PI * 2); g.fillStyle = iris; g.fill();
    g.beginPath(); g.ellipse(ix, iy + 4, 16, 23, 0, 0, Math.PI * 2); g.fillStyle = "#3b2a48"; g.fill();
    if (est === "estrella") {                         // estrellas en los ojos
      g.fillStyle = "#fff6c2";
      g.beginPath();
      for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(ix + Math.cos(a) * r, iy + Math.sin(a) * r); }
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(ix - 12, iy - 18, 11, 15, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(ix + 10, iy + 14, 4, 0, Math.PI * 2); g.fill();
    g.restore();
    // pestañas
    g.strokeStyle = "#4a3550"; g.lineWidth = 8;
    g.beginPath(); g.ellipse(cx, cy, 46, 58, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.lineWidth = 5; const s = cx < 256 ? -1 : 1;
    g.beginPath(); g.moveTo(cx + 40 * s, cy - 38); g.lineTo(cx + 56 * s, cy - 50); g.stroke();
  }
  function dibujar(t) {
    const est = performance.now() < cara.hasta ? cara.estado : "normal";
    const dx = cara.mirarForm ? 1.6 : cara.dx, dy = cara.mirarForm ? 0.3 : cara.dy;
    g.clearRect(0, 0, 512, 256);
    // mejillas
    g.fillStyle = est === "error" ? "rgba(255,120,150,.55)" : "rgba(255,150,180,.38)";
    g.beginPath(); g.ellipse(140, 178, 34, 14, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(372, 178, 34, 14, 0, 0, Math.PI * 2); g.fill();
    ojo(178, 124, est, dx, dy, t); ojo(334, 124, est, dx, dy, t);
    // cejas
    g.strokeStyle = "rgba(120,70,110,.7)"; g.lineWidth = 5; g.lineCap = "round";
    const ce = est === "error" ? 8 : 0;
    g.beginPath(); g.moveTo(142, 48 + ce); g.lineTo(206, 44 - ce); g.stroke();
    g.beginPath(); g.moveTo(306, 44 - ce); g.lineTo(370, 48 + ce); g.stroke();
    // boca
    g.fillStyle = "#c8587e";
    g.beginPath();
    if (est === "error") { g.ellipse(256, 200, 9, 7, 0, 0, Math.PI * 2); }
    else if (est === "normal") { g.moveTo(240, 192); g.quadraticCurveTo(256, 206, 272, 192); g.quadraticCurveTo(256, 199, 240, 192); }
    else { g.moveTo(234, 190); g.quadraticCurveTo(256, 226, 278, 190); g.closePath(); }
    g.fill();
    tex.needsUpdate = true;
  }
  return { tex, dibujar };
}

/* degradado del pelo (rosa → color de la paleta) */
function texturaPelo(c1, c2, vertical = false) {
  const c = document.createElement("canvas"); c.width = vertical ? 8 : 256; c.height = vertical ? 256 : 8;
  const g = c.getContext("2d"); const gr = vertical ? g.createLinearGradient(0, 0, 0, 256) : g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, c1); gr.addColorStop(0.55, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}


/* ---------- pantalla del conejito: expresiones del boceto de Taís ---------- */
const temaCSS = () => { const cs = getComputedStyle(document.documentElement); const v = (n, d) => (cs.getPropertyValue(n).trim() || d);
  return { s1: v("--s-1", "#e6f3fb"), s: v("--s", "#a6c8e0"), s4: v("--s-4", "#4f7fa8"), stxt: v("--s-txt", "#2c4a66"), p: v("--p", "#e8b6c9"), t: v("--t", "#a3bfa8"), q: v("--q", "#e2dcea") }; };
function crearPantallaGel() {
  const c = document.createElement("canvas"); c.width = 384; c.height = 256;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const T = 12;
  const P = {
    cero:    [".####.", "#....#", "#....#", "#....#", ".####."],                                   // 0 aplastado (corrección de Taís)
    parpadeo:["......", "......", "######", "......", "......"],
    feliz:   [".....", "..#..", ".#.#.", "#...#", ".....", ".....", "....."],                 // ^
    estrella:["..#..", "..#..", "#####", ".###.", ".#.#.", "#...#", "....."],                 // ★
    cejaRecta: ["#####"], cejaInclinada: ["...##", ".##..", "#...."],
    pregunta:[".###.", "#...#", "...#.", "..#..", ".....", "..#.."],                          // ?
    equis:   ["#...#", ".#.#.", "..#..", ".#.#.", "#...#", ".....", "....."],                 // X
  };
  let col = temaCSS();
  new MutationObserver(() => { col = temaCSS(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  const pix = (pat, x0, y0, color, t = T) => { g.fillStyle = color; pat.forEach((f, y) => [...f].forEach((ch, x) => { if (ch === "#") g.fillRect(x0 + x * t, y0 + y * t, t - 2, t - 2); })); };
  function dibujar(t) {
    let est = performance.now() < cara.hasta ? cara.estado : "normal";
    // error = "X . X" (corrección de Taís); "duda" queda disponible
    const parp = est === "normal" && (t % 3.4) < 0.14;
    const fondo = g.createLinearGradient(0, 0, 0, 256);
    fondo.addColorStop(0, "#2e4a5c"); fondo.addColorStop(1, "#142430");
    g.fillStyle = fondo; g.fillRect(0, 0, 384, 256);
    g.fillStyle = "rgba(255,255,255,.05)"; for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 384, 2);
    const dx = cara.mirarForm ? 2 : Math.round(cara.dx) * 1, dy = cara.mirarForm ? 0 : Math.round(cara.dy) * 1;
    const tinta = est === "error" ? "#ff8fa8" : "#a8f5e8";
    g.shadowColor = tinta; g.shadowBlur = 10;
    const xi = 40 + dx * 8, xd = 284 + dx * 8, y = 96 + dy * 6;
    if (est === "error") { pix(P.equis, xi, y, tinta); pix(P.equis, xd, y, tinta); }
    else if (est === "feliz") { pix(P.feliz, xi, y + 18, tinta); pix(P.feliz, xd, y + 18, tinta); }
    else if (est === "estrella") {
      pix(P.estrella, xi, y, "#ffe58a"); pix(P.estrella, xd, y, "#ffe58a");
      g.fillStyle = col.p; g.beginPath(); g.ellipse(xi + 28, y + 96, 24, 9, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(xd + 28, y + 96, 24, 9, 0, 0, Math.PI * 2); g.fill();
    } else if (est === "duda") {
      pix(P.cejaRecta, xi, y - 22, tinta); pix(P.cejaInclinada, xd, y - 40, tinta);
      pix(P.cero, xi - 6, y + 34, tinta); pix(P.cero, xd - 6, y + 34, tinta);
      pix(P.pregunta, 330, 14, tinta, 9);
    } else { const pat = parp ? P.parpadeo : P.cero; pix(pat, xi - 6, y + 30, tinta); pix(pat, xd - 6, y + 30, tinta); }
    g.fillStyle = tinta; g.fillRect(186, 150 + dy * 6, T - 2, T - 2);           // el punto del medio "0 . 0"
    g.shadowBlur = 0;
    tex.needsUpdate = true;
  }
  return { tex, dibujar };
}

let iniciado = false;
function iniciar3D() {
  if (iniciado) return; iniciado = true;
  const lienzo = $("#lienzo3d");
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.45;
  renderer.toneMappingExposure = 0.95;

  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camara.position.set(0, 1.45, 6.4);
  camara.lookAt(0, 1.32, 0);

  const luz = new THREE.DirectionalLight(0xffffff, 1.4); luz.position.set(2, 4, 3); escena.add(luz);
  const luzRosa = new THREE.PointLight(0xff9ecb, 4, 8); luzRosa.position.set(-2, 2, 1.5); escena.add(luzRosa);
  const luzAqua = new THREE.PointLight(0x8fe3e0, 5, 8); luzAqua.position.set(2, 0.8, 1.5); escena.add(luzAqua);
  escena.add(new THREE.AmbientLight(0xffffff, 0.25));

  /* ---------- materiales ---------- */
  const brillo = (c, extra = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }, extra));
  const mPiel = brillo(0xf5c6ad, { roughness: 0.42, clearcoat: 0.35, sheen: 0.5, sheenColor: new THREE.Color(0xffd2c2) });   // durazno cálido
  const mBlanco = brillo(0xf7f9fc);
  const mGris = brillo(0xc9d2dc, { roughness: 0.3 });
  const mOscuro = brillo(0x3a4552, { roughness: 0.35 });
  const mPelo = brillo(0xffffff, { roughness: 0.3, clearcoat: 0.8, sheen: 0.3, sheenColor: new THREE.Color(0x8fa0ff) });
  const mPeloV = brillo(0xffffff, { roughness: 0.35, clearcoat: 0.6, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide });
  const mAcento = brillo(0x7fe0dc, { emissive: 0x7fe0dc, emissiveIntensity: 0.55 });
  const mLuz = new THREE.MeshBasicMaterial({ color: 0xaff7f2 });
  const mFalda = new THREE.MeshPhysicalMaterial({ color: 0x8fe0da, transmission: 0.55, roughness: 0.15, thickness: 0.3, transparent: true, opacity: 0.88, emissive: 0x5fcfc8, emissiveIntensity: 0.25, side: THREE.DoubleSide, clearcoat: 1 });
  const mOro = new THREE.MeshPhysicalMaterial({ color: 0xf3d58a, metalness: 1, roughness: 0.18 });
  const mFaldaOp = brillo(0x9fd0ec, { side: THREE.DoubleSide });          // falda opaca
  const mP = brillo(0xf4b6cf);
  const mVestido = brillo(0xeef6fc);
  const mAla = brillo(0xcfe6f6, { side: THREE.DoubleSide, metalness: 0.2 });
  const mEstrella = brillo(0xffe08a, { emissive: 0xffd36a, emissiveIntensity: 0.35 });

  const caraPint = crearCara({ iris1: "#f6a9cc", iris2: "#d0558f" });
  const mCara = new THREE.MeshPhysicalMaterial({ map: caraPint.tex, transparent: true, roughness: 0.5, clearcoat: 0.3, depthWrite: false });

  /* paleta propia de Nimbi (fija): índigo, cian neón, fucsia y blanco cromado */
  const NIMBI = { indigo: 0xe98aa0, indigoClaro: "#ffc2cf", cian: 0x2fe0f0, cianLuz: 0x9ff9ff, fucsia: 0xff4fa3, falda: 0x2f3390 };
  function aplicarPaleta() {
    mAcento.color.setHex(NIMBI.cian); mAcento.emissive.setHex(NIMBI.cian);
    mLuz.color.setHex(NIMBI.cianLuz);
    mFalda.color.setHex(NIMBI.cian); mFalda.emissive.setHex(NIMBI.cian);
    const pelo1 = new THREE.Color(NIMBI.indigo);
    if (mPelo.map) mPelo.map.dispose();
    mPelo.map = texturaPelo("#" + pelo1.getHexString(), NIMBI.indigoClaro); mPelo.needsUpdate = true;
    if (mPeloV.map) mPeloV.map.dispose();
    mPeloV.map = texturaPelo("#" + pelo1.getHexString(), NIMBI.indigoClaro, true); mPeloV.needsUpdate = true;
    mFaldaOp.color.setHex(NIMBI.falda); mVestido.color.setHex(0xf4f7fb);
    mAla.color.setHex(0xe8f6ff); mP.color.setHex(NIMBI.fucsia);
  }
  aplicarPaleta();


  const esf = (r, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m;
  };
  const cap = (r, l, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 12, 24), mat); m.position.set(x, y, z); return m; };
  const torno = (pts, mat, y = 0) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 64), mat); m.position.y = y; return m; };
  const tubo = (puntos, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map(([x, y, z]) => new THREE.Vector3(x, y, z))), 48, r, 12, false), mat);

  const nimbi = new THREE.Group();

  const mAud0B = brillo(0x2f6fc4, { roughness: 0.25 });
  const mNaranja = brillo(0xf59a5a);
  /* =====================================================
     NIMBUN · conejito de gelatina (boceto de Taís) en los colores del tema
     ===================================================== */
  const mGel = new THREE.MeshPhysicalMaterial({ color: 0xcfe6f6, transmission: 0.35, thickness: 0.5, roughness: 0.06, ior: 1.35, clearcoat: 1, clearcoatRoughness: 0.02,
    attenuationColor: new THREE.Color(0x7fb4dc), attenuationDistance: 1.0, transparent: false, opacity: 1, emissive: 0x7fb4dc, emissiveIntensity: 0.12 });
  const mGelClaro = mGel.clone(); mGelClaro.attenuationDistance = 3;
  const mLuzP = new THREE.MeshBasicMaterial({ color: 0xf6a9c9 }), mLuzT = new THREE.MeshBasicMaterial({ color: 0x9fdcb0 }), mLuzQ = new THREE.MeshBasicMaterial({ color: 0xc3b4ee });
  const mMejilla = new THREE.MeshPhysicalMaterial({ color: 0xf4b6cf, roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.9 });
  function colorTema() {
    const c = temaCSS();
    const s = new THREE.Color(c.s), s4 = new THREE.Color(c.s4), p = new THREE.Color(c.p);
    const sat = s.clone(); sat.offsetHSL(0, 0.25, -0.02);
    // Nimbi de un solo color: blanco perla; las luces usan solo el celeste del tema
    mGel.color.set(0xf7f9fc); mGel.attenuationColor.set(0xdfe8f2); mGel.emissive.set(0xffffff); mGel.emissiveIntensity = 0.04;
    mGelClaro.color.set(0xffffff); mGelClaro.attenuationColor.set(0xeef3f8);
    mMejilla.color.set(0xf2f5f9);
    const luz = s.clone(); luz.offsetHSL(0, 0.35, 0.02);
    mLuzP.color.copy(luz); mLuzT.color.copy(luz); mLuzQ.color.copy(luz);
  }
  colorTema();
  new MutationObserver(colorTema).observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  const caja = (w, h, d, r, mat) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 8, r), mat);
  const caraGel = crearPantallaGel();
  const mPantalla = new THREE.MeshPhysicalMaterial({ map: caraGel.tex, emissiveMap: caraGel.tex, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.05, clearcoat: 1 });

  const mPlata = new THREE.MeshPhysicalMaterial({ color: 0xeef2f7, metalness: 0.9, roughness: 0.16, clearcoat: 1 });
  const anillo = (r, t, y, z = 0) => { const a = new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 48), mPlata); a.rotation.x = Math.PI / 2; a.position.set(0, y, z); return a; };
  // cuerpo redondo como huevito
  nimbi.add(esf(0.3, mGel, 0, 0.6, 0, 1, 1.1, 0.9));
  nimbi.add(esf(0.15, mGelClaro, 0, 0.58, 0.2, 1, 1.15, 0.4));
  nimbi.add(anillo(0.3, 0.018, 0.5));                                        // cinturón plateado
  nimbi.add(esf(0.05, mPlata, 0, 0.66, 0.27, 1, 1, 0.5)); nimbi.add(esf(0.03, mLuzP, 0, 0.66, 0.3));     // botón con luz
  nimbi.add(esf(0.06, mPlata, 0.29, 0.62, 0, 0.4, 0.8, 1.4));                // perilla lateral
  // cuello-collar cromado: une la cabeza con el cuerpo
  nimbi.add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 40), mPlata).translateY(0.9));
  nimbi.add(anillo(0.2, 0.02, 0.86)); nimbi.add(anillo(0.17, 0.016, 0.95));
  [-1, 1].forEach((sx) => nimbi.add(esf(0.022, mLuzT, sx * 0.12, 0.9, 0.13)));
  // brazos: el izquierdo abajo, el derecho levantado (saludo del boceto)
  const brazos = [-1, 1].map((s) => {
    const hombro = new THREE.Group(); hombro.position.set(s * 0.27, 0.74, 0);
    const brazo = cap(0.065, 0.2, mGel, 0, -0.14, 0); hombro.add(brazo);
    hombro.add(esf(0.06, mPlata)); hombro.add(anillo(0.068, 0.012, -0.22).rotateX(0));
    hombro.rotation.z = s < 0 ? -0.75 : 1.55; nimbi.add(hombro);
    return { hombro, codo: new THREE.Group() };
  });
  // patitas cortas y separadas
  [-1, 1].forEach((s) => { const pata = cap(0.075, 0.12, mGel, s * 0.14, 0.24, 0.02); pata.rotation.z = s * 0.25; nimbi.add(pata); nimbi.add(esf(0.085, mGel, s * 0.17, 0.12, 0.05, 1, 0.6, 1.2)); const r = anillo(0.08, 0.012, 0.32); r.position.x = s * 0.14; nimbi.add(r); });

  // cabeza: marco redondeado + pantalla con borde interior
  const cabeza = new THREE.Group(); cabeza.position.set(0, 1.32, 0);
  cabeza.add(caja(1.1, 0.78, 0.44, 0.22, mGel));
  const marcoPlata = caja(1.14, 0.82, 0.32, 0.22, mPlata); marcoPlata.position.z = -0.02; cabeza.add(marcoPlata);      // canto plateado
  const borde = caja(0.94, 0.6, 0.05, 0.12, mPlata); borde.position.z = 0.205; cabeza.add(borde);
  // tornillos y piezas laterales
  [[-0.48, 0.3], [0.48, 0.3], [-0.48, -0.3], [0.48, -0.3]].forEach(([x, y]) => cabeza.add(esf(0.022, mPlata, x, y, 0.22)));
  [-1, 1].forEach((sx) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 32), mPlata); d.rotation.z = Math.PI / 2; d.position.set(sx * 0.57, 0, 0); cabeza.add(d); cabeza.add(esf(0.04, mLuzQ, sx * 0.6, 0, 0)); });
  const pant = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.52, 0.04, 6, 0.08), mPantalla); pant.position.z = 0.23; cabeza.add(pant);
  const cB = document.createElement("canvas"); cB.width = cB.height = 128; const gb = cB.getContext("2d");
  const rb = gb.createRadialGradient(64, 64, 0, 64, 64, 64); rb.addColorStop(0, "rgba(255,255,255,1)"); rb.addColorStop(0.15, "rgba(255,255,255,.8)"); rb.addColorStop(1, "rgba(255,255,255,0)");
  gb.fillStyle = rb; gb.fillRect(0, 0, 128, 128); gb.fillStyle = "#fff"; gb.fillRect(62, 4, 4, 120); gb.fillRect(4, 62, 120, 4);
  const destello = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cB), transparent: true, depthWrite: false }));
  destello.scale.set(0.3, 0.3, 1); destello.position.set(0.36, 0.24, 0.28); cabeza.add(destello);
  // orejas ovaladas (boceto)
  const orejas = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.25, 0.36, 0); g.rotation.z = -s * 0.1;
    g.add(esf(0.15, mGel, 0, 0.2, 0, 0.78, 1.35, 0.5));
    g.add(esf(0.08, mMejilla, 0, 0.2, 0.05, 0.62, 1.25, 0.95));
    g.add(esf(0.07, mPlata, 0, 0.0, 0, 1, 0.6, 1)); g.add(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 24), mPlata).rotateX(Math.PI / 2));   // bisagra
    cabeza.add(g); return g;
  });
  nimbi.add(cabeza);
  nimbi.scale.setScalar(1.25); nimbi.position.y = 0;
  const pantallaLED = caraGel;
  // nombres que usa la animación
  const mechones = [], alas = [], antenas = [], audifonos = [];
  const nucleo = new THREE.Object3D(), llave = new THREE.Object3D();
  escena.add(nimbi);

  /* ----- plataforma y burbujas ----- */
  const plataforma = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.08, 64), new THREE.MeshPhysicalMaterial({ color: 0xe8f2fb, roughness: 0.15, clearcoat: 1, metalness: 0.1 }));
  plataforma.position.y = -0.045; escena.add(plataforma);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.018, 12, 96), mLuz); aro.rotation.x = Math.PI / 2; aro.position.y = 0.0; escena.add(aro);
  const aro2 = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.008, 8, 96), mLuzP); aro2.rotation.x = Math.PI / 2; aro2.position.y = -0.02; escena.add(aro2);
  const burbujas = [];
  const matBurbuja = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0, thickness: 0.2, ior: 1.2, iridescence: 1, transparent: true, opacity: 0.6 });
  for (let i = 0; i < 14; i++) {
    const b = esf(0.04 + Math.random() * 0.07, matBurbuja, (Math.random() - 0.5) * 3, Math.random() * 2.8, (Math.random() - 0.5) * 1.5);
    b.userData.v = 0.2 + Math.random() * 0.3; burbujas.push(b); escena.add(b);
  }

  function ajustar() { const w = lienzo.clientWidth, h = lienzo.clientHeight; renderer.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix(); }
  ajustar(); window.addEventListener("resize", ajustar);
  let mx = 0, my = 0;
  window.addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

  /* ----- paneles que giran alrededor ----- */
  const paneles = [...document.querySelectorAll(".holo")];
  const v = new THREE.Vector3();
  function orbitarPaneles(t) {
    const r = lienzo.getBoundingClientRect();
    paneles.forEach((el, i) => {
      const ang = t * 0.35 + i * (Math.PI / 2), z = Math.sin(ang);
      v.set(Math.cos(ang) * 1.6, 1.2 + (i % 2 ? 0.6 : -0.05) + Math.sin(t * 0.9 + i) * 0.08, z * 1.05).project(camara);
      const x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height, k = (z + 1) / 2;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.78 + 0.3 * k})`;
      el.style.opacity = 0.45 + 0.55 * k; el.style.zIndex = z > 0 ? 3 : 1; el.style.filter = z > 0 ? "none" : "blur(1px)";
    });
  }

  const reloj = new THREE.Clock();
  let ultimaCara = -1;
  (function animar() {
    const t = reloj.getElapsedTime();
    nimbi.position.y = Math.abs(Math.sin(t * 1.6)) * 0.05;
    nimbi.rotation.y += ((mx * 0.7) - nimbi.rotation.y) * 0.04;
    cabeza.rotation.x += ((my * 0.3) - cabeza.rotation.x) * 0.06;
    cabeza.rotation.z = Math.sin(t * 0.9) * 0.05 + (cara.mirarForm ? -0.12 : 0);
    mechones.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.3 + i * 0.5) * 0.05; m.rotation.x = Math.sin(t * 1.1 + i) * 0.04; });
    alas.forEach((a, i) => { const s = i ? 1 : -1; a.position.y = 1.75 + Math.sin(t * 1.8 + i) * 0.05; a.rotation.z = s * Math.sin(t * 1.2 + i) * 0.06; a.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.015); });
    antenas.forEach((a, i) => { a.rotation.x = Math.sin(t * 3 + i) * 0.12; });
    audifonos.forEach((a) => { a.userData.helice.rotation.y = t * 3; });
    const ola = Math.pow(Math.max(0, Math.sin(t * 0.8)), 8);
    brazos[0].hombro.rotation.z = -(0.75 + Math.sin(t * 1.6) * 0.06);
    nucleo.scale.setScalar(1 + Math.sin(t * 3) * 0.18);
    brazos[1].hombro.rotation.z = 1.55 + Math.sin(t * 5) * 0.12 * (0.4 + ola);
    
    llave.rotation.z = Math.sin(t * 2.2) * 0.3;
    orejas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = -s * (0.1 + Math.sin(t * 2.4 + i) * 0.07 + ola * 0.2); o.rotation.x = Math.sin(t * 1.7 + i) * 0.1; });
    cara.dx = Math.max(-1, Math.min(1, mx * 3)); cara.dy = Math.max(-1, Math.min(1, my * 3));
    if (t - ultimaCara > 0.06) { pantallaLED.dibujar(t); ultimaCara = t; }
    burbujas.forEach((b) => { b.position.y += b.userData.v * 0.01; if (b.position.y > 3) b.position.y = 0; });
    orbitarPaneles(t);
    renderer.render(escena, camara);
    requestAnimationFrame(animar);
  })();
}

/* =========================================================
   4 · INICIO DE SESIÓN (simulado)
   ========================================================= */
function login() {
  const casillas = document.querySelectorAll(".totp input");
  casillas.forEach((c, i) => {
    c.addEventListener("input", () => { c.value = c.value.replace(/\D/g, ""); if (c.value && casillas[i + 1]) casillas[i + 1].focus(); });
    c.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !c.value && casillas[i - 1]) casillas[i - 1].focus(); });
  });
  // Nimbi mira hacia el formulario mientras escribes
  document.querySelectorAll(".tarjeta-login input").forEach((i) => {
    i.addEventListener("focus", () => { cara.mirarForm = true; });
    i.addEventListener("blur", () => { cara.mirarForm = false; });
    i.addEventListener("input", () => { if (cara.estado !== "error") window.nimbiCara && window.nimbiCara("feliz", 700); });
  });
  let fallos = 0;
  const tarjeta = $(".tarjeta-login");
  $("#entrar").addEventListener("click", () => {
    const ok = $("#usuario").value.trim() && $("#llave").value && [...casillas].every((c) => /\d/.test(c.value));
    if (!ok) {
      fallos++;
      // mismo mensaje para cualquier error: no se revela qué dato falló ni cuántos intentos quedan
      window.nimbiCara && window.nimbiCara("error", 1600);
      $("#msg").textContent = fallos >= 3 ? "No fue posible iniciar sesión. Intenta más tarde." : "Usuario, contraseña o código incorrecto.";
      tarjeta.classList.remove("sacudir"); void tarjeta.offsetWidth; tarjeta.classList.add("sacudir");
      return;
    }
    clic();
    window.nimbiCara && window.nimbiCara("estrella", 3000);
    $("#msg").textContent = "✦ verificando…";
    document.body.classList.add("saliendo");
    setTimeout(() => (location.href = "../escritorio.html"), 1800);
  });
}

function burbujasEncendido() {
  const capa = $("#burbujas-f");
  if (!capa) return;
  for (let i = 0; i < 16; i++) {
    const b = document.createElement("div");
    b.className = "burbuja-f";
    const t = 18 + Math.random() * 60;
    b.style.width = b.style.height = t + "px";
    b.style.left = Math.random() * 100 + "vw";
    b.style.animationDuration = 12 + Math.random() * 14 + "s";
    b.style.animationDelay = -Math.random() * 20 + "s";
    capa.appendChild(b);
  }
}
burbujasEncendido();

/* =========================================================
   5 · APAGAR: melodía descendente + efecto monitor CRT
   ========================================================= */
function sonidoApagado() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [1318.5, 987.8, 784.0, 523.3].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f;
      const t0 = ctx.currentTime + i * 0.13;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.22, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
      o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + 1);
    });
  } catch (e) {}
}
$("#apagar").addEventListener("click", () => {
  sonidoApagado();
  document.body.classList.add("apagando");
  setTimeout(() => {
    document.body.classList.remove("apagando");
    document.querySelectorAll(".tarjeta-login input").forEach((i) => (i.value = ""));
    $("#msg").textContent = "";
    etapa("apagado");
  }, 1000);
});

/* ---------- arranque de la página ---------- */
$("#encender").addEventListener("click", arrancar);
login();
// para ver directamente una etapa: login.html#login
if (location.hash === "#login") { etapa("login"); iniciar3D(); }
if (location.hash === "#arranque") { etapa("arranque"); const ul = $("#log"); LOG.forEach(([t, e]) => { ul.innerHTML += `<li><span>▸ ${t}</span><b>${e}</b></li>`; }); }
