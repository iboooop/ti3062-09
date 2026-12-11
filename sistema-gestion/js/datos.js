/* datos.js · datos de ejemplo con los que parte el sistema */
/* datos.js — DATOS DE EJEMPLO
   En el sistema real esto se carga desde localStorage o desde /data/proyecto-09.json.
   La página solo LEE de aquí: todo lo que se ve en Inicio se calcula. */
window.DATOS = {
  proyecto: {
    estudiante: "Taís Cruz", lista: "09", asignatura: "TI3062", docente: "Daniel Ruz Moreno",
    tienda: "Pink Tape", entrega: "2026-12-17",
    urlSistema: "https://ti3062-09-tcruz.pages.dev", urlRepo: "https://github.com/iboooop/ti3062-09"
  },
  hitos: [
    { id: "H-01", nombre: "diseño y requerimientos", fecha: "2026-12-07" },
    { id: "H-02", nombre: "sistema y tienda listos", fecha: "2026-12-10" },
    { id: "H-03", nombre: "AWS validado", fecha: "2026-12-13" },
    { id: "H-04", nombre: "puesta en marcha", fecha: "2026-12-17" }
  ],
  tareas: [
    { id: "T-01", nombre: "Diseño de inicio y login", hito: "H-01", rol: "desarrollo", inicio: "2026-11-24", termino: "2026-12-02", dependeDe: null, estado: "completada" },
    { id: "T-02", nombre: "Estructura del JSON", hito: "H-01", rol: "desarrollo", inicio: "2026-12-03", termino: "2026-12-04", dependeDe: "T-01", estado: "en curso" },
    { id: "T-03", nombre: "Problemática y requerimientos", hito: "H-01", rol: "administración", inicio: "2026-12-04", termino: "2026-12-05", dependeDe: "T-02", estado: "pendiente" },
    { id: "T-04", nombre: "Análisis cloud y costos", hito: "H-01", rol: "administración", inicio: "2026-12-05", termino: "2026-12-06", dependeDe: "T-03", estado: "pendiente" },
    { id: "T-05", nombre: "Controles NIST", hito: "H-01", rol: "auditoría", inicio: "2026-12-06", termino: "2026-12-07", dependeDe: "T-03", estado: "pendiente" },
    { id: "T-06", nombre: "Tienda local PHP + MariaDB", hito: "H-02", rol: "desarrollo", inicio: "2026-12-08", termino: "2026-12-08", dependeDe: "T-02", estado: "pendiente" },
    { id: "T-07", nombre: "Generador del PDF", hito: "H-02", rol: "desarrollo", inicio: "2026-12-09", termino: "2026-12-10", dependeDe: "T-02", estado: "pendiente" },
    { id: "T-08", nombre: "VPC-09, subredes y SG", hito: "H-03", rol: "administración", inicio: "2026-12-11", termino: "2026-12-11", dependeDe: "T-06", estado: "pendiente" },
    { id: "T-09", nombre: "Endurecer web-09 y bd-09", hito: "H-03", rol: "administración", inicio: "2026-12-12", termino: "2026-12-12", dependeDe: "T-08", estado: "pendiente" },
    { id: "T-10", nombre: "Pruebas P1–P8", hito: "H-03", rol: "auditoría", inicio: "2026-12-13", termino: "2026-12-13", dependeDe: "T-09", estado: "pendiente" },
    { id: "T-11", nombre: "Bitácora y evidencias", hito: "H-04", rol: "auditoría", inicio: "2026-12-14", termino: "2026-12-15", dependeDe: "T-10", estado: "pendiente" },
    { id: "T-12", nombre: "Ensayo de puesta en marcha", hito: "H-04", rol: "administración", inicio: "2026-12-16", termino: "2026-12-16", dependeDe: "T-11", estado: "pendiente" }
  ],
  problematica: { contexto: "", actores: [], caracteristicas: [], dependencias: [] },
  requerimientos: [
    { id: "RNF-01", tipo: "seguridad", texto: "La BD solo es accesible desde web-09", control: "SC-7" },
    { id: "RNF-02", tipo: "seguridad", texto: "SSH solo con llave y TOTP", control: "IA-2(1)" },
    { id: "RNF-03", tipo: "disponibilidad", texto: "Respaldo diario cifrado", control: "CP-9" },
    { id: "RNF-04", tipo: "rendimiento", texto: "La tienda responde en menos de 2 s", control: null }
  ],
  cloud: { proveedores: [], seleccion: "" },
  controles: [
    { codigo: "AC-6", capa: "identidad", estado: "pendiente" },
    { codigo: "IA-2(1)", capa: "identidad", estado: "pendiente" },
    { codigo: "SC-7", capa: "red", estado: "pendiente" },
    { codigo: "CP-9", capa: "proveedor", estado: "pendiente" }
  ],
  bitacora: [],
  evidencias: [],
  pruebas: [
    { id: "P1", nombre: "tienda desde Internet", resultado: "pendiente" },
    { id: "P2", nombre: "nmap a bd-09", resultado: "pendiente" },
    { id: "P3", nombre: "web-09 → bd-09", resultado: "pendiente" },
    { id: "P4", nombre: "salida desde bd-09", resultado: "pendiente" }
  ],
  hallazgos: [],
  evaluacion: { cia: {}, gobiernoTI: {} },
  riesgos: [],
  mejoras: []
};
