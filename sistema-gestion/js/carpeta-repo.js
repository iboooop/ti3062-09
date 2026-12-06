/* carpeta-repo.js · conexión con la carpeta del repo: escribe proyecto-09.json automáticamente (Chrome/Edge, solo en local) */
/* ================= v12 · carpeta del repo: el JSON se escribe solo en sistema-gestion/data =================
   Solo aparece al abrir el sistema desde el propio computador (doble clic o localhost), no en la página publicada.
   Usa la API de acceso a archivos de Chrome y Edge: el navegador pide permiso y solo puede escribir en la carpeta elegida. */
const CARPETA = { dir: null, estado: "sin conectar", ultimo: "", hora: "" };
const esLocal = () => location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
const soportaCarpeta = () => "showDirectoryPicker" in window;

/* la carpeta elegida se recuerda en el navegador (IndexedDB) para no elegirla cada vez */
function idbCarpeta(modo, valor) {
  return new Promise((ok, mal) => {
    const r = indexedDB.open("nimbus-vault-09", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("carpeta");
    r.onerror = () => mal(r.error);
    r.onsuccess = () => {
      const t = r.result.transaction("carpeta", modo === "leer" ? "readonly" : "readwrite").objectStore("carpeta");
      const q = modo === "leer" ? t.get("data") : modo === "borrar" ? t.delete("data") : t.put(valor, "data");
      q.onsuccess = () => ok(q.result); q.onerror = () => mal(q.error);
    };
  });
}

async function escribirJSON() {
  if (!CARPETA.dir) return;
  const texto = JSON.stringify(D, null, 2);
  if (texto === CARPETA.ultimo) return;
  try {
    const f = await CARPETA.dir.getFileHandle("proyecto-09.json", { create: true });
    const w = await f.createWritable(); await w.write(texto); await w.close();
    CARPETA.ultimo = texto; CARPETA.hora = new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    CARPETA.estado = "conectada";
  } catch (e) { CARPETA.estado = "pausada"; CARPETA.dir = null; }
  pintarCarpeta();
}

async function conectarCarpeta() {
  try {
    let dir = await showDirectoryPicker({ id: "repo-data", mode: "readwrite" });
    /* acepta la carpeta data, sistema-gestion o la raíz del repo, y llega sola a sistema-gestion/data */
    if (dir.name !== "data") {
      const sub = async (d, n) => { try { return await d.getDirectoryHandle(n); } catch (e) { return null; } };
      const sg = dir.name === "sistema-gestion" ? dir : await sub(dir, "sistema-gestion");
      const data = sg ? await sub(sg, "data") : null;
      if (!data) { aviso(`En "${dir.name}" no encontré sistema-gestion/data. Elige esa carpeta de tu repo`); return; }
      dir = data;
    }
    await idbCarpeta("guardar", dir);
    CARPETA.dir = dir; CARPETA.ultimo = ""; CARPETA.estado = "conectada";
    await escribirJSON(); aviso("Carpeta conectada: proyecto-09.json se actualiza solo");
  } catch (e) { if (e.name !== "AbortError") aviso("No se pudo conectar la carpeta"); }
}
async function reactivarCarpeta() {
  try {
    const dir = await idbCarpeta("leer");
    if (dir && (await dir.requestPermission({ mode: "readwrite" })) === "granted") { CARPETA.dir = dir; CARPETA.ultimo = ""; await escribirJSON(); aviso("Conexión reactivada"); }
  } catch (e) { aviso("No se pudo reactivar; conecta la carpeta de nuevo"); }
}
async function desconectarCarpeta() { await idbCarpeta("borrar").catch(() => {}); CARPETA.dir = null; CARPETA.estado = "sin conectar"; pintarCarpeta(); }

/* al abrir: si ya había permiso, sigue conectada; si no, queda "pausada" hasta presionar Reactivar */
(async function recordarCarpeta() {
  if (!esLocal() || !soportaCarpeta()) return;
  try {
    const dir = await idbCarpeta("leer");
    if (!dir) return;
    if ((await dir.queryPermission({ mode: "readwrite" })) === "granted") { CARPETA.dir = dir; CARPETA.estado = "conectada"; }
    else CARPETA.estado = "pausada";
  } catch (e) {}
})();
setInterval(escribirJSON, 3000);

function pintarCarpeta() {
  const c = $("cajaCarpeta"); if (!c) return;
  const est = CARPETA.estado;
  c.innerHTML = `<h2>Carpeta del repositorio</h2>
    <p class="sub">Con la carpeta conectada, <b>proyecto-09.json</b> se actualiza solo en tu repo cada vez que algo cambia. Después solo haces el commit y el push en GitHub Desktop</p>
    <div class="carpeta-est ${est === "conectada" ? "ok" : est === "pausada" ? "pausa" : ""}"><i></i><b>${est}</b>${est === "conectada" ? `<span>sistema-gestion/data/proyecto-09.json${CARPETA.hora ? " · actualizado " + CARPETA.hora : ""}</span>` : est === "pausada" ? "<span>el navegador pide confirmar el permiso al volver a abrir</span>" : "<span>elige la carpeta sistema-gestion/data de tu repo</span>"}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">
      ${est === "pausada" ? `<button class="btn pri" id="bReact">Reactivar conexión</button>` : ""}
      <button class="btn ${est === "sin conectar" ? "pri" : ""}" id="bCarp">${est === "sin conectar" ? "Conectar carpeta" : "Cambiar carpeta"}</button>
      ${est !== "sin conectar" ? `<button class="btn" id="bDesc">Desconectar</button>` : ""}</div>`;
  $("bCarp").onclick = conectarCarpeta;
  if ($("bReact")) $("bReact").onclick = reactivarCarpeta;
  if ($("bDesc")) $("bDesc").onclick = desconectarCarpeta;
}
function carpetaDoc() {
  if (!esLocal()) return;
  const g = $("vista").querySelector(".grid .grid.c12") || $("vista").querySelector(".grid");
  if (!g || $("cajaCarpeta")) return;
  g.insertAdjacentHTML("beforeend", soportaCarpeta() ? `<div class="vidrio tarjeta" id="cajaCarpeta"></div>`
    : `<div class="vidrio tarjeta"><h2>Carpeta del repositorio</h2><p class="sub">Para que proyecto-09.json se actualice solo, abre el sistema en Chrome o Edge. En este navegador usa Exportar.</p></div>`);
  pintarCarpeta();
}
HOOKS.doc = (HOOKS.doc || []).concat(carpetaDoc);
