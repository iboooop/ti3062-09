/* exportar-word.js · descarga el documento técnico como Word (.doc, se abre en Word y se puede guardar como .docx)
   y fija el nombre de archivo de las descargas. */
const NOMBRE_DOC = "TCruz-EVA4-SeguridadInformacion";

const CSS_WORD = `
@page WordSection1 { size: 595.3pt 841.9pt; margin: 2cm 2cm 2cm 2.2cm; }
div.WordSection1 { page: WordSection1; }
body { font-family: Calibri, Arial, sans-serif; font-size: 10.5pt; color: #2b3330; }
h1 { font-size: 22pt; color: #4d5f55; font-weight: normal; margin: 0 0 6pt; }
h2 { font-size: 16pt; color: #4d5f55; font-weight: normal; margin: 14pt 0 6pt; }
h3 { font-size: 12pt; color: #4d5f55; margin: 10pt 0 4pt; }
p { margin: 0 0 6pt; line-height: 130%; }
table { border-collapse: collapse; width: 100%; margin: 4pt 0 10pt; }
th { background: #e6ece8; color: #3d4a43; font-size: 9pt; text-align: left; padding: 3pt 5pt; border: 1px solid #c8d0cb; }
td { font-size: 9pt; padding: 3pt 5pt; border: 1px solid #c8d0cb; vertical-align: top; }
figcaption, caption { font-size: 9pt; color: #6b7570; font-style: italic; margin: 3pt 0 8pt; }
figure { margin: 6pt 0; }
.d-et, .d-num { font-size: 8pt; letter-spacing: 2pt; color: #8a948f; }
.d-huella { font-family: Consolas, monospace; font-size: 7.5pt; color: #8a948f; }
.d-nota { background: #f1f4f2; border-left: 3pt solid #8fa197; padding: 6pt 8pt; margin: 6pt 0; }
`;

/* copia los estilos calculados a los atributos del SVG para que se vea igual fuera de la página */
function svgAImagen(svg) {
  const props = ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "font-family", "font-size", "font-weight", "text-anchor", "dominant-baseline", "rx", "ry"];
  const copia = svg.cloneNode(true), orig = [svg, ...svg.querySelectorAll("*")], dest = [copia, ...copia.querySelectorAll("*")];
  orig.forEach((el, i) => { const cs = getComputedStyle(el); props.forEach((p) => { const v = cs.getPropertyValue(p); if (v && v !== "normal") dest[i].setAttribute(p, v); }); dest[i].removeAttribute("class"); });
  const vb = (svg.getAttribute("viewBox") || "0 0 900 470").split(/\s+/).map(Number), w = vb[2], h = vb[3];
  copia.setAttribute("xmlns", "http://www.w3.org/2000/svg"); copia.setAttribute("width", w); copia.setAttribute("height", h);
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => { const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      try { ok({ src: c.toDataURL("image/png"), w, h }); } catch (e) { ok(null); } };
    img.onerror = () => ok(null);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copia));
  });
}

async function descargarWord() {
  aviso("Armando el documento Word…");
  const caja = document.createElement("div");
  caja.className = "hoja"; caja.style.cssText = "position:absolute;left:-12000px;top:0;width:794px";
  caja.innerHTML = await armarDocumento();
  document.body.appendChild(caja);
  try {
    caja.querySelectorAll("svg.d-cinta, svg.d-rizo, svg.d-div").forEach((s) => s.remove());
    for (const s of caja.querySelectorAll("svg")) {
      const r = await svgAImagen(s);
      if (r) { const im = document.createElement("img"); im.src = r.src; im.setAttribute("width", 620); im.setAttribute("height", Math.round(620 * r.h / r.w)); s.replaceWith(im); } else s.remove();
    }
    const imgs = [...caja.querySelectorAll("img")];
    await Promise.all(imgs.map((im) => (im.complete ? 0 : new Promise((ok) => { im.onload = im.onerror = ok; }))));
    const partes = [];
    imgs.forEach((im, i) => {
      const m = /^data:(image\/(png|jpeg|jpg|gif));base64,(.*)$/.exec(im.getAttribute("src") || "");
      if (!m) { im.remove(); return; }
      const ext = m[2] === "png" ? "png" : m[2] === "gif" ? "gif" : "jpg", nombre = `file:///C:/nv/imagen${String(i + 1).padStart(3, "0")}.${ext}`;
      if (!im.getAttribute("width")) { const k = Math.min(1, 620 / (im.naturalWidth || 620)); im.setAttribute("width", Math.round((im.naturalWidth || 620) * k)); im.setAttribute("height", Math.round((im.naturalHeight || 400) * k)); }
      im.removeAttribute("style"); im.removeAttribute("class"); im.setAttribute("src", nombre);
      partes.push({ tipo: m[1].replace("jpg", "jpeg"), nombre, datos: m[3] });
    });
    [...caja.querySelectorAll("section")].slice(1).forEach((s) => s.insertAdjacentHTML("beforebegin", `<br clear="all" style="page-break-before:always">`));
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${NOMBRE_DOC}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--><style>${CSS_WORD}</style></head>
<body><div class="WordSection1">${caja.innerHTML}</div></body></html>`;
    const b64 = (s) => { const u = new TextEncoder().encode(s); let bin = ""; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin); };
    const lineas = (s) => s.replace(/.{1,76}/g, "$&\r\n");
    const B = "----=_NimbusVault_09";
    let mht = `MIME-Version: 1.0\r\nContent-Type: multipart/related; boundary="${B}"; type="text/html"\r\n\r\n--${B}\r\nContent-Type: text/html; charset="utf-8"\r\nContent-Transfer-Encoding: base64\r\nContent-Location: file:///C:/nv/documento.htm\r\n\r\n${lineas(b64(html))}\r\n`;
    partes.forEach((p) => { mht += `--${B}\r\nContent-Type: ${p.tipo}\r\nContent-Transfer-Encoding: base64\r\nContent-Location: ${p.nombre}\r\n\r\n${lineas(p.datos)}\r\n`; });
    mht += `--${B}--\r\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([mht], { type: "application/msword" })); a.download = NOMBRE_DOC + ".doc"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    aviso(NOMBRE_DOC + ".doc descargado");
  } finally { caja.remove(); }
}
